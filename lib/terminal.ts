// 终端命令引擎 - 判断玩家输入是否匹配关卡步骤

export interface Step {
  id: string;
  instruction: string;
  command: string | null;
  type: 'exact' | 'starts_with' | 'intent' | 'exact_or_key';
  prefix?: string;
  alternativeCommand?: string;
  keywords?: string[];
  response: string;
  hint: string;
  xp: number;
}

export interface CheckResult {
  passed: boolean;
  response?: string;
  xp?: number;
  feedback?: string;
}

export function checkCommand(input: string, step: Step): CheckResult {
  const trimmed = input.trim();
  const lower = trimmed.toLowerCase();

  switch (step.type) {
    case 'exact': {
      if (trimmed === step.command || lower === step.command?.toLowerCase()) {
        return { passed: true, response: step.response, xp: step.xp };
      }
      return {
        passed: false,
        feedback: getFeedback(trimmed, step),
      };
    }

    case 'exact_or_key': {
      if (
        trimmed === step.command ||
        lower === step.command?.toLowerCase() ||
        lower === step.alternativeCommand?.toLowerCase()
      ) {
        return { passed: true, response: step.response, xp: step.xp };
      }
      return { passed: false, feedback: getFeedback(trimmed, step) };
    }

    case 'starts_with': {
      if (lower.startsWith(step.prefix!.toLowerCase())) {
        return { passed: true, response: step.response, xp: step.xp };
      }
      return { passed: false, feedback: getFeedback(trimmed, step) };
    }

    case 'intent': {
      const keywords = step.keywords || [];
      const matchedCount = keywords.filter(kw => lower.includes(kw.toLowerCase())).length;
      const threshold = Math.max(1, Math.ceil(keywords.length * 0.4));
      if (matchedCount >= threshold) {
        return { passed: true, response: step.response, xp: step.xp };
      }
      return {
        passed: false,
        feedback: `💡 提示：你的输入需要包含关键词，比如「${keywords.slice(0, 3).join('、')}」`,
      };
    }

    default:
      return { passed: false, feedback: '未知的步骤类型' };
  }
}

function getFeedback(input: string, step: Step): string {
  if (!input) {
    return `💡 输入 \`${step.command || step.prefix || '...'}\` 试试`;
  }
  
  // 如果输入了斜杠命令但不对
  if (input.startsWith('/') && step.command?.startsWith('/')) {
    return `❌ 命令不对。提示：${step.hint}`;
  }

  // 如果完全没有斜杠
  if (step.command?.startsWith('/') && !input.startsWith('/')) {
    return `💡 这是一个斜杠命令，输入 \`${step.command}\` 试试`;
  }

  return `💡 ${step.hint}`;
}

// 解析终端输出，支持 Markdown 代码块高亮
export function parseTerminalOutput(text: string): Array<{ type: 'text' | 'code' | 'success' | 'error' | 'info'; content: string; lang?: string }> {
  const lines: Array<{ type: 'text' | 'code' | 'success' | 'error' | 'info'; content: string; lang?: string }> = [];
  const codeBlockRegex = /```(\w*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const before = text.slice(lastIndex, match.index);
      before.split('\n').forEach(line => {
        if (line.startsWith('✓') || line.startsWith('🎉') || line.startsWith('✅')) {
          lines.push({ type: 'success', content: line });
        } else if (line.startsWith('❌') || line.startsWith('⚠️') || line.startsWith('⛔')) {
          lines.push({ type: 'error', content: line });
        } else if (line.startsWith('💡') || line.startsWith('📊') || line.startsWith('🔌') || line.startsWith('🗜️')) {
          lines.push({ type: 'info', content: line });
        } else {
          lines.push({ type: 'text', content: line });
        }
      });
    }
    lines.push({ type: 'code', content: match[2], lang: match[1] || 'text' });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    const rest = text.slice(lastIndex);
    rest.split('\n').forEach(line => {
      if (line.startsWith('✓') || line.startsWith('🎉') || line.startsWith('✅')) {
        lines.push({ type: 'success', content: line });
      } else if (line.startsWith('❌') || line.startsWith('⚠️') || line.startsWith('⛔')) {
        lines.push({ type: 'error', content: line });
      } else if (line.startsWith('💡') || line.startsWith('📊') || line.startsWith('🔍')) {
        lines.push({ type: 'info', content: line });
      } else {
        lines.push({ type: 'text', content: line });
      }
    });
  }

  return lines;
}
