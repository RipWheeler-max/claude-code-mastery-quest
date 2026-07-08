// 游戏状态管理 - 全新版本

export interface PlayerState {
  id: string;
  level: number;
  xp: number;
  completedMissions: number[];
  unlockedBadges: string[];
  unlockedSkills: string[];
  currentStreak: number;
  maxStreak: number;
  totalAttempts: number;
  totalCommands: number;
  createdAt: string;
  lastPlayedAt: string;
}

export const PLAYER_LEVELS = [
  { level: 1, xpRequired: 0,    title: '新手开发者',    icon: '🌱', color: '#22c55e' },
  { level: 2, xpRequired: 200,  title: 'Claude 学徒',   icon: '⚡', color: '#3b82f6' },
  { level: 3, xpRequired: 500,  title: '命令行战士',    icon: '⚔️', color: '#8b5cf6' },
  { level: 4, xpRequired: 900,  title: 'AI 指挥官',     icon: '🎯', color: '#f59e0b' },
  { level: 5, xpRequired: 1500, title: '上下文大师',    icon: '🧠', color: '#ef4444' },
  { level: 6, xpRequired: 2200, title: 'MCP 工程师',    icon: '🔌', color: '#ec4899' },
  { level: 7, xpRequired: 3000, title: '并行指挥家',    icon: '⚡', color: '#06b6d4' },
  { level: 8, xpRequired: 4000, title: '时间旅行者',    icon: '⏳', color: '#10b981' },
  { level: 9, xpRequired: 4900, title: 'Claude Code 大神', icon: '👑', color: '#fbbf24' },
];

export const BADGES = [
  { id: 'first-blood',      name: '破冰',          icon: '🩸', desc: '完成第一个任务' },
  { id: 'emergency-brake',  name: '紧急刹车',      icon: '🛑', desc: '学会使用 /stop' },
  { id: 'clean-slate',      name: '新的开始',      icon: '🧹', desc: '掌握 /clear' },
  { id: 'memory-master',    name: '记忆大师',      icon: '🗜️', desc: '掌握 /compact' },
  { id: 'precision-strike', name: '精准打击',      icon: '🎯', desc: '学会 @文件引用' },
  { id: 'memory-architect', name: '记忆架构师',    icon: '🧠', desc: '配置 CLAUDE.md' },
  { id: 'strategic-mind',   name: '战略家',        icon: '📐', desc: '使用 /plan 模式' },
  { id: 'context-detective',name: '上下文侦探',    icon: '🔍', desc: '监控上下文用量' },
  { id: 'tool-master',      name: '工具大师',      icon: '🔌', desc: '连接 MCP 工具' },
  { id: 'commander',        name: '指挥官',        icon: '⚡', desc: '使用子代理并行' },
  { id: 'parallel-master',  name: '并行大师',      icon: '🌿', desc: '掌握 Git Worktree' },
  { id: 'permission-god',   name: '权限之神',      icon: '🔐', desc: '掌握权限模式' },
  { id: 'pixel-perfect',    name: '像素完美',      icon: '👁️', desc: '掌握视觉能力' },
  { id: 'cost-optimizer',   name: '成本优化师',    icon: '🔄', desc: '掌握模型切换' },
  { id: 'accountant',       name: '精算师',        icon: '💸', desc: '掌握成本审计' },
  { id: 'tinker',           name: '极客定制',      icon: '⚙️', desc: '掌握环境配置' },
  { id: 'time-traveler',    name: '时间刺客',      icon: '🌱', desc: '掌握会话分叉' },
  { id: 'folder-eater',     name: '目录吞噬者',    icon: '📁', desc: '掌握目录引入' },
];

const STORAGE_KEY = 'cc-quest-v2';

export function getDefaultState(): PlayerState {
  return {
    id: 'player_' + Math.random().toString(36).substr(2, 9),
    level: 1,
    xp: 0,
    completedMissions: [],
    unlockedBadges: [],
    unlockedSkills: [],
    currentStreak: 0,
    maxStreak: 0,
    totalAttempts: 0,
    totalCommands: 0,
    createdAt: new Date().toISOString(),
    lastPlayedAt: new Date().toISOString(),
  };
}

export function savePlayer(state: PlayerState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, lastPlayedAt: new Date().toISOString() }));
    window.dispatchEvent(new Event('playerStateUpdated'));
  } catch (e) {
    console.error('Save failed:', e);
  }
}

export function loadPlayer(): PlayerState {
  if (typeof window === 'undefined') return getDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    if (typeof parsed.xp !== 'number') return getDefaultState();
    return parsed;
  } catch {
    return getDefaultState();
  }
}

export function resetPlayer(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

export function calculateLevel(xp: number): { level: number; title: string; icon: string; color: string; progress: number; nextXP: number } {
  let current = PLAYER_LEVELS[0];
  for (let i = PLAYER_LEVELS.length - 1; i >= 0; i--) {
    if (xp >= PLAYER_LEVELS[i].xpRequired) {
      current = PLAYER_LEVELS[i];
      break;
    }
  }
  const next = PLAYER_LEVELS.find(l => l.level === current.level + 1);
  const progress = next
    ? ((xp - current.xpRequired) / (next.xpRequired - current.xpRequired)) * 100
    : 100;

  return {
    level: current.level,
    title: current.title,
    icon: current.icon,
    color: current.color,
    progress: Math.min(progress, 100),
    nextXP: next ? next.xpRequired - xp : 0,
  };
}

export function addXP(state: PlayerState, amount: number): PlayerState {
  const newXP = state.xp + amount;
  const { level } = calculateLevel(newXP);
  return { ...state, xp: newXP, level };
}

export function completeMission(state: PlayerState, missionId: number): PlayerState {
  if (state.completedMissions.includes(missionId)) return state;
  const newStreak = state.currentStreak + 1;
  return {
    ...state,
    completedMissions: [...state.completedMissions, missionId],
    currentStreak: newStreak,
    maxStreak: Math.max(state.maxStreak, newStreak),
  };
}

export function unlockBadge(state: PlayerState, badgeId: string): PlayerState {
  if (state.unlockedBadges.includes(badgeId)) return state;
  return { ...state, unlockedBadges: [...state.unlockedBadges, badgeId] };
}
