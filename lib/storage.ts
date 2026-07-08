// 本地存储管理

import { GameState, getDefaultState } from './game';

const STORAGE_KEY = 'claude-code-quest';
const HISTORY_KEY = 'claude-code-quest-history';

export interface HistoryEntry {
  levelId: number;
  prompt: string;
  score: number;
  passed: boolean;
  timestamp: string;
}

// 保存游戏状态
export function saveGame(state: GameState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    // 通知同页面内监听者（如 Navbar）状态已更新
    window.dispatchEvent(new Event('gameStateUpdated'));
  } catch (error) {
    console.error('Failed to save game state:', error);
  }
}

// 加载游戏状态
export function loadGame(): GameState {
  if (typeof window === 'undefined') return getDefaultState();

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return getDefaultState();

    const state = JSON.parse(saved);
    // 验证状态结构
    if (!state.xp && state.xp !== 0) return getDefaultState();
    return state;
  } catch (error) {
    console.error('Failed to load game state:', error);
    return getDefaultState();
  }
}

// 重置游戏
export function resetGame(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(HISTORY_KEY);
}

// 保存历史记录
export function saveHistory(entry: HistoryEntry): void {
  if (typeof window === 'undefined') return;

  try {
    const history = loadHistory();
    history.push(entry);

    // 只保留最近 100 条记录
    if (history.length > 100) {
      history.splice(0, history.length - 100);
    }

    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Failed to save history:', error);
  }
}

// 加载历史记录
export function loadHistory(): HistoryEntry[] {
  if (typeof window === 'undefined') return [];

  try {
    const saved = localStorage.getItem(HISTORY_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error('Failed to load history:', error);
    return [];
  }
}

// 获取关卡历史
export function getLevelHistory(levelId: number): HistoryEntry[] {
  return loadHistory().filter((entry) => entry.levelId === levelId);
}

// 获取统计数据
export function getStatistics(): {
  totalAttempts: number;
  successRate: number;
  averageScore: number;
  bestScore: number;
  worstScore: number;
} {
  const history = loadHistory();

  if (history.length === 0) {
    return {
      totalAttempts: 0,
      successRate: 0,
      averageScore: 0,
      bestScore: 0,
      worstScore: 0,
    };
  }

  const successful = history.filter((entry) => entry.passed).length;
  const scores = history.map((entry) => entry.score);

  return {
    totalAttempts: history.length,
    successRate: (successful / history.length) * 100,
    averageScore: scores.reduce((a, b) => a + b, 0) / scores.length,
    bestScore: Math.max(...scores),
    worstScore: Math.min(...scores),
  };
}

// 导出数据
export function exportData(): string {
  const state = loadGame();
  const history = loadHistory();

  return JSON.stringify(
    {
      state,
      history,
      exportedAt: new Date().toISOString(),
    },
    null,
    2
  );
}

// 导入数据
export function importData(data: string): boolean {
  try {
    const parsed = JSON.parse(data);

    if (parsed.state) {
      saveGame(parsed.state);
    }

    if (parsed.history) {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(parsed.history));
    }

    return true;
  } catch (error) {
    console.error('Failed to import data:', error);
    return false;
  }
}