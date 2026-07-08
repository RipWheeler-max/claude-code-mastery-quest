'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { loadGame, saveGame, resetGame, getStatistics, exportData, importData } from '@/lib/storage';
import { GameState, calculateLevel, LEVEL_CONFIG, ACHIEVEMENTS } from '@/lib/game';
import levelsData from '@/data/levels.json';

export default function ProfilePage() {
  const router = useRouter();
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [exportStatus, setExportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  useEffect(() => {
    const state = loadGame();
    setGameState(state);
    setIsLoading(false);
  }, []);

  if (isLoading || !gameState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin-slow text-4xl">⏳</div>
      </div>
    );
  }

  const { level, title, icon, progress } = calculateLevel(gameState.xp);
  const stats = getStatistics();

  const handleReset = () => {
    resetGame();
    setGameState(null);
    setShowResetConfirm(false);
    router.push('/');
  };

  const handleExport = () => {
    try {
      const data = exportData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `claude-code-quest-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setExportStatus('success');
      setTimeout(() => setExportStatus('idle'), 2000);
    } catch {
      setExportStatus('error');
      setTimeout(() => setExportStatus('idle'), 2000);
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (importData(content)) {
        const newState = loadGame();
        setGameState(newState);
        setExportStatus('success');
      } else {
        setExportStatus('error');
      }
      setTimeout(() => setExportStatus('idle'), 2000);
    };
    reader.readAsText(file);
  };

  const nextLevelConfig = LEVEL_CONFIG.find((l) => l.level === level + 1);
  const xpToNextLevel = nextLevelConfig ? nextLevelConfig.xpRequired - gameState.xp : 0;

  return (
    <div className="min-h-screen p-4 md:p-8">
      {/* 顶部导航 */}
      <header className="flex items-center justify-between mb-8">
        <button
          onClick={() => router.push('/map')}
          className="btn-ghost flex items-center gap-2"
        >
          <span>←</span>
          <span>返回地图</span>
        </button>

        <h1 className="text-2xl font-bold">👤 个人中心</h1>

        <button
          onClick={() => router.push('/skills')}
          className="btn-ghost flex items-center gap-2"
        >
          <span>🌳</span>
          <span>技能树</span>
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 左侧：玩家信息 */}
        <div className="lg:col-span-1 space-y-6">
          {/* 玩家卡片 */}
          <div className="card p-6 text-center">
            <div className="text-6xl mb-4">{icon}</div>
            <h2 className="text-2xl font-bold mb-1">{title}</h2>
            <p className="text-dark-400 mb-4">Level {level}</p>

            {/* 经验条 */}
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-dark-400">经验值</span>
                <span className="text-dark-400">{gameState.xp} XP</span>
              </div>
              <div className="progress-bar h-3">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
              {nextLevelConfig && (
                <p className="text-sm text-dark-500 mt-2">
                  距离下一级还需 {xpToNextLevel} XP
                </p>
              )}
            </div>

            {/* 等级列表 */}
            <div className="text-left">
              <h3 className="text-sm font-medium text-dark-400 mb-3">等级列表</h3>
              <div className="space-y-2">
                {LEVEL_CONFIG.map((config) => (
                  <div
                    key={config.level}
                    className={`flex items-center gap-3 p-2 rounded ${
                      config.level === level
                        ? 'bg-primary-500/10 border border-primary-500/30'
                        : config.level < level
                        ? 'bg-dark-800/50'
                        : 'opacity-50'
                    }`}
                  >
                    <span className="text-lg">{config.icon}</span>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{config.title}</div>
                      <div className="text-xs text-dark-500">
                        {config.xpRequired} XP
                      </div>
                    </div>
                    {config.level <= level && (
                      <span className="text-success-400">✓</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="card p-4 space-y-3">
            <button
              onClick={handleExport}
              className="btn-secondary w-full flex items-center justify-center gap-2"
            >
              <span>📤</span>
              <span>导出存档</span>
            </button>

            <label className="btn-secondary w-full flex items-center justify-center gap-2 cursor-pointer">
              <span>📥</span>
              <span>导入存档</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                className="hidden"
              />
            </label>

            <button
              onClick={() => setShowResetConfirm(true)}
              className="btn-ghost w-full text-danger-400 flex items-center justify-center gap-2"
            >
              <span>🗑️</span>
              <span>重置进度</span>
            </button>

            {exportStatus === 'success' && (
              <p className="text-sm text-success-400 text-center">操作成功！</p>
            )}
            {exportStatus === 'error' && (
              <p className="text-sm text-danger-400 text-center">操作失败</p>
            )}
          </div>
        </div>

        {/* 右侧：统计和成就 */}
        <div className="lg:col-span-2 space-y-6">
          {/* 统计数据 */}
          <div className="card p-6">
            <h2 className="text-xl font-bold mb-6">📊 游戏统计</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-dark-800 p-4 rounded-lg text-center">
                <div className="text-3xl font-bold text-primary-400">
                  {gameState.completedLevels.length}
                </div>
                <div className="text-sm text-dark-400">已完成关卡</div>
              </div>
              <div className="bg-dark-800 p-4 rounded-lg text-center">
                <div className="text-3xl font-bold text-success-400">
                  {gameState.stats.totalXP}
                </div>
                <div className="text-sm text-dark-400">累计 XP</div>
              </div>
              <div className="bg-dark-800 p-4 rounded-lg text-center">
                <div className="text-3xl font-bold text-warning-400">
                  {gameState.stats.maxStreak}
                </div>
                <div className="text-sm text-dark-400">最高连胜</div>
              </div>
              <div className="bg-dark-800 p-4 rounded-lg text-center">
                <div className="text-3xl font-bold text-purple-400">
                  {gameState.stats.perfectRuns}
                </div>
                <div className="text-sm text-dark-400">完美通关</div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div className="bg-dark-800 p-4 rounded-lg text-center">
                <div className="text-3xl font-bold text-dark-300">
                  {stats.totalAttempts}
                </div>
                <div className="text-sm text-dark-400">总尝试次数</div>
              </div>
              <div className="bg-dark-800 p-4 rounded-lg text-center">
                <div className="text-3xl font-bold text-dark-300">
                  {Math.round(stats.successRate)}%
                </div>
                <div className="text-sm text-dark-400">通过率</div>
              </div>
              <div className="bg-dark-800 p-4 rounded-lg text-center">
                <div className="text-3xl font-bold text-dark-300">
                  {Math.round(stats.averageScore)}
                </div>
                <div className="text-sm text-dark-400">平均得分</div>
              </div>
              <div className="bg-dark-800 p-4 rounded-lg text-center">
                <div className="text-3xl font-bold text-dark-300">
                  {gameState.unlockedSkills.length}
                </div>
                <div className="text-sm text-dark-400">已解锁技能</div>
              </div>
            </div>
          </div>

          {/* 成就系统 */}
          <div className="card p-6">
            <h2 className="text-xl font-bold mb-6">🏆 成就系统</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ACHIEVEMENTS.map((achievement) => {
                const isUnlocked = gameState.achievements.includes(achievement.id);

                return (
                  <div
                    key={achievement.id}
                    className={`p-4 rounded-lg border ${
                      isUnlocked
                        ? 'bg-warning-500/10 border-warning-500/30'
                        : 'bg-dark-800 border-dark-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{achievement.icon}</span>
                      <div>
                        <div className="font-medium">{achievement.name}</div>
                        <div className="text-sm text-dark-400">
                          {achievement.description}
                        </div>
                      </div>
                      {isUnlocked && (
                        <span className="ml-auto text-warning-400 text-xl">✓</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 关卡进度 */}
          <div className="card p-6">
            <h2 className="text-xl font-bold mb-6">📍 关卡进度</h2>
            <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
              {levelsData.levels.map((level) => {
                const isCompleted = gameState.completedLevels.includes(level.id);

                return (
                  <button
                    key={level.id}
                    onClick={() => router.push(`/level/${level.id}`)}
                    className={`p-3 rounded-lg text-center transition-all ${
                      isCompleted
                        ? 'bg-success-500/20 border border-success-500/30'
                        : 'bg-dark-800 hover:bg-dark-700'
                    }`}
                  >
                    <div className="text-lg">{level.icon}</div>
                    <div className="text-xs font-medium">Lv.{level.id}</div>
                    {isCompleted && (
                      <div className="text-success-400 text-xs">✓</div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 重置确认弹窗 */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setShowResetConfirm(false)}
        >
          <div
            className="card p-6 max-w-sm w-full animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-6">
              <span className="text-4xl">⚠️</span>
              <h3 className="text-xl font-bold mt-4">确定要重置吗？</h3>
              <p className="text-dark-400 mt-2">
                所有进度、XP、成就都将被清除，此操作不可撤销。
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="btn-secondary flex-1"
              >
                取消
              </button>
              <button
                onClick={handleReset}
                className="btn-danger flex-1"
              >
                确认重置
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}