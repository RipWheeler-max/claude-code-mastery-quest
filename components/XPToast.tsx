'use client';

import { useEffect, useState } from 'react';

interface XPToastProps {
  xp: number;
  show: boolean;
  onComplete?: () => void;
}

export default function XPToast({ xp, show, onComplete }: XPToastProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [animationClass, setAnimationClass] = useState('');

  useEffect(() => {
    if (show) {
      setIsVisible(true);
      setAnimationClass('animate-slide-up');

      const timer = setTimeout(() => {
        setAnimationClass('animate-fade-out');
        setTimeout(() => {
          setIsVisible(false);
          onComplete?.();
        }, 500);
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed top-4 right-4 z-50 ${animationClass}`}
    >
      <div className="bg-primary-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3">
        <span className="text-2xl">🎉</span>
        <div>
          <div className="font-bold text-lg">+{xp} XP</div>
          <div className="text-sm text-primary-200">获得经验值</div>
        </div>
      </div>
    </div>
  );
}