'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { loadPlayer, savePlayer, addXP, completeMission, unlockBadge, calculateLevel, PlayerState } from '@/lib/player';
import { checkCommand, parseTerminalOutput } from '@/lib/terminal';
import { useTheme } from '@/lib/theme';
import missionsData from '@/data/missions.json';

interface TerminalLine {
  type: 'input' | 'output' | 'success' | 'error' | 'info' | 'system';
  content: string;
}

type MissionPhase = 'briefing' | 'playing' | 'completed';

const SLASH_COMMANDS = [
  { cmd: '/clear', desc: '清除当前会话历史 (别名: /reset, /new)' },
  { cmd: '/compact', desc: '压缩对话历史' },
  { cmd: '/memory', desc: '编辑 CLAUDE.md' },
  { cmd: '/stop', desc: '停止当前操作' },
  { cmd: '/help', desc: '显示所有命令' },
  { cmd: '/context', desc: '查看上下文使用情况' },
  { cmd: '/cost', desc: '查看当前会话的 API 消费成本' },
  { cmd: '/model', desc: '切换 AI 模型' },
  { cmd: '/plan', desc: '进入规划模式' },
  { cmd: '/mcp', desc: '管理 MCP 服务器' },
  { cmd: '/diff', desc: '查看修改差异' },
  { cmd: '/init', desc: '初始化项目配置' },
  { cmd: '/config', desc: '查看或修改全局配置' },
  { cmd: '/branch', desc: '将当前会话分叉为新会话' },
  { cmd: '/add-dir', desc: '将整个文件夹添加到上下文' },
  { cmd: '/bug', desc: '报告 Claude Code 的 Bug' },
  { cmd: '/feedback', desc: '提交产品反馈' },
  { cmd: '/login', desc: '登录 Anthropic 账号' },
  { cmd: '/logout', desc: '退出登录' },
];

export default function MissionPage() {
  const router = useRouter();
  const params = useParams();
  const missionId = parseInt(params.id as string);

  const [player, setPlayer] = useState<PlayerState | null>(null);
  const [phase, setPhase] = useState<MissionPhase>('briefing');
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);
  const [totalXPGained, setTotalXPGained] = useState(0);
  const [showXPFlash, setShowXPFlash] = useState(false);
  const [xpFlashAmount, setXpFlashAmount] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [newBadge, setNewBadge] = useState<string | null>(null);

  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const mission = missionsData.missions.find(m => m.id === missionId) as any;

  useEffect(() => {
    const state = loadPlayer();
    setPlayer(state);
    if (state.completedMissions.includes(missionId)) {
      setIsCompleted(true);
    }
  }, [missionId]);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLines]);

  useEffect(() => {
    if (phase === 'playing' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [phase]);

  const startMission = () => {
    setPhase('playing');
    const step = mission.steps[0];
    setTerminalLines([
      { type: 'system', content: `📍 任务：${mission.title}` },
      { type: 'system', content: `🎯 目标：${mission.scenario.objective}` },
      { type: 'system', content: '' },
      { type: 'info', content: `步骤 1/${mission.steps.length}：${step.instruction}` },
    ]);
  };

  const handleSubmit = useCallback(async () => {
    if (!inputValue.trim() || !player || isCompleted) return;

    const step = mission.steps[currentStep];
    const input = inputValue.trim();

    // 显示输入
    setTerminalLines(prev => [...prev, { type: 'input', content: `❯ ${input}` }]);
    setInputValue('');

    // 特殊命令处理
    if (input === '/hint' || input === '?') {
      setTerminalLines(prev => [...prev, { type: 'info', content: `💡 提示：${step.hint}` }]);
      return;
    }

    if (input === '/skip') {
      setTerminalLines(prev => [...prev, { type: 'info', content: '⏭️ 跳过此步骤（无 XP 奖励）' }]);
      advanceStep(0);
      return;
    }

    const result = checkCommand(input, step);

    if (result.passed) {
      setWrongAttempts(0);
      setShowHint(false);

      // 显示响应（分行）
      const lines = result.response!.split('\n');
      const newLines: TerminalLine[] = lines.map(line => {
        if (line.startsWith('✓') || line.startsWith('🎉') || line.startsWith('✅')) return { type: 'success' as const, content: line };
        if (line.startsWith('❌') || line.startsWith('⛔')) return { type: 'error' as const, content: line };
        if (line.startsWith('💡') || line.startsWith('📊') || line.startsWith('📋')) return { type: 'info' as const, content: line };
        return { type: 'output' as const, content: line };
      });

      setTerminalLines(prev => [...prev, ...newLines]);

      // XP 动画
      const xpAmount = result.xp ?? 0;
      if (xpAmount > 0) {
        setXpFlashAmount(xpAmount);
        setShowXPFlash(true);
        setTimeout(() => setShowXPFlash(false), 2000);
        setTotalXPGained(prev => prev + xpAmount);
      }

      await new Promise(r => setTimeout(r, 300));
      advanceStep(xpAmount);
    } else {
      setWrongAttempts(prev => prev + 1);
      setTerminalLines(prev => [...prev, { type: 'error', content: result.feedback || '❌ 不对，再试试' }]);
      if (wrongAttempts >= 1) {
        setShowHint(true);
        setTerminalLines(prev => [...prev, { type: 'info', content: `💡 提示：${step.hint} | 输入 /hint 获取更多提示` }]);
      }
    }
  }, [inputValue, player, isCompleted, mission, currentStep, wrongAttempts]);

  const advanceStep = (xpGained: number) => {
    const nextStep = currentStep + 1;

    if (nextStep >= mission.steps.length) {
      // 任务完成
      completeMissionFlow(xpGained);
    } else {
      // 下一步
      setCurrentStep(nextStep);
      const step = mission.steps[nextStep];
      setTimeout(() => {
        setTerminalLines(prev => [
          ...prev,
          { type: 'system', content: '' },
          { type: 'info', content: `步骤 ${nextStep + 1}/${mission.steps.length}：${step.instruction}` },
        ]);
      }, 500);
    }
  };

  const completeMissionFlow = (lastXP: number) => {
    if (!player) return;

    const baseXP = mission.xpReward;
    const totalXP = baseXP + lastXP;

    let newState = addXP(player, totalXP);
    newState = completeMission(newState, missionId);

    // 解锁徽章
    const badgeId = mission.reward?.badge;
    if (badgeId && !newState.unlockedBadges.includes(badgeId)) {
      newState = unlockBadge(newState, badgeId);
      setNewBadge(badgeId);
      setTimeout(() => setNewBadge(null), 2500); // 2.5s后自动关闭
    }

    savePlayer(newState);
    setPlayer(newState);
    setIsCompleted(true);
    setTotalXPGained(prev => prev + totalXP);

    setTimeout(() => {
      setTerminalLines(prev => [
        ...prev,
        { type: 'system', content: '' },
        { type: 'success', content: '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━' },
        { type: 'success', content: `🎉 任务完成：${mission.title}` },
        { type: 'success', content: `✓ 获得 ${totalXP} XP` },
        ...(badgeId ? [{ type: 'success' as const, content: `🏆 解锁徽章：${mission.reward?.badge}` }] : []),
        { type: 'success', content: '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━' },
      ]);
      setPhase('completed');
    }, 600);
  };

  const filteredCommands = SLASH_COMMANDS.filter(c => c.cmd.startsWith(inputValue.toLowerCase()));

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    if (val.startsWith('/') && val.length > 0) {
      setShowSuggestions(true);
      setActiveSuggestion(0);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showSuggestions && filteredCommands.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveSuggestion(prev => (prev + 1) % filteredCommands.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveSuggestion(prev => (prev - 1 + filteredCommands.length) % filteredCommands.length);
        return;
      }
      if (e.key === 'Tab' || e.key === 'Enter') {
        e.preventDefault();
        setInputValue(filteredCommands[activeSuggestion].cmd + ' ');
        setShowSuggestions(false);
        inputRef.current?.focus();
        return;
      }
    }

    if (e.key === 'Enter') {
      handleSubmit();
      setShowSuggestions(false);
    }
  };

  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (!mission || !player) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-base)' }}>
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const levelInfo = calculateLevel(player.xp);
  const catColors: Record<string, string> = {
    basics: 'text-emerald-400',
    intermediate: 'text-blue-400',
    advanced: 'text-violet-400',
    mastery: 'text-amber-400',
  };
  const catColor = catColors[mission.category] || 'text-white';
  const stepProgress = phase === 'playing' ? ((currentStep) / mission.steps.length) * 100 : 0;
  const completedStepProgress = phase === 'completed' ? 100 : stepProgress;

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300" style={{ background: 'var(--bg-base)', color: 'var(--text-primary)' }}>
      {/* XP 浮动提示 */}
      {showXPFlash && (
        <div className="fixed top-20 right-8 z-50 animate-bounce">
          <div className="bg-indigo-600 text-white font-bold px-4 py-2 rounded-xl shadow-lg shadow-indigo-500/30">
            +{xpFlashAmount} XP ⚡
          </div>
        </div>
      )}

      {/* 新徽章提示 */}
      {newBadge && phase === 'completed' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="bg-amber-500/20 border border-amber-500/40 rounded-2xl p-6 text-center animate-bounce shadow-2xl shadow-amber-500/20">
            <div className="text-4xl mb-2">🏆</div>
            <div className="text-amber-300 font-bold">解锁新徽章！</div>
          </div>
        </div>
      )}

      {/* 顶部导航 */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/5">
        <button
          onClick={() => router.push('/hub')}
          className="flex items-center gap-2 text-white/40 hover:text-white/70 transition-colors text-sm"
        >
          ← 返回
        </button>

        <div className="flex items-center gap-3">
          <span className="text-2xl">{mission.icon}</span>
          <div>
            <div className={`text-xs ${catColor}`}>{mission.category}</div>
            <div className="text-sm font-semibold text-white/80">{mission.title}</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs text-white/30 font-mono">{levelInfo.icon} Lv.{levelInfo.level}</div>
          <div className="text-xs text-indigo-300 font-mono">{player.xp} XP</div>
        </div>
      </header>

      {/* 步骤进度条 */}
      {phase !== 'briefing' && (
        <div className="h-1 bg-white/5">
          <div
            className={`h-full transition-all duration-500 ${phase === 'completed' ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-gradient-to-r from-indigo-500 to-violet-500'}`}
            style={{ width: `${completedStepProgress}%` }}
          />
        </div>
      )}

      {/* 主内容 */}
      <div className="flex-1 flex overflow-hidden">

        {/* ====== 任务简报阶段 ====== */}
        {phase === 'briefing' && (
          <div className="flex-1 flex items-center justify-center px-6">
            <div className="max-w-2xl w-full">
              {/* 场景设定 */}
              <div className="mb-8">
                <div className={`text-xs font-mono ${catColor} mb-3 uppercase tracking-widest`}>
                  任务 {mission.id < 10 ? `0${mission.id}` : mission.id} — {mission.category}
                </div>
                <h1 className="text-4xl font-black text-white mb-2">{mission.title}</h1>
                <p className="text-xl text-white/50">{mission.subtitle}</p>
              </div>

              {/* 对话框 */}
              <div className="space-y-3 mb-8">
                {mission.dialogue.slice(0, dialogueIndex + 1).map((d: any, i: number) => (
                  <div
                    key={i}
                    className={`flex gap-3 ${d.speaker === '你' ? 'flex-row-reverse' : ''}`}
                    style={{ animation: 'slideIn 0.3s ease-out' }}
                  >
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-lg flex-shrink-0">
                      {d.avatar}
                    </div>
                    <div className={`flex-1 max-w-sm ${d.speaker === '你' ? 'items-end' : 'items-start'} flex flex-col`}>
                      <div className="text-xs text-white/30 mb-1">{d.speaker}</div>
                      <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        d.speaker === '系统提示'
                          ? 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-200'
                          : d.speaker === '你'
                          ? 'bg-white/10 text-white'
                          : 'bg-white/5 border border-white/10 text-white/80'
                      }`}>
                        {d.text}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* 目标 */}
              <div className="mb-8 bg-white/3 border border-white/8 rounded-2xl p-4">
                <div className="text-xs text-white/30 mb-1 uppercase tracking-wider">🎯 任务目标</div>
                <div className="text-white/80">{mission.scenario.objective}</div>
              </div>

              {/* 按钮 */}
              <div className="flex gap-3">
                {dialogueIndex < mission.dialogue.length - 1 ? (
                  <button
                    onClick={() => setDialogueIndex(prev => prev + 1)}
                    className="flex-1 py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 rounded-xl transition-all"
                  >
                    继续 →
                  </button>
                ) : (
                  <button
                    onClick={startMission}
                    className="flex-1 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all hover:shadow-lg hover:shadow-indigo-500/30"
                  >
                    开始任务 ⚡
                  </button>
                )}
              </div>

              {/* 难度和XP */}
              <div className="mt-4 flex items-center justify-center gap-4 text-xs text-white/30">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className={i < mission.difficulty ? 'text-amber-400' : 'text-white/15'}>★</span>
                  ))}
                </div>
                <span>+{mission.xpReward} XP</span>
              </div>
            </div>
          </div>
        )}

        {/* ====== 游戏阶段：终端 + 知识面板 ====== */}
        {(phase === 'playing' || phase === 'completed') && (
          <>
            {/* 左侧：任务信息 */}
            <div className="w-80 flex-shrink-0 border-r border-white/5 flex flex-col">
              {/* 当前步骤 */}
              <div className="p-5 border-b border-white/5">
                <div className="text-xs text-white/30 mb-2 uppercase tracking-wider">当前步骤</div>
                <div className="space-y-2">
                  {mission.steps.map((step: any, i: number) => (
                    <div
                      key={step.id}
                      className={`flex items-start gap-2.5 p-3 rounded-xl text-sm transition-all ${
                        phase === 'completed' || i < currentStep
                          ? 'bg-emerald-500/10 border border-emerald-500/20'
                          : i === currentStep
                          ? 'bg-indigo-500/10 border border-indigo-500/20'
                          : 'bg-white/2 border border-transparent opacity-40'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold mt-0.5 ${
                        phase === 'completed' || i < currentStep
                          ? 'bg-emerald-500 text-white'
                          : i === currentStep
                          ? 'bg-indigo-500 text-white'
                          : 'bg-white/10 text-white/30'
                      }`}>
                        {(phase === 'completed' || i < currentStep) ? '✓' : i + 1}
                      </div>
                      <span className={
                        phase === 'completed' || i < currentStep
                          ? 'text-emerald-300'
                          : i === currentStep
                          ? 'text-white/90'
                          : 'text-white/30'
                      }>
                        {step.instruction}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 命令提示 */}
              {phase === 'playing' && mission.steps[currentStep]?.command && (
                <div className="p-5 border-b border-white/5">
                  <div className="text-xs text-white/30 mb-2 uppercase tracking-wider">命令格式</div>
                  <code className="text-indigo-300 text-sm font-mono bg-indigo-500/10 px-3 py-2 rounded-lg block">
                    {mission.steps[currentStep].command}
                  </code>
                </div>
              )}

              {/* 知识卡片 */}
              <div className="p-5 flex-1 overflow-y-auto">
                <div className="text-xs text-white/30 mb-3 uppercase tracking-wider">📚 {mission.knowledge.title}</div>
                <div className="space-y-2">
                  {mission.knowledge.points.map((point: string, i: number) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-white/50 leading-relaxed">
                      <span className="text-indigo-400 mt-0.5 flex-shrink-0">·</span>
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 帮助提示 */}
              <div className="p-4 border-t border-white/5 text-xs text-white/25">
                输入 <code className="text-white/40">/hint</code> 获取提示 · <code className="text-white/40">/skip</code> 跳过
              </div>
            </div>

            {/* 右侧：终端 */}
            <div className="flex-1 flex flex-col bg-[#080810]">
              {/* 终端标题 */}
              <div className="flex items-center gap-2 px-5 py-3 bg-white/3 border-b border-white/5">
                <div className="w-3 h-3 rounded-full bg-red-500/50" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                <div className="w-3 h-3 rounded-full bg-green-500/50" />
                <span className="ml-2 text-xs text-white/25 font-mono">~/project — claude code quest</span>
              </div>

              {/* 终端输出 */}
              <div className="flex-1 overflow-y-auto p-5 font-mono text-sm space-y-1">
                {terminalLines.map((line, i) => (
                  <div key={i} className={`leading-relaxed ${
                    line.type === 'input'   ? 'text-white' :
                    line.type === 'success' ? 'text-emerald-400' :
                    line.type === 'error'   ? 'text-red-400' :
                    line.type === 'info'    ? 'text-indigo-300' :
                    line.type === 'system'  ? 'text-white/25 text-xs' :
                    'text-white/60'
                  }`}>
                    {line.content || '\u00A0'}
                  </div>
                ))}
                <div ref={terminalEndRef} />
              </div>

              {/* 输入框 */}
              {phase === 'playing' && (
                <div className="p-5 border-t border-white/5 relative">
                  {showSuggestions && filteredCommands.length > 0 && (
                    <div className="absolute bottom-full left-5 mb-2 w-80 bg-[#1a1a24] border border-white/10 rounded-xl shadow-2xl shadow-black/50 overflow-hidden z-50">
                      {filteredCommands.map((cmd, i) => (
                        <button
                          key={cmd.cmd}
                          className={`w-full text-left px-4 py-2 flex items-center justify-between text-sm ${
                            i === activeSuggestion ? 'bg-indigo-500/20 text-white' : 'text-white/60 hover:bg-white/5'
                          }`}
                          onClick={() => {
                            setInputValue(cmd.cmd + ' ');
                            setShowSuggestions(false);
                            inputRef.current?.focus();
                          }}
                        >
                          <span className="font-mono text-indigo-300">{cmd.cmd}</span>
                          <span className="text-xs text-white/40">{cmd.desc}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus-within:border-indigo-500/40 transition-colors">
                    <span className="text-indigo-400 font-mono">❯</span>
                    <input
                      ref={inputRef}
                      type="text"
                      value={inputValue}
                      onChange={handleInputChange}
                      onKeyDown={handleKeyDown}
                      placeholder={`输入命令...`}
                      className="flex-1 bg-transparent outline-none text-white font-mono text-sm placeholder-white/20"
                      autoComplete="off"
                      spellCheck={false}
                    />
                    <button
                      onClick={handleSubmit}
                      disabled={!inputValue.trim()}
                      className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs font-bold rounded-lg transition-all"
                    >
                      Enter
                    </button>
                  </div>
                </div>
              )}

              {/* 完成后按钮 */}
              {phase === 'completed' && (
                <div className="p-5 border-t border-white/5">
                  <div className="mb-4 text-center">
                    <div className="text-2xl mb-1">🎉</div>
                    <div className="text-white font-bold">{mission.completionMessage}</div>
                    <div className="text-indigo-300 text-sm mt-1">+{totalXPGained + mission.xpReward} XP 总计</div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => router.push('/hub')}
                      className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 rounded-xl transition-all text-sm"
                    >
                      返回地图
                    </button>
                    {missionId < missionsData.missions.length && (
                      <button
                        onClick={() => router.push(`/mission/${missionId + 1}`)}
                        className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all text-sm"
                      >
                        下一关 →
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
