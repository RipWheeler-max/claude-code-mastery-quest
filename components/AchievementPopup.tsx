'use client';

import { useEffect, useState } from 'react';
import { ACHIEVEMENTS } from '@/lib/game';

interface AchievementPopupProps {
  achievementId: string;
  show: boolean;
  onComplete?: () => void;
}

export default function AchievementPopup({
  achievementId,
  show,
  onComplete,
}: AchievementPopupProps) {
  const [isVisible, setIsVisible] = useState(false);

  const achievement = ACHIEVEMENTS.find((a) => a.id === achievementId);

  useEffect(() => {
    if (show && achievement) {
      setIsVisible(true);

      const timer = setTimeout(() => {
        setIsVisible(false);
        onComplete?.();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [show, achievement, onComplete]);

  if (!isVisible || !achievement) return null;

  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 animate-slide-down">
      <div className="bg-dark-900 border border-warning-500/50 rounded-xl shadow-xl p-6 min-w-[300px]">
        <div className="flex items-center gap-4">
          <div className="text-4xl">{achievement.icon}</div>
          <div>
            <div className="text-sm text-warning-400 font-medium">
              🏆 成就解锁
            </div>
            <div className="text-xl font-bold mt-1">{achievement.name}</div>
            <div className="text-sm text-dark-400 mt-1">
              {achievement.description}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}