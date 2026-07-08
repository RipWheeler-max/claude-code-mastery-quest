// 游戏状态管理

export interface GameState {
  userId: string;
  username: string;
  xp: number;
  level: number;
  completedLevels: number[];
  currentLevel: number;
  unlockedSkills: string[];
  promptTemplates: string[];
  achievements: string[];
  stats: GameStats;
  createdAt: string;
  lastLoginAt: string;
}

export interface GameStats {
  totalAttempts: number;
  successfulAttempts: number;
  perfectRuns: number;
  currentStreak: number;
  maxStreak: number;
  totalXP: number;
  timeSpent: number; // 分钟
}

// 等级配置
export const LEVEL_CONFIG = [
  { level: 1, xpRequired: 0, title: '新手探索者', icon: '🌱' },
  { level: 2, xpRequired: 100, title: 'Prompt 学徒', icon: '📝' },
  { level: 3, xpRequired: 250, title: '代码对话者', icon: '💬' },
  { level: 4, xpRequired: 450, title: 'AI 协作者', icon: '🤝' },
  { level: 5, xpRequired: 750, title: 'Debug 猎人', icon: '🐛' },
  { level: 6, xpRequired: 1150, title: '任务架构师', icon: '📋' },
  { level: 7, xpRequired: 1650, title: '流程指挥官', icon: '⚡' },
  { level: 8, xpRequired: 2250, title: '效率大师', icon: '🎯' },
  { level: 9, xpRequired: 3050, title: 'AI 驯兽师', icon: '🤖' },
  { level: 10, xpRequired: 4050, title: '开发大师', icon: '👑' },
];

// 成就配置
export const ACHIEVEMENTS = [
  {
    id: 'first-command',
    name: '命令入门',
    description: '完成第一关：认识斜杠命令',
    icon: '⚡',
    condition: (state: GameState) => state.completedLevels.includes(1),
  },
  {
    id: 'stop-master',
    name: '紧急刹车手',
    description: '学会使用 /stop 命令',
    icon: '🛑',
    condition: (state: GameState) => state.completedLevels.includes(2),
  },
  {
    id: 'context-pro',
    name: '上下文管理专家',
    description: '掌握 /clear 和 /compact',
    icon: '🧹',
    condition: (state: GameState) => [2, 3].every((id) => state.completedLevels.includes(id)),
  },
  {
    id: 'streak-3',
    name: '三连胜',
    description: '连续通过 3 关',
    icon: '🔥',
    condition: (state: GameState) => state.stats.currentStreak >= 3,
  },
  {
    id: 'streak-5',
    name: '五连胜',
    description: '连续通过 5 关',
    icon: '🔥',
    condition: (state: GameState) => state.stats.currentStreak >= 5,
  },
  {
    id: 'perfect-run',
    name: '完美通关',
    description: '一次通过一关',
    icon: '⭐',
    condition: (state: GameState) => state.stats.perfectRuns >= 1,
  },
  {
    id: 'xp-1000',
    name: '千分大关',
    description: '累计获得 1000 XP',
    icon: '💰',
    condition: (state: GameState) => state.xp >= 1000,
  },
  {
    id: 'level-5',
    name: '中级玩家',
    description: '达到 5 级',
    icon: '🏅',
    condition: (state: GameState) => state.level >= 5,
  },
  {
    id: 'core-master',
    name: '核心命令大师',
    description: '完成前 8 关核心命令',
    icon: '📚',
    condition: (state: GameState) => [1, 2, 3, 4, 5, 6, 7, 8].every((id) => state.completedLevels.includes(id)),
  },
  {
    id: 'graduate',
    name: 'Claude Code 达人',
    description: '完成所有 16 关',
    icon: '🎓',
    condition: (state: GameState) => state.completedLevels.length >= 16,
  },
];

// 默认状态
export function getDefaultState(): GameState {
  return {
    userId: generateUserId(),
    username: '新手探索者',
    xp: 0,
    level: 1,
    completedLevels: [],
    currentLevel: 1,
    unlockedSkills: [],
    promptTemplates: [],
    achievements: [],
    stats: {
      totalAttempts: 0,
      successfulAttempts: 0,
      perfectRuns: 0,
      currentStreak: 0,
      maxStreak: 0,
      totalXP: 0,
      timeSpent: 0,
    },
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  };
}

// 生成用户 ID
function generateUserId(): string {
  return 'user_' + Math.random().toString(36).substr(2, 9);
}

// 保存游戏状态
export function saveGameState(state: GameState): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('gameState', JSON.stringify(state));
  }
}

// 加载游戏状态
export function loadGameState(): GameState {
  if (typeof window === 'undefined') {
    return getDefaultState();
  }

  const saved = localStorage.getItem('gameState');
  if (!saved) {
    return getDefaultState();
  }

  try {
    return JSON.parse(saved);
  } catch {
    return getDefaultState();
  }
}

// 计算等级
export function calculateLevel(xp: number): { level: number; title: string; icon: string; progress: number } {
  let currentLevel = LEVEL_CONFIG[0];

  for (let i = LEVEL_CONFIG.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_CONFIG[i].xpRequired) {
      currentLevel = LEVEL_CONFIG[i];
      break;
    }
  }

  const nextLevel = LEVEL_CONFIG.find((l) => l.level === currentLevel.level + 1);
  const progress = nextLevel
    ? ((xp - currentLevel.xpRequired) / (nextLevel.xpRequired - currentLevel.xpRequired)) * 100
    : 100;

  return {
    level: currentLevel.level,
    title: currentLevel.title,
    icon: currentLevel.icon,
    progress: Math.min(progress, 100),
  };
}

// 添加 XP
export function addXP(state: GameState, amount: number): GameState {
  const newState = {
    ...state,
    xp: state.xp + amount,
    stats: {
      ...state.stats,
      totalXP: state.stats.totalXP + amount,
    },
  };

  const { level, title } = calculateLevel(newState.xp);
  newState.level = level;
  newState.username = title;

  return newState;
}

// 完成关卡
export function completeLevel(state: GameState, levelId: number, isPerfect: boolean): GameState {
  if (state.completedLevels.includes(levelId)) {
    return state;
  }

  const newState = {
    ...state,
    completedLevels: [...state.completedLevels, levelId],
    currentLevel: Math.max(state.currentLevel, levelId + 1),
    stats: {
      ...state.stats,
      successfulAttempts: state.stats.successfulAttempts + 1,
      currentStreak: state.stats.currentStreak + 1,
      maxStreak: Math.max(state.stats.maxStreak, state.stats.currentStreak + 1),
      perfectRuns: isPerfect ? state.stats.perfectRuns + 1 : state.stats.perfectRuns,
    },
  };

  return newState;
}

// 记录尝试
export function recordAttempt(state: GameState, success: boolean): GameState {
  return {
    ...state,
    stats: {
      ...state.stats,
      totalAttempts: state.stats.totalAttempts + 1,
      currentStreak: success ? state.stats.currentStreak : 0,
    },
  };
}

// 解锁技能
export function unlockSkill(state: GameState, skillId: string): GameState {
  if (state.unlockedSkills.includes(skillId)) {
    return state;
  }

  return {
    ...state,
    unlockedSkills: [...state.unlockedSkills, skillId],
  };
}

// 解锁模板
export function unlockTemplate(state: GameState, templateId: string): GameState {
  if (state.promptTemplates.includes(templateId)) {
    return state;
  }

  return {
    ...state,
    promptTemplates: [...state.promptTemplates, templateId],
  };
}

// 检查成就
export function checkAchievements(state: GameState): string[] {
  const newAchievements: string[] = [];

  ACHIEVEMENTS.forEach((achievement) => {
    if (!state.achievements.includes(achievement.id) && achievement.condition(state)) {
      newAchievements.push(achievement.id);
    }
  });

  return newAchievements;
}

// 获取关卡解锁状态
export function getLevelUnlockStatus(state: GameState, levelId: number, prerequisites: number[]): boolean {
  // 第一关总是解锁的
  if (levelId === 1) return true;

  // 检查前置关卡是否完成
  return prerequisites.every((preId) => state.completedLevels.includes(preId));
}

// 获取进度统计
export function getProgressStats(state: GameState): {
  completionRate: number;
  averageXP: number;
  skillProgress: number;
} {
  const totalLevels = 16;
  const completionRate = (state.completedLevels.length / totalLevels) * 100;
  const averageXP = state.stats.totalAttempts > 0 ? state.stats.totalXP / state.stats.totalAttempts : 0;
  const skillProgress = (state.unlockedSkills.length / 12) * 100; // 12 个技能节点

  return {
    completionRate,
    averageXP,
    skillProgress,
  };
}