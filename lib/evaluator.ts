// Prompt 评估器

export interface EvaluationCriteria {
  type: 'keyword' | 'length' | 'intent' | 'reference' | 'structure';
  value: string | string[] | number;
  operator?: '>=' | '<=' | '==' | 'contains';
  weight: number;
  description: string;
}

export interface EvaluationResult {
  score: number;
  passed: boolean;
  feedback: FeedbackItem[];
  details: EvaluationDetail[];
  quality: 'excellent' | 'good' | 'acceptable' | 'poor';
}

export interface FeedbackItem {
  type: 'success' | 'warning' | 'error' | 'hint';
  message: string;
  criterion?: string;
}

export interface EvaluationDetail {
  criterion: string;
  score: number;
  maxScore: number;
  passed: boolean;
}

// 评估 Prompt
export function evaluatePrompt(
  prompt: string,
  criteria: EvaluationCriteria[],
  hints: { condition: string; message: string }[]
): EvaluationResult {
  const details: EvaluationDetail[] = [];
  const feedback: FeedbackItem[] = [];
  let totalScore = 0;
  let maxScore = 0;

  // 评估每个标准
  criteria.forEach((criterion) => {
    const result = evaluateCriterion(prompt, criterion);
    details.push({
      criterion: criterion.description,
      score: result.score,
      maxScore: criterion.weight,
      passed: result.passed,
    });

    totalScore += result.score;
    maxScore += criterion.weight;

    // 收集反馈
    if (!result.passed) {
      const hint = findMatchingHint(prompt, criterion, hints);
      if (hint) {
        feedback.push({
          type: 'hint',
          message: hint,
          criterion: criterion.description,
        });
      }
    }
  });

  // 计算总分
  const finalScore = Math.round((totalScore / maxScore) * 100);
  const passed = finalScore >= 70;

  // 确定质量等级
  let quality: EvaluationResult['quality'];
  if (finalScore >= 90) quality = 'excellent';
  else if (finalScore >= 75) quality = 'good';
  else if (finalScore >= 60) quality = 'acceptable';
  else quality = 'poor';

  // 添加总体反馈
  if (passed) {
    feedback.unshift({
      type: 'success',
      message: getSuccessMessage(quality),
    });
  } else {
    const failedCount = details.filter((d) => !d.passed).length;
    feedback.unshift({
      type: 'warning',
      message: `还有 ${failedCount} 项要求未满足（得分 ${finalScore}/100，需要 70 分以上）。请参考下方的 💡 提示修改你的 Prompt，或者查看参考示例。`,
    });
  }

  return {
    score: finalScore,
    passed,
    feedback,
    details,
    quality,
  };
}

// 评估单个标准
function evaluateCriterion(
  prompt: string,
  criterion: EvaluationCriteria
): { score: number; passed: boolean } {
  const normalizedPrompt = prompt.toLowerCase().trim();

  switch (criterion.type) {
    case 'keyword':
      return evaluateKeyword(normalizedPrompt, criterion.value as string[], criterion.weight);

    case 'length':
      return evaluateLength(prompt, criterion.value as number, criterion.operator || '>=', criterion.weight);

    case 'intent':
      return evaluateIntent(normalizedPrompt, criterion.value as string, criterion.weight);

    case 'reference':
      return evaluateReference(normalizedPrompt, criterion.value as string[], criterion.weight);

    case 'structure':
      return evaluateStructure(prompt, criterion.weight);

    default:
      return { score: 0, passed: false };
  }
}

// 评估关键词
function evaluateKeyword(
  prompt: string,
  keywords: string[],
  maxScore: number
): { score: number; passed: boolean } {
  const foundKeywords = keywords.filter((keyword) =>
    prompt.includes(keyword.toLowerCase())
  );

  if (foundKeywords.length === 0) {
    return { score: 0, passed: false };
  }

  // 找到的关键词越多，分数越高
  const score = Math.min(maxScore, (foundKeywords.length / keywords.length) * maxScore);
  return { score, passed: score >= maxScore * 0.5 };
}

// 评估长度
function evaluateLength(
  prompt: string,
  targetLength: number,
  operator: string,
  maxScore: number
): { score: number; passed: boolean } {
  const length = prompt.length;

  switch (operator) {
    case '>=':
      return {
        score: length >= targetLength ? maxScore : Math.min(maxScore, (length / targetLength) * maxScore),
        passed: length >= targetLength,
      };
    case '<=':
      return {
        score: length <= targetLength ? maxScore : Math.max(0, maxScore - (length - targetLength)),
        passed: length <= targetLength,
      };
    case '==':
      return {
        score: length === targetLength ? maxScore : Math.max(0, maxScore - Math.abs(length - targetLength)),
        passed: length === targetLength,
      };
    default:
      return { score: 0, passed: false };
  }
}

// 评估意图
function evaluateIntent(
  prompt: string,
  intent: string,
  maxScore: number
): { score: number; passed: boolean } {
  const intentPatterns: Record<string, string[]> = {
    question: ['?', '？', '什么', '怎么', '如何', '为什么', '能否', '可以', '请问', '帮我'],
    generate: ['写', '生成', '创建', '实现', '编写', '开发', '做', 'create', 'generate', 'write'],
    fix: ['修复', '解决', '错误', 'bug', 'error', 'fix', 'repair', 'debug'],
    explain: ['解释', '说明', '什么意思', '作用', '功能', 'explain', 'what'],
    optimize: ['优化', '改进', '重构', '简化', '更快', 'optimize', 'improve', 'refactor'],
    plan: ['拆分', '拆解', '步骤', '规划', '计划', 'plan', 'breakdown', 'step'],
    test: ['测试', 'test', '用例', 'case'],
    deploy: ['部署', '上线', '发布', 'deploy', 'vercel'],
  };

  const patterns = intentPatterns[intent] || [];
  const foundPatterns = patterns.filter((pattern) => prompt.includes(pattern.toLowerCase()));

  if (foundPatterns.length === 0) {
    return { score: 0, passed: false };
  }

  const score = Math.min(maxScore, (foundPatterns.length / patterns.length) * maxScore);
  return { score, passed: score >= maxScore * 0.3 };
}

// 评估引用
function evaluateReference(
  prompt: string,
  references: string[],
  maxScore: number
): { score: number; passed: boolean } {
  const foundReferences = references.filter((ref) =>
    prompt.includes(ref.toLowerCase())
  );

  if (foundReferences.length === 0) {
    return { score: 0, passed: false };
  }

  const score = Math.min(maxScore, (foundReferences.length / references.length) * maxScore);
  return { score, passed: score >= maxScore * 0.5 };
}

// 评估结构
function evaluateStructure(prompt: string, maxScore: number): { score: number; passed: boolean } {
  let score = 0;

  // 检查是否有代码块
  if (prompt.includes('```')) {
    score += maxScore * 0.3;
  }

  // 检查是否有列表
  if (/^\s*[-*]\s/m.test(prompt) || /^\s*\d+\.\s/m.test(prompt)) {
    score += maxScore * 0.2;
  }

  // 检查长度适中
  if (prompt.length >= 20 && prompt.length <= 500) {
    score += maxScore * 0.3;
  }

  // 检查是否有明确的请求
  if (/(请|帮忙|帮我|please|help)/i.test(prompt)) {
    score += maxScore * 0.2;
  }

  return { score: Math.min(score, maxScore), passed: score >= maxScore * 0.5 };
}

// 查找匹配的提示（总是返回有用的提示）
function findMatchingHint(
  prompt: string,
  criterion: EvaluationCriteria,
  hints: { condition: string; message: string }[]
): string {
  const normalizedPrompt = prompt.toLowerCase();

  // 先尝试匹配预设提示
  for (const hint of hints) {
    switch (hint.condition) {
      case 'too_short':
        if (criterion.type === 'length' && prompt.length < 5) {
          return hint.message;
        }
        break;
      case 'no_keyword':
        if (criterion.type === 'keyword') {
          const keywords = criterion.value as string[];
          const hasKeyword = keywords.some((k) => normalizedPrompt.includes(k.toLowerCase()));
          if (!hasKeyword) return hint.message;
        }
        break;
      case 'no_language':
        if (!/(python|javascript|java|c\+\+|go|rust|typescript)/i.test(prompt)) {
          return hint.message;
        }
        break;
      case 'vague':
        if (prompt.length < 15) {
          return hint.message;
        }
        break;
      case 'technical':
        if (/(def|function|class|import|const|let|var)/i.test(prompt) && prompt.length < 20) {
          return hint.message;
        }
        break;
      case 'no_reference':
        if (criterion.type === 'reference') {
          const refs = criterion.value as string[];
          const hasRef = refs.some((r) => normalizedPrompt.includes(r.toLowerCase()));
          if (!hasRef) return hint.message;
        }
        break;
      case 'no_error':
        if (!/(error|错误|bug|异常|exception)/i.test(prompt)) {
          return hint.message;
        }
        break;
      case 'no_code':
        if (!prompt.includes('```') && prompt.length < 30) {
          return hint.message;
        }
        break;
      case 'no_expectation':
        if (!/(应该|期望|希望|想要|expected)/i.test(prompt)) {
          return hint.message;
        }
        break;
      case 'no_direction':
        if (!/(优化|重构|简化|改进|更)/i.test(prompt)) {
          return hint.message;
        }
        break;
      case 'direct':
        if (/(怎么做|直接做)/i.test(prompt) && !/(规划|步骤|拆分)/i.test(prompt)) {
          return hint.message;
        }
        break;
      case 'incomplete':
        if (prompt.length < 30) {
          return hint.message;
        }
        break;
      case 'no_steps':
        if (!/(步骤|阶段|第一|首先|然后)/i.test(prompt)) {
          return hint.message;
        }
        break;
      case 'no_files':
        if (!/(文件|file|html|css|js|python)/i.test(prompt)) {
          return hint.message;
        }
        break;
      case 'no_relation':
        if (!/(关联|引用|连接|link)/i.test(prompt)) {
          return hint.message;
        }
        break;
      case 'no_feature':
        if (!/(功能|添加|增加|feature|add)/i.test(prompt)) {
          return hint.message;
        }
        break;
      case 'unclear':
        if (prompt.length < 20) {
          return hint.message;
        }
        break;
      case 'no_error_type':
        if (!/(输入|网络|数据库|权限|类型)/i.test(prompt)) {
          return hint.message;
        }
        break;
      case 'no_type':
        if (!/(单元|集成|e2e|端到端|unit|integration)/i.test(prompt)) {
          return hint.message;
        }
        break;
      case 'no_stack':
        if (!/(react|vue|angular|node|express|next|nuxt)/i.test(prompt)) {
          return hint.message;
        }
        break;
      case 'no_platform':
        if (!/(vercel|netlify|aws|azure|docker|服务器)/i.test(prompt)) {
          return hint.message;
        }
        break;
      case 'no_api':
        if (!/(api|接口|endpoint|route|路由)/i.test(prompt)) {
          return hint.message;
        }
        break;
      case 'no_function':
        if (!/(功能|做什么|实现|function)/i.test(prompt)) {
          return hint.message;
        }
        break;
      case 'no_flow':
        if (!/(流程|步骤|从.*到|first.*then)/i.test(prompt)) {
          return hint.message;
        }
        break;
      case 'no_reason':
        if (!/(为什么|原因|因为|查询|数据库)/i.test(prompt)) {
          return hint.message;
        }
        break;
    }
  }

  // 如果没有匹配到预设提示，根据标准类型生成默认提示
  return getDefaultHint(criterion);
}

// 根据标准类型生成默认提示
function getDefaultHint(criterion: EvaluationCriteria): string {
  switch (criterion.type) {
    case 'keyword': {
      const keywords = criterion.value as string[];
      const examples = keywords.slice(0, 3).join('、');
      return `💡 需要包含关键词，例如：「${examples}」。试试在你的 Prompt 中自然地使用这些词。`;
    }
    case 'length': {
      const target = criterion.value as number;
      const op = criterion.operator || '>=';
      if (op === '>=') {
        return `💡 输入内容太短了，至少需要 ${target} 个字符。请更详细地描述你的需求。`;
      }
      return `💡 输入长度需要满足要求（${op} ${target} 个字符）。`;
    }
    case 'intent':
      return `💡 没有检测到明确的意图。请清楚地表达你想做什么，比如提问、生成代码、修复错误等。`;
    case 'reference':
      return `💡 需要引用具体的代码或内容。请把相关的代码、函数名或错误信息一起发出来。`;
    case 'structure':
      return `💡 建议使用更好的结构，比如分点描述、添加代码块、或用清晰的格式表达需求。`;
    default:
      return `💡 这项要求还没有满足，请参考任务描述修改你的 Prompt。`;
  }
}

// 获取成功消息
function getSuccessMessage(quality: EvaluationResult['quality']): string {
  switch (quality) {
    case 'excellent':
      return '🎉 太棒了！你的 Prompt 非常优秀，清晰、完整、可执行！';
    case 'good':
      return '👍 很好！你的 Prompt 满足了所有要求！';
    case 'acceptable':
      return '✅ 不错！你的 Prompt 通过了，还有提升空间。';
    default:
      return '✅ 通过！';
  }
}

// 计算 XP 奖励
export function calculateXP(
  baseXP: number,
  quality: EvaluationResult['quality'],
  isFirstTry: boolean,
  streak: number
): number {
  let xp = baseXP;

  // 高质量奖励
  if (quality === 'excellent') {
    xp += 50;
  } else if (quality === 'good') {
    xp += 25;
  }

  // 一次通过奖励
  if (isFirstTry) {
    xp += 30;
  }

  // 连续通关奖励
  if (streak >= 3) {
    xp += 20;
  }

  return xp;
}