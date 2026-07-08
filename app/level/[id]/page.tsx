'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { loadGame, saveGame, saveHistory } from '@/lib/storage';
import { GameState, completeLevel, addXP, recordAttempt, unlockSkill, unlockTemplate, checkAchievements } from '@/lib/game';
import { evaluatePrompt, calculateXP, EvaluationResult, EvaluationCriteria } from '@/lib/evaluator';
import levelsData from '@/data/levels.json';

export default function LevelPage() {
  const router = useRouter();
  const params = useParams();
  const levelId = parseInt(params.id as string);

  const [gameState, setGameState] = useState<GameState | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [showAIResponse, setShowAIResponse] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [xpGained, setXpGained] = useState(0);
  const [newAchievements, setNewAchievements] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    const state = loadGame();
    setGameState(state);
    setIsCompleted(state.completedLevels.includes(levelId));
    setIsLoading(false);
  }, [levelId]);

  const level = levelsData.levels.find((l) => l.id === levelId);

  if (isLoading || !gameState) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin-slow text-4xl">⏳</div>
      </div>
    );
  }

  if (!level) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">😕</div>
          <p className="text-dark-400">关卡不存在</p>
          <button
            onClick={() => router.push('/map')}
            className="btn-primary mt-4"
          >
            返回地图
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async () => {
    if (!prompt.trim()) return;

    setIsEvaluating(true);
    setAttempts((prev) => prev + 1);

    // 模拟评估延迟
    await new Promise((resolve) => setTimeout(resolve, 800));

    // 评估 Prompt
    const result = evaluatePrompt(prompt, level.successCriteria as EvaluationCriteria[], level.hints);
    setEvaluation(result);

    // 记录尝试
    let newState = recordAttempt(gameState, result.passed);

    if (result.passed) {
      // 计算 XP
      const isFirstTry = attempts === 0;
      const xp = calculateXP(level.xpReward, result.quality, isFirstTry, newState.stats.currentStreak);
      setXpGained(xp);

      // 添加 XP
      newState = addXP(newState, xp);

      // 完成关卡
      newState = completeLevel(newState, levelId, isFirstTry);

      // 解锁技能
      if (level.rewards.skill) {
        newState = unlockSkill(newState, level.rewards.skill);
      }

      // 解锁模板
      if (level.rewards.template) {
        newState = unlockTemplate(newState, level.rewards.template);
      }

      // 检查成就
      const achievements = checkAchievements(newState);
      if (achievements.length > 0) {
        setNewAchievements(achievements);
        newState = {
          ...newState,
          achievements: [...newState.achievements, ...achievements],
        };
      }

      // 保存状态
      saveGame(newState);
      setGameState(newState);
      setIsCompleted(true);
      setShowAIResponse(true);

      // 保存历史
      saveHistory({
        levelId,
        prompt,
        score: result.score,
        passed: true,
        timestamp: new Date().toISOString(),
      });
    } else {
      // 保存失败记录
      saveHistory({
        levelId,
        prompt,
        score: result.score,
        passed: false,
        timestamp: new Date().toISOString(),
      });
    }

    setIsEvaluating(false);
  };

  const handleRetry = () => {
    setPrompt('');
    setEvaluation(null);
    setShowAIResponse(false);
    setXpGained(0);
    setNewAchievements([]);
  };

  const handleNextLevel = () => {
    const nextLevelId = levelId + 1;
    if (nextLevelId <= levelsData.levels.length) {
      router.push(`/level/${nextLevelId}`);
    } else {
      router.push('/map');
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      {/* 顶部导航 */}
      <header className="flex items-center justify-between mb-6">
        <button
          onClick={() => router.push('/map')}
          className="btn-ghost flex items-center gap-2"
        >
          <span>←</span>
          <span>返回地图</span>
        </button>

        <div className="flex items-center gap-4">
          <span className="badge-primary">
            Lv.{level.id}
          </span>
          <span className="text-dark-400">
            {level.title}
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 左侧：任务描述 */}
        <div className="space-y-6">
          {/* 任务卡片 */}
          <div className="card p-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">{level.icon}</span>
              <div>
                <h2 className="text-xl font-bold">{level.title}</h2>
                <p className="text-dark-400">{level.subtitle}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-dark-400 mb-2">
                  📋 任务描述
                </h3>
                <p className="text-dark-200 bg-dark-800 p-3 rounded-lg">
                  {level.task}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-dark-400 mb-2">
                  🎯 学习目标
                </h3>
                <p className="text-dark-200">{level.description}</p>
              </div>

              {(level as any).codeSnippet && (
                <div>
                  <h3 className="text-sm font-medium text-dark-400 mb-2">
                    💻 代码示例
                  </h3>
                  <pre className="code-block text-sm">
                    <code>{(level as any).codeSnippet}</code>
                  </pre>
                </div>
              )}

              {(level as any).errorMessage && (
                <div>
                  <h3 className="text-sm font-medium text-dark-400 mb-2">
                    ⚠️ 错误信息
                  </h3>
                  <pre className="code-block text-sm text-danger-400">
                    <code>{(level as any).errorMessage}</code>
                  </pre>
                </div>
              )}

              {level.tips && level.tips.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-dark-400 mb-2">
                    💡 提示
                  </h3>
                  <ul className="space-y-2">
                    {level.tips.map((tip, index) => (
                      <li
                        key={index}
                        className="text-sm text-dark-300 flex items-start gap-2"
                      >
                        <span className="text-primary-400">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* 通关标准 */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4">✅ 通关标准</h3>
            <div className="space-y-3">
              {level.successCriteria.map((criterion, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 text-sm"
                >
                  <span className="text-dark-500 mt-0.5">•</span>
                  <span className="text-dark-300">{criterion.description}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 右侧：交互区 */}
        <div className="space-y-6">
          {/* Prompt 输入 */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4">💬 输入你的 Prompt</h3>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="在这里输入你想问 Claude Code 的内容..."
              className="input min-h-[150px] resize-y"
              disabled={isCompleted}
            />

            <div className="flex items-center justify-between mt-4">
              <span className="text-sm text-dark-400">
                {prompt.length} 字符
              </span>
              <div className="flex gap-3">
                {!isCompleted && (
                  <>
                    <button
                      onClick={handleRetry}
                      className="btn-ghost"
                      disabled={isEvaluating}
                    >
                      清空
                    </button>
                    <button
                      onClick={handleSubmit}
                      className="btn-primary"
                      disabled={!prompt.trim() || isEvaluating}
                    >
                      {isEvaluating ? '评估中...' : '提交'}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* 评估结果 */}
          {evaluation && (
            <div className={`card p-6 ${evaluation.passed ? 'border-success-500/50' : 'border-warning-500/50'}`}>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">
                  {evaluation.passed ? '✅' : '⚠️'}
                </span>
                <div>
                  <h3 className="text-lg font-semibold">
                    {evaluation.passed ? '通过！' : '未通过'}
                  </h3>
                  <p className="text-sm text-dark-400">
                    得分：{evaluation.score}/100
                  </p>
                </div>
              </div>

              {/* 反馈列表 */}
              <div className="space-y-3 mb-4">
                {evaluation.feedback.map((item, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-lg text-sm ${
                      item.type === 'success'
                        ? 'bg-success-500/10 text-success-400'
                        : item.type === 'warning'
                        ? 'bg-warning-500/10 text-warning-400'
                        : item.type === 'error'
                        ? 'bg-danger-500/10 text-danger-400'
                        : 'bg-dark-800 text-dark-300'
                    }`}
                  >
                    {item.message}
                  </div>
                ))}
              </div>

              {/* 详细得分 */}
              <div className="space-y-2">
                {evaluation.details.map((detail, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <span className={detail.passed ? 'text-success-400' : 'text-dark-500'}>
                      {detail.passed ? '✓' : '○'}
                    </span>
                    <span className="text-sm text-dark-300 flex-1">
                      {detail.criterion}
                    </span>
                    <span className="text-sm text-dark-400">
                      {detail.score}/{detail.maxScore}
                    </span>
                  </div>
                ))}
              </div>

              {/* 参考示例（仅失败时显示） */}
              {!evaluation.passed && level.examplePrompt && (
                <div className="mt-4 p-4 bg-primary-500/5 border border-primary-500/20 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-primary-400">💡</span>
                    <span className="text-sm font-medium text-primary-400">参考示例</span>
                  </div>
                  <p className="text-sm text-dark-300 mb-2">试试这样写：</p>
                  <div className="bg-dark-900 p-3 rounded-lg">
                    <p className="text-sm text-dark-200 italic">"{level.examplePrompt}"</p>
                  </div>
                </div>
              )}

              {/* XP 奖励 */}
              {evaluation.passed && xpGained > 0 && (
                <div className="mt-4 p-3 bg-primary-500/10 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-primary-400 font-medium">
                      🎉 获得 XP
                    </span>
                    <span className="text-2xl font-bold text-primary-400">
                      +{xpGained}
                    </span>
                  </div>
                </div>
              )}

              {/* 成就解锁 */}
              {newAchievements.length > 0 && (
                <div className="mt-4 p-3 bg-warning-500/10 rounded-lg">
                  <p className="text-warning-400 font-medium mb-2">
                    🏆 解锁成就
                  </p>
                  {newAchievements.map((achievement) => (
                    <div key={achievement} className="text-sm text-warning-300">
                      • {achievement}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* AI 响应 */}
          {showAIResponse && (
            <div className="card p-6 animate-slide-up">
              <h3 className="text-lg font-semibold mb-4">🤖 Claude Code 的回答</h3>
              <div className="bg-dark-800 rounded-lg p-4">
                <pre className="whitespace-pre-wrap text-dark-200 text-sm font-sans">
                  {level.aiResponse}
                </pre>
              </div>
            </div>
          )}

          {/* 操作按钮 */}
          {isCompleted && (
            <div className="card p-6">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">🎉</span>
                <div>
                  <h3 className="text-lg font-semibold">关卡完成！</h3>
                  <p className="text-dark-400">你已成功完成这一关</p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleRetry}
                  className="btn-secondary flex-1"
                >
                  再次挑战
                </button>
                <button
                  onClick={handleNextLevel}
                  className="btn-primary flex-1"
                >
                  {levelId < levelsData.levels.length ? '下一关' : '返回地图'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}