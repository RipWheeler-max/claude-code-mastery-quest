'use client';

import { useRouter } from 'next/navigation';
import { getLevelUnlockStatus } from '@/lib/game';
import { GameState } from '@/lib/game';

interface LevelCardProps {
  level: {
    id: number;
    title: string;
    subtitle: string;
    description: string;
    icon: string;
    difficulty: number;
    xpReward: number;
    prerequisites: number[];
  };
  gameState: GameState;
  onClick?: () => void;
}

export default function LevelCard({ level, gameState, onClick }: LevelCardProps) {
  const router = useRouter();
  const isCompleted = gameState.completedLevels.includes(level.id);
  const isUnlocked = getLevelUnlockStatus(gameState, level.id, level.prerequisites);
  const isCurrent = !isCompleted && isUnlocked;

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (isUnlocked) {
      router.push(`/level/${level.id}`);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={!isUnlocked}
      className={`card-hover p-4 text-left transition-all duration-300 ${
        isCompleted
          ? 'border-success-500/50 bg-success-500/5'
          : isCurrent
          ? 'border-primary-500/50 bg-primary-500/5'
          : 'opacity-50 cursor-not-allowed'
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{level.icon}</span>
          <div>
            <div className="font-semibold">Lv.{level.id}</div>
            <div className="text-xs text-dark-400">{level.subtitle}</div>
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
            <span key={i} className="text-warning-400 text-xs">★</span>
          ))}
          {Array.from({ length: 5 - level.difficulty }).map((_, i) => (
            <span key={i} className="text-dark-700 text-xs">★</span>
          ))}
        </div>
        <span className="text-xs text-dark-400">
          +{level.xpReward} XP
        </span>
      </div>
    </button>
  );
}