'use client';

import React from 'react';
import { Lock, Sparkles, Check } from 'lucide-react';

export interface AchievementCardProps {
  name: string;
  description: string;
  emoji: string;
  xpReward: number;
  isUnlocked: boolean;
  unlockedAt?: Date;
  category: string;
}

export const AchievementCard: React.FC<AchievementCardProps> = ({
  name,
  description,
  emoji,
  xpReward,
  isUnlocked,
  unlockedAt,
  category
}) => {
  return (
    <div className={`p-4 rounded-2xl border transition-all ${
      isUnlocked 
        ? 'bg-white border-amber-200 shadow-sm hover:border-amber-300' 
        : 'bg-slate-50/60 border-slate-200/60 opacity-60'
    }`}>
      <div className="flex items-center gap-3">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border ${
          isUnlocked 
            ? 'bg-amber-50 border-amber-200 shadow-sm' 
            : 'bg-slate-200/50 border-slate-300/50'
        }`}>
          {isUnlocked ? emoji : <Lock className="w-5 h-5 text-slate-400" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-xs font-black text-slate-900 truncate">{name}</h4>
            {isUnlocked && <Check className="w-3.5 h-3.5 text-emerald-600" />}
          </div>
          <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{description}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <span
              className="text-[10px] font-extrabold text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded-md"
              title="Badge milestone metadata (Explorer XP balance is credited exclusively from verified gameplay)"
            >
              +{xpReward} Milestone Pts
            </span>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              {category}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
