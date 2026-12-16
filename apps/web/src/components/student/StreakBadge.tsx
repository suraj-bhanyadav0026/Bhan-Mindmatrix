'use client';

import React from 'react';
import { Flame, CheckCircle2 } from 'lucide-react';

export interface StreakBadgeProps {
  streakDays: number;
  isActiveToday?: boolean;
}

export const StreakBadge: React.FC<StreakBadgeProps> = ({
  streakDays,
  isActiveToday = true
}) => {
  const getEncouragement = (days: number) => {
    if (days === 0) return 'Start your journey today!';
    if (days <= 2) return 'Great launch! Maintain velocity!';
    if (days <= 6) return 'Supercharged focus! Keep the streak alive!';
    if (days <= 13) return 'Phenomenal dedication, Explorer!';
    return 'Cognitive Legend Status!';
  };

  return (
    <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-orange-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20">
          <Flame className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-black text-amber-950 tracking-tight">
              {streakDays} Day{streakDays === 1 ? '' : 's'}
            </span>
            {isActiveToday && (
              <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3" /> Logged Today
              </span>
            )}
          </div>
          <p className="text-xs text-amber-800/80 font-medium mt-0.5">
            {getEncouragement(streakDays)}
          </p>
        </div>
      </div>
    </div>
  );
};
