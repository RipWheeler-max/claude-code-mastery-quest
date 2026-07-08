'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { loadPlayer, getDefaultState, savePlayer, calculateLevel, PlayerState } from '@/lib/player';
import { useTheme } from '@/lib/theme';

const VERSION = 'v1.3.0';

const TYPING_TEXTS = [
  'claude',
  '/plan 重构认证系统...',
  '@auth.ts 帮我找这个 bug',
  '/compact 保留数据库 schema',
  '/stop',
  '/clear',
];

export default function HomePage() {
  const router = useRouter();
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';
  const [player, setPlayer] = useState<PlayerState | null>(null);
  const [typedText, setTypedText] = useState('');
  const [textIndex, setTextIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showCursor, setShowCursor] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const state = loadPlayer();
    setPlayer(state);
    setIsLoaded(true);
  }, []);

  // 打字机效果
  useEffect(() => {
    const currentText = TYPING_TEXTS[textIndex];
    intervalRef.current = setInterval(() => {
      if (!isDeleting) {
        if (charIndex < currentText.length) {
          setTypedText(currentText.slice(0, charIndex + 1));
          setCharIndex(c => c + 1);
        } else {
          setTimeout(() => setIsDeleting(true), 1500);
          if (intervalRef.current) clearInterval(intervalRef.current);
        }
      } else {
        if (charIndex > 0) {
          setTypedText(currentText.slice(0, charIndex - 1));
          setCharIndex(c => c - 1);
        } else {
          setIsDeleting(false);
          setTextIndex(i => (i + 1) % TYPING_TEXTS.length);
        }
      }
    }, isDeleting ? 40 : 80);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [charIndex, isDeleting, textIndex]);

  // 光标闪烁
  useEffect(() => {
    const t = setInterval(() => setShowCursor(c => !c), 500);
    return () => clearInterval(t);
  }, []);

  const handleStart = () => {
    if (!player || player.completedMissions.length === 0) {
      const newPlayer = getDefaultState();
      savePlayer(newPlayer);
    }
    router.push('/hub');
  };

  const handleReset = () => {
    if (confirm('确定重置所有进度？')) {
      const newPlayer = getDefaultState();
      savePlayer(newPlayer);
      setPlayer(newPlayer);
    }
  };

  const levelInfo = player ? calculateLevel(player.xp) : null;
  const hasSave = (player?.completedMissions.length ?? 0) > 0;

  return (
    <div
      className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center transition-colors duration-300"
      style={{ background: 'var(--bg-base)', color: 'var(--text-primary)' }}
    >
      {/* 顶部操作栏 */}
      <div className="absolute top-5 right-5 z-50 flex items-center gap-2">
        {/* 主题切换 */}
        <button
          onClick={toggle}
          title={isDark ? '切换为亮色主题' : '切换为暗色主题'}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all duration-300
            ${isDark
              ? 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white/70'
              : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100 shadow-sm'
            }`}
        >
          <span className="text-sm">{isDark ? '🌙' : '☀️'}</span>
          <span>{isDark ? '暗色' : '亮色'}</span>
        </button>
        {/* 版本号 */}
        <div
          className="px-2.5 py-1 rounded-full text-[11px] font-mono"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', color: 'var(--text-faint)' }}
        >
          {VERSION}
        </div>
      </div>

      {/* 背景层 */}
      <div className="absolute inset-0 pointer-events-none">
        {isDark ? (
          <>
            {/* 暗色：深空背景 */}
            <div className="absolute inset-0" style={{ background: '#08080f' }} />
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage: 'linear-gradient(rgba(99,102,241,1) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,1) 1px, transparent 1px)',
                backgroundSize: '40px 40px',
              }}
            />
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px]" />
            <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-violet-600/8 rounded-full blur-[100px]" />
            <div
              className="absolute inset-0 opacity-[0.015]"
              style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.5) 2px, rgba(255,255,255,0.5) 4px)' }}
            />
          </>
        ) : (
          <>
            {/* 亮色：暖白渐变背景 */}
            <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #f5f4f0 0%, #eeeaf8 50%, #f0f4ff 100%)' }} />
            <div
              className="absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage: 'linear-gradient(rgba(99,102,241,1) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,1) 1px, transparent 1px)',
                backgroundSize: '40px 40px',
              }}
            />
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-indigo-400/8 rounded-full blur-[120px]" />
            <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-violet-400/6 rounded-full blur-[100px]" />
          </>
        )}
      </div>

      {/* 顶部状态栏 */}
      {isLoaded && hasSave && levelInfo && (
        <div
          className="absolute top-16 right-5 flex items-center gap-3 backdrop-blur-sm rounded-xl px-4 py-2"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
        >
          <span className="text-lg">{levelInfo.icon}</span>
          <div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>继续游戏</div>
            <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{levelInfo.title}</div>
          </div>
          <div className="text-xs text-indigo-400 font-mono">{player?.xp} XP</div>
        </div>
      )}

      {/* 主内容 */}
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        {/* 标题 */}
        <div className="mb-3 inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-1.5 text-sm text-indigo-300">
          <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse" />
          18 个真实工作场景
        </div>

        <h1 className="text-6xl md:text-8xl font-black mb-6 leading-none">
          <span className={`bg-clip-text text-transparent ${
            isDark
              ? 'bg-gradient-to-r from-white to-white/60'
              : 'bg-gradient-to-r from-gray-800 to-gray-600'
          }`}>
            Claude Code
          </span>
          <br />
          <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 bg-clip-text text-transparent">
            Quest
          </span>
        </h1>

        <p className="text-xl mb-12 max-w-xl mx-auto leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          不是看教程，不是写作文<br />
          <span style={{ color: 'var(--text-secondary)' }}>在真实的工作场景中，用真实的命令，学真实的技能</span>
        </p>

        {/* 终端演示 — 永远是暗色风格，像真实终端 */}
        <div className="mb-12 mx-auto max-w-lg bg-[#0d0d18] border border-white/10 rounded-2xl overflow-hidden shadow-2xl shadow-indigo-500/15">
          <div className="flex items-center gap-2 px-4 py-3 bg-white/5 border-b border-white/5">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
            <div className="w-3 h-3 rounded-full bg-green-500/70" />
            <span className="ml-2 text-xs text-white/30 font-mono">~/myproject — claude</span>
          </div>
          <div className="p-5 text-left font-mono text-sm">
            <div className="text-white/25 mb-2 text-xs"># 在游戏里，你会真正输入这些命令</div>
            <div className="flex items-center gap-2">
              <span className="text-indigo-400">❯</span>
              <span className="text-green-300">{typedText}</span>
              <span className={`w-[2px] h-4 bg-white/70 ${showCursor ? 'opacity-100' : 'opacity-0'} transition-opacity`} />
            </div>
          </div>
        </div>

        {/* 按钮 */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={handleStart}
            className="group relative px-10 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-lg rounded-2xl transition-all duration-200 hover:scale-105 hover:shadow-xl hover:shadow-indigo-500/30 active:scale-95"
          >
            <span className="relative z-10">
              {hasSave ? '继续冒险 →' : '开始冒险 →'}
            </span>
          </button>

          {hasSave && (
            <button
              onClick={handleReset}
              className="px-6 py-4 text-sm rounded-2xl border transition-all duration-200"
              style={{ background: 'var(--bg-card)', borderColor: 'var(--border-card)', color: 'var(--text-muted)' }}
            >
              重新开始
            </button>
          )}

          <button
            onClick={() => router.push('/docs')}
            className="px-6 py-4 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-sm rounded-2xl border border-indigo-500/20 transition-all duration-200 flex items-center gap-2"
          >
            📖 官方手册
          </button>
        </div>

        {/* 进度展示 */}
        {hasSave && player && (
          <div className="mt-8 flex items-center justify-center gap-6 text-sm" style={{ color: 'var(--text-muted)' }}>
            <span>✓ 已完成 {player.completedMissions.length}/18 个任务</span>
            <span>·</span>
            <span>⚡ {player.xp} XP</span>
            <span>·</span>
            <span>🔥 {player.currentStreak} 连胜</span>
          </div>
        )}

        {/* 特性介绍 */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
          {[
            { icon: '🖥️', title: '真实终端模拟', desc: '不是选择题，是真正在终端里输入命令' },
            { icon: '🎭', title: '情景剧本', desc: '每一关都是真实的工作危机，有故事，有压力' },
            { icon: '⚡', title: '立即见效', desc: '18 个关卡学完，你已经是 Claude Code 高手' },
          ].map(f => (
            <div
              key={f.title}
              className="rounded-2xl p-5 transition-all hover:scale-[1.02]"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
            >
              <div className="text-2xl mb-3">{f.icon}</div>
              <div className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{f.title}</div>
              <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}