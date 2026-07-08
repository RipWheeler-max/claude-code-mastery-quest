'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadPlayer, calculateLevel, PlayerState, BADGES } from '@/lib/player';
import { useTheme } from '@/lib/theme';
import missionsData from '@/data/missions.json';

const VERSION = 'v1.3.0';

const CATEGORY_STYLES: Record<string, { bg: string; border: string; text: string; lightBg: string; lightBorder: string; lightText: string }> = {
  basics:       { bg: 'bg-emerald-500/10',  border: 'border-emerald-500/30',  text: 'text-emerald-400',  lightBg: 'bg-emerald-50',    lightBorder: 'border-emerald-300',  lightText: 'text-emerald-700'  },
  intermediate: { bg: 'bg-blue-500/10',     border: 'border-blue-500/30',     text: 'text-blue-400',     lightBg: 'bg-blue-50',       lightBorder: 'border-blue-300',     lightText: 'text-blue-700'     },
  advanced:     { bg: 'bg-violet-500/10',   border: 'border-violet-500/30',   text: 'text-violet-400',   lightBg: 'bg-violet-50',     lightBorder: 'border-violet-300',   lightText: 'text-violet-700'   },
  mastery:      { bg: 'bg-amber-500/10',    border: 'border-amber-500/30',    text: 'text-amber-400',    lightBg: 'bg-amber-50',      lightBorder: 'border-amber-300',    lightText: 'text-amber-700'    },
};

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggle}
      title={isDark ? '切换为亮色主题' : '切换为暗色主题'}
      className={`
        relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold
        transition-all duration-300 select-none overflow-hidden
        ${isDark
          ? 'bg-indigo-500/10 border-indigo-500/25 text-indigo-300 hover:bg-indigo-500/20'
          : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100 shadow-sm'
        }
      `}
    >
      {/* 太阳/月亮图标 */}
      <span
        className="transition-all duration-500 text-sm"
        style={{ transform: isDark ? 'rotate(0deg)' : 'rotate(180deg)' }}
      >
        {isDark ? '🌙' : '☀️'}
      </span>
      <span className="hidden sm:inline">{isDark ? '暗色' : '亮色'}</span>

      {/* 滑动指示条 */}
      <span className={`
        absolute bottom-0 left-0 h-0.5 w-full transition-all duration-500
        ${isDark ? 'bg-indigo-500/40' : 'bg-amber-400/60'}
      `} />
    </button>
  );
}

export default function HubPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [player, setPlayer] = useState<PlayerState | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  useEffect(() => {
    const state = loadPlayer();
    setPlayer(state);
  }, []);

  if (!player) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-base)' }}>
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const levelInfo = calculateLevel(player.xp);
  const categories = missionsData.categories;

  const filteredMissions = activeCategory === 'all'
    ? missionsData.missions
    : missionsData.missions.filter(m => m.category === activeCategory);

  const totalMissions = missionsData.missions.length;
  const completedCount = player.completedMissions.length;
  const progressPct = Math.round((completedCount / totalMissions) * 100);

  // 根据主题选择样式
  const cs = (dark: string, light: string) => isDark ? dark : light;

  return (
    <div className="min-h-screen transition-colors duration-300" style={{ background: 'var(--bg-base)' }}>

      {/* ── 顶部导航栏 ───────────────────────────────────────── */}
      <header
        className="sticky top-0 z-40 backdrop-blur-xl border-b transition-colors duration-300"
        style={{ background: 'var(--bg-nav)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="max-w-7xl mx-auto px-5 h-14 flex items-center justify-between gap-3">

          {/* Logo */}
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2.5 shrink-0 hover:opacity-80 transition-opacity"
          >
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black text-white
              ${isDark ? 'bg-gradient-to-br from-indigo-500 to-violet-600' : 'bg-gradient-to-br from-indigo-500 to-violet-600'}
            `}>
              CC
            </div>
            <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
              Claude Code Quest
            </span>
            <span
              className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold"
              style={{ background: 'var(--bg-card)', color: 'var(--text-muted)', border: '1px solid var(--border-card)' }}
            >
              {VERSION}
            </span>
          </button>

          {/* 右侧工具栏 */}
          <div className="flex items-center gap-2">
            {/* 官方手册入口 */}
            <button
              onClick={() => router.push('/docs')}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all
                ${isDark
                  ? 'bg-indigo-500/10 border-indigo-500/25 text-indigo-300 hover:bg-indigo-500/20'
                  : 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100 shadow-sm'
                }`}
            >
              📖 <span>官方手册</span>
            </button>

            {/* 分隔线 */}
            <div className="w-px h-4 hidden sm:block" style={{ background: 'var(--border-subtle)' }} />

            {/* 主题切换按钮 */}
            <ThemeToggle />

            {/* 分隔线 */}
            <div className="w-px h-4 hidden md:block" style={{ background: 'var(--border-subtle)' }} />

            {/* XP 条 */}
            <div className="hidden md:flex items-center gap-2.5">
              <div className="text-right">
                <div className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>{levelInfo.title}</div>
                <div className="text-xs font-mono font-bold" style={{ color: 'var(--text-secondary)' }}>{player.xp} XP</div>
              </div>
              <div
                className="w-20 h-1.5 rounded-full overflow-hidden"
                style={{ background: 'var(--border-card)' }}
              >
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-500"
                  style={{ width: `${levelInfo.progress}%` }}
                />
              </div>
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-sm"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}
              >
                {levelInfo.icon}
              </div>
            </div>

            {/* 连胜 */}
            {player.currentStreak > 0 && (
              <div className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs
                ${isDark ? 'bg-orange-500/10 border border-orange-500/25 text-orange-400' : 'bg-orange-50 border border-orange-200 text-orange-600 shadow-sm'}
              `}>
                🔥 <span className="font-bold">{player.currentStreak}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 py-8">

        {/* ── 总进度卡片 ───────────────────────────────────────── */}
        <div
          className={`mb-8 rounded-2xl p-5 flex items-center gap-5 border transition-all
            ${isDark
              ? 'bg-gradient-to-r from-indigo-600/10 to-violet-600/10 border-indigo-500/20'
              : 'bg-gradient-to-r from-indigo-50 to-violet-50 border-indigo-200 shadow-sm'
            }`}
        >
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>总进度</h2>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {completedCount} / {totalMissions} 任务完成
              </span>
            </div>
            <div
              className="h-2.5 rounded-full overflow-hidden"
              style={{ background: 'var(--border-card)' }}
            >
              <div
                className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 rounded-full transition-all duration-700"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="mt-2 flex gap-4 text-xs" style={{ color: 'var(--text-muted)' }}>
              <span>📍 {progressPct}% 完成</span>
              <span>⚡ {player.xp} XP 累计</span>
              <span>🏆 {player.unlockedBadges.length} 枚徽章</span>
            </div>
          </div>
          {completedCount === totalMissions && (
            <div className="text-4xl animate-bounce shrink-0">🎓</div>
          )}
        </div>

        {/* ── 分类筛选 ─────────────────────────────────────────── */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveCategory('all')}
            className={`flex-shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all border
              ${activeCategory === 'all'
                ? isDark
                  ? 'bg-white/15 text-white border-white/20'
                  : 'bg-gray-800 text-white border-gray-700'
                : isDark
                  ? 'border-transparent text-white/40 hover:text-white/60 hover:bg-white/5'
                  : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              }`}
          >
            全部 ({totalMissions})
          </button>

          {categories.map(cat => {
            const style = CATEGORY_STYLES[cat.id];
            const count = missionsData.missions.filter(m => m.category === cat.id).length;
            const doneCount = missionsData.missions.filter(m => m.category === cat.id && player.completedMissions.includes(m.id)).length;
            const isActive = activeCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all border
                  ${isActive
                    ? isDark
                      ? `${style.bg} ${style.border} ${style.text}`
                      : `${style.lightBg} ${style.lightBorder} ${style.lightText}`
                    : isDark
                      ? 'border-transparent text-white/40 hover:text-white/60 hover:bg-white/5'
                      : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                  }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
                <span className="opacity-60 font-mono">{doneCount}/{count}</span>
              </button>
            );
          })}
        </div>

        {/* ── 任务网格 ─────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMissions.map((mission, idx) => {
            const isCompleted = player.completedMissions.includes(mission.id);
            const catStyle = CATEGORY_STYLES[mission.category];
            const cat = categories.find(c => c.id === mission.category);

            return (
              <button
                key={mission.id}
                onClick={() => router.push(`/mission/${mission.id}`)}
                className={`group relative text-left p-5 rounded-2xl border transition-all duration-200 hover:scale-[1.015] hover:shadow-lg
                  ${isCompleted
                    ? isDark
                      ? `${catStyle.bg} ${catStyle.border}`
                      : `${catStyle.lightBg} ${catStyle.lightBorder}`
                    : isDark
                      ? 'hover:border-white/12 hover:bg-white/[0.04]'
                      : 'hover:bg-white hover:shadow-md'
                  }`}
                style={!isCompleted ? {
                  background: 'var(--bg-card)',
                  borderColor: 'var(--border-card)',
                } : undefined}

              >
                {/* 完成标记 */}
                {isCompleted && (
                  <div className={`absolute top-3.5 right-3.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] border
                    ${isDark ? `${catStyle.bg} ${catStyle.border} ${catStyle.text}` : `${catStyle.lightBg} ${catStyle.lightBorder} ${catStyle.lightText}`}
                  `}>
                    ✓
                  </div>
                )}

                {/* 标题行 */}
                <div className="flex items-start gap-3 mb-3">
                  <span className="text-2xl shrink-0">{mission.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-[10px] font-mono" style={{ color: 'var(--text-faint)' }}>
                        第 {mission.id} 关
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold
                        ${isDark ? `${catStyle.text} ${catStyle.bg}` : `${catStyle.lightText} ${catStyle.lightBg}`}
                      `}>
                        {cat?.name}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm leading-snug" style={{ color: 'var(--text-primary)' }}>
                      {mission.title}
                    </h3>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{mission.subtitle}</p>
                  </div>
                </div>

                {/* 场景描述 */}
                <p className="text-xs line-clamp-2 mb-4 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {mission.scenario.setting}
                </p>

                {/* 底部信息 */}
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i} className={`text-xs ${i < mission.difficulty ? 'text-amber-400' : isDark ? 'text-white/12' : 'text-gray-200'}`}>★</span>
                    ))}
                  </div>
                  <span className={`text-xs font-mono font-bold
                    ${isCompleted
                      ? isDark ? catStyle.text : catStyle.lightText
                      : isDark ? 'text-white/25' : 'text-gray-300'
                    }`}
                  >
                    +{mission.xpReward} XP
                  </span>
                </div>

                {/* Hover 箭头 */}
                <div className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className={`text-xs ${isDark ? catStyle.text : catStyle.lightText}`}>→</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* ── 徽章展示 ─────────────────────────────────────────── */}
        {player.unlockedBadges.length > 0 && (
          <div
            className="mt-10 rounded-2xl p-5 border"
            style={{ background: 'var(--bg-card)', borderColor: 'var(--border-card)' }}
          >
            <h3 className="font-bold text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>🏆 已解锁徽章</h3>
            <div className="flex flex-wrap gap-2.5">
              {BADGES.filter(b => player.unlockedBadges.includes(b.id)).map(badge => (
                <div
                  key={badge.id}
                  title={badge.desc}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5
                    ${isDark ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-amber-50 border border-amber-200'}
                  `}
                >
                  <span className="text-base">{badge.icon}</span>
                  <span className={`text-xs font-semibold ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>{badge.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
