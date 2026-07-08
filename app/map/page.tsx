'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { loadGame, saveGame } from '@/lib/storage';
import { GameState, calculateLevel, getLevelUnlockStatus } from '@/lib/game';
import levelsData from '@/data/levels.json';
import skillsData from '@/data/skills.json';

export default function MapPage() {
  const router = useRouter();
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const state = loadGame();
    setGameState(state);
    setIsLoading(false);
  }, []);

  const handleLevelClick = (levelId: number) => {
    if (!gameState) return;

    const level = levelsData.levels.find((l) => l.id === levelId);
    if (!level) return;

    const isUnlocked = getLevelUnlockStatus(gameState, levelId, level.prerequisites);
    if (!isUnlocked) return;

    setSelectedLevel(levelId);
  };

  const handleStartLevel = () => {
    if (selectedLevel) {
      router.push(`/level/${selectedLevel}`);
    }
  };

  const handleCloseModal = () => {
    setSelectedLevel(null);
  };

  if (isLoading || !gameState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin-slow text-4xl">⏳</div>
      </div>
    );
  }

  const { level, title, icon, progress } = calculateLevel(gameState.xp);

  // 按类别分组关卡
  const categories = [
    { id: 'basics', name: '基础使用', icon: '📚', levels: levelsData.levels.filter((l) => l.category === 'basics') },
    { id: 'intermediate', name: '控制 AI', icon: '🎮', levels: levelsData.levels.filter((l) => l.category === 'intermediate') },
    { id: 'advanced', name: '协作开发', icon: '🤝', levels: levelsData.levels.filter((l) => l.category === 'advanced') },
    { id: 'mastery', name: '大师之路', icon: '👑', levels: levelsData.levels.filter((l) => l.category === 'mastery') },
  ];

  return (
    <div className="min-h-screen p-4 md:p-8">
      {/* 顶部导航 */}
      <header className="flex items-center justify-between mb-8">
        <button
          onClick={() => router.push('/')}
          className="btn-ghost flex items-center gap-2"
        >
          <span>←</span>
          <span>返回首页</span>
        </button>

        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/skills')}
            className="btn-ghost flex items-center gap-2"
          >
            <span>🌳</span>
            <span>技能树</span>
          </button>
          <button
            onClick={() => router.push('/profile')}
            className="btn-ghost flex items-center gap-2"
          >
            <span>👤</span>
            <span>个人中心</span>
          </button>
        </div>
      </header>

      {/* 玩家信息卡片 */}
      <div className="card p-6 mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="text-4xl">{icon}</div>
            <div>
              <h2 className="text-2xl font-bold">{title}</h2>
              <p className="text-dark-400">Level {level}</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary-400">{gameState.xp}</div>
              <div className="text-sm text-dark-400">XP</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-success-400">
                {gameState.completedLevels.length}
              </div>
              <div className="text-sm text-dark-400">已完成</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-warning-400">
                {gameState.stats.currentStreak}
              </div>
              <div className="text-sm text-dark-400">连胜</div>
            </div>
          </div>
        </div>

        {/* 经验条 */}
        <div className="mt-4">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-dark-400">进度</span>
            <span className="text-dark-400">{Math.round(progress)}%</span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* 关卡地图 */}
      <div className="space-y-12">
        {categories.map((category) => (
          <div key={category.id} className="animate-fade-in">
            {/* 分类标题 */}
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">{category.icon}</span>
              <h2 className="text-xl font-semibold">{category.name}</h2>
              <div className="flex-1 h-px bg-dark-800 ml-4" />
            </div>

            {/* 关卡节点 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {category.levels.map((level, index) => {
                const isCompleted = gameState.completedLevels.includes(level.id);
                const isUnlocked = getLevelUnlockStatus(
                  gameState,
                  level.id,
                  level.prerequisites
                );
                const isCurrent = !isCompleted && isUnlocked;

                return (
                  <button
                    key={level.id}
                    onClick={() => handleLevelClick(level.id)}
                    disabled={!isUnlocked}
                    className={`card-hover p-4 text-left transition-all duration-300 ${
                      isCompleted
                        ? 'border-success-500/50 bg-success-500/5'
                        : isCurrent
                        ? 'border-primary-500/50 bg-primary-500/5'
                        : 'opacity-50 cursor-not-allowed'
                    }`}
                    style={{
                      animationDelay: `${index * 0.1}s`,
                    }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{level.icon}</span>
                        <div>
                          <div className="font-semibold">Lv.{level.id}</div>
                          <div className="text-xs text-dark-400">
                            {level.subtitle}
                          </div>
                        </div>
                      </div>
                      {isCompleted && (
                        <span className="text-success-400 text-xl">✓</span>
                      )}
                    </div>

                    <h3 className="font-medium mb-2">{level.title}</h3>
                    <p className="text-sm text-dark-400 line-clamp-2">
                      {level.description}
                    </p>

                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-dark-800">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: level.difficulty }).map((_, i) => (
                          <span key={i} className="text-warning-400 text-xs">
                            ★
                          </span>
                        ))}
                        {Array.from({ length: 5 - level.difficulty }).map((_, i) => (
                          <span key={i} className="text-dark-700 text-xs">
                            ★
                          </span>
                        ))}
                      </div>
                      <span className="text-xs text-dark-400">
                        +{level.xpReward} XP
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* 关卡详情模态框 */}
      {selectedLevel && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={handleCloseModal}
        >
          <div
            className="card p-6 max-w-md w-full animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const level = levelsData.levels.find((l) => l.id === selectedLevel);
              if (!level) return null;

              const isCompleted = gameState.completedLevels.includes(level.id);

              return (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl">{level.icon}</span>
                    <div>
                      <h3 className="text-xl font-bold">{level.title}</h3>
                      <p className="text-dark-400">{level.subtitle}</p>
                    </div>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div>
                      <h4 className="text-sm font-medium text-dark-400 mb-1">
                        任务描述
                      </h4>
                      <p className="text-dark-200">{level.task}</p>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-dark-400 mb-1">
                        学习目标
                      </h4>
                      <p className="text-dark-200">{level.description}</p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div>
                        <span className="text-sm text-dark-400">难度</span>
                        <div className="flex gap-1 mt-1">
                          {Array.from({ length: level.difficulty }).map((_, i) => (
                            <span key={i} className="text-warning-400">
                              ★
                            </span>
                          ))}
                          {Array.from({ length: 5 - level.difficulty }).map((_, i) => (
                            <span key={i} className="text-dark-700">
                              ★
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="text-sm text-dark-400">奖励</span>
                        <div className="text-primary-400 font-medium mt-1">
                          +{level.xpReward} XP
                        </div>
                      </div>
                    </div>

                    {level.tips && level.tips.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-dark-400 mb-2">
                          💡 提示
                        </h4>
                        <ul className="space-y-1">
                          {level.tips.map((tip, index) => (
                            <li
                              key={index}
                              className="text-sm text-dark-300 flex items-start gap-2"
                            >
                              <span className="text-dark-500">•</span>
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={handleCloseModal}
                      className="btn-secondary flex-1"
                    >
                      返回
                    </button>
                    <button
                      onClick={handleStartLevel}
                      className="btn-primary flex-1"
                    >
                      {isCompleted ? '再次挑战' : '开始挑战'}
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}