'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { loadGame } from '@/lib/storage';
import { GameState, calculateLevel } from '@/lib/game';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [gameState, setGameState] = useState<GameState | null>(null);

  useEffect(() => {
    const state = loadGame();
    setGameState(state);

    // 监听 localStorage 变化，实时同步其他页面的游戏状态更新
    const handleStorage = () => {
      const updated = loadGame();
      setGameState(updated);
    };

    window.addEventListener('storage', handleStorage);

    // 同页面内的自定义事件（因为 storage 事件不触发同一 tab）
    window.addEventListener('gameStateUpdated', handleStorage);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('gameStateUpdated', handleStorage);
    };
  }, []);

  if (!gameState) return null;

  const { level, title, icon } = calculateLevel(gameState.xp);

  const navItems = [
    { path: '/map', label: '地图', icon: '🗺️' },
    { path: '/skills', label: '技能', icon: '🌳' },
    { path: '/profile', label: '我的', icon: '👤' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-dark-900/90 backdrop-blur-lg border-t border-dark-800">
      <div className="max-w-screen-xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* 玩家信息 */}
          <div className="flex items-center gap-3">
            <span className="text-2xl">{icon}</span>
            <div>
              <div className="text-sm font-medium">{title}</div>
              <div className="text-xs text-dark-400">Lv.{level}</div>
            </div>
          </div>

          {/* XP 显示 */}
          <div className="flex items-center gap-2">
            <span className="text-primary-400 font-bold">{gameState.xp}</span>
            <span className="text-xs text-dark-400">XP</span>
          </div>

          {/* 导航项 */}
          <div className="flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => router.push(item.path)}
                  className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-500/20 text-primary-400'
                      : 'text-dark-400 hover:text-dark-200 hover:bg-dark-800'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span className="text-xs">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}