'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { loadGame } from '@/lib/storage';
import { GameState } from '@/lib/game';
import skillsData from '@/data/skills.json';
import templatesData from '@/data/templates.json';

export default function SkillsPage() {
  const router = useRouter();
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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

  const isSkillUnlocked = (skillId: string) => {
    return gameState.unlockedSkills.includes(skillId);
  };

  const isTemplateUnlocked = (templateId: string) => {
    return gameState.promptTemplates.includes(templateId);
  };

  const getSkillProgress = (treeId: string) => {
    const tree = skillsData.skillTrees.find((t) => t.id === treeId);
    if (!tree) return 0;

    const unlocked = tree.skills.filter((s) => isSkillUnlocked(s.id)).length;
    return (unlocked / tree.skills.length) * 100;
  };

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

        <h1 className="text-2xl font-bold">🌳 技能树</h1>

        <button
          onClick={() => router.push('/profile')}
          className="btn-ghost flex items-center gap-2"
        >
          <span>👤</span>
          <span>个人中心</span>
        </button>
      </header>

      {/* 技能树 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {skillsData.skillTrees.map((tree) => (
          <div key={tree.id} className="card p-6">
            {/* 树标题 */}
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">{tree.icon}</span>
              <div>
                <h2 className="text-xl font-bold">{tree.name}</h2>
                <p className="text-sm text-dark-400">{tree.description}</p>
              </div>
            </div>

            {/* 进度条 */}
            <div className="mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-dark-400">进度</span>
                <span className="text-dark-400">
                  {Math.round(getSkillProgress(tree.id))}%
                </span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${getSkillProgress(tree.id)}%`,
                    background: `linear-gradient(90deg, ${tree.color}, ${tree.color}88)`,
                  }}
                />
              </div>
            </div>

            {/* 技能节点 */}
            <div className="space-y-4">
              {tree.skills.map((skill, index) => {
                const isUnlocked = isSkillUnlocked(skill.id);
                const canUnlock = skill.prerequisites.every((pre) =>
                  isSkillUnlocked(pre)
                );

                return (
                  <div key={skill.id}>
                    {/* 连接线 */}
                    {index > 0 && (
                      <div className="flex justify-center mb-2">
                        <div
                          className={`w-0.5 h-6 ${
                            isUnlocked ? 'bg-primary-500' : 'bg-dark-700'
                          }`}
                        />
                      </div>
                    )}

                    {/* 技能节点 */}
                    <button
                      onClick={() => setSelectedSkill(skill.id)}
                      disabled={!canUnlock && !isUnlocked}
                      className={`w-full p-4 rounded-lg border transition-all duration-300 ${
                        isUnlocked
                          ? 'bg-primary-500/10 border-primary-500/50'
                          : canUnlock
                          ? 'bg-dark-800 border-dark-700 hover:border-primary-500/30'
                          : 'bg-dark-900 border-dark-800 opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{skill.icon}</span>
                        <div className="text-left flex-1">
                          <div className="font-medium">{skill.name}</div>
                          <div className="text-sm text-dark-400">
                            {skill.description}
                          </div>
                        </div>
                        {isUnlocked && (
                          <span className="text-success-400 text-xl">✓</span>
                        )}
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* 已解锁模板 */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-6">📝 Prompt 模板库</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templatesData.templates.map((template) => {
            const isUnlocked = isTemplateUnlocked(template.id);

            return (
              <div
                key={template.id}
                className={`card p-4 ${
                  isUnlocked ? 'border-primary-500/30' : 'opacity-50'
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">{template.icon}</span>
                  <div>
                    <h3 className="font-medium">{template.name}</h3>
                    <p className="text-sm text-dark-400">{template.description}</p>
                  </div>
                </div>

                {isUnlocked ? (
                  <div className="bg-dark-800 p-3 rounded-lg">
                    <pre className="text-sm text-dark-300 whitespace-pre-wrap">
                      {template.template}
                    </pre>
                  </div>
                ) : (
                  <div className="bg-dark-900 p-3 rounded-lg text-center">
                    <span className="text-dark-500">🔒 完成关卡解锁</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 技能详情模态框 */}
      {selectedSkill && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedSkill(null)}
        >
          <div
            className="card p-6 max-w-md w-full animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const skill = skillsData.skillTrees
                .flatMap((t) => t.skills)
                .find((s) => s.id === selectedSkill);

              if (!skill) return null;

              const isUnlocked = isSkillUnlocked(skill.id);
              const template = templatesData.templates.find(
                (t) => t.id === skill.rewards.template
              );

              return (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl">{skill.icon}</span>
                    <div>
                      <h3 className="text-xl font-bold">{skill.name}</h3>
                      <p className="text-dark-400">{skill.description}</p>
                    </div>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div>
                      <h4 className="text-sm font-medium text-dark-400 mb-1">
                        状态
                      </h4>
                      <span className={isUnlocked ? 'badge-success' : 'badge-warning'}>
                        {isUnlocked ? '已解锁' : '未解锁'}
                      </span>
                    </div>

                    {template && (
                      <div>
                        <h4 className="text-sm font-medium text-dark-400 mb-2">
                          解锁奖励：{template.name}
                        </h4>
                        <div className="bg-dark-800 p-3 rounded-lg">
                          <pre className="text-sm text-dark-300 whitespace-pre-wrap">
                            {template.template}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => setSelectedSkill(null)}
                    className="btn-primary w-full"
                  >
                    关闭
                  </button>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}