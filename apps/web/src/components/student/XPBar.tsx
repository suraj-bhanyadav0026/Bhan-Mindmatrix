'use client';

import React from 'react';

export interface XPBarProps {
  currentXP: number;
  level: number;
  levelTitle: string;
  levelBadge: string;
  progressPercent: number; // 0 to 1
  xpToNext: number;
  compact?: boolean;
}

export const XPBar: React.FC<XPBarProps> = ({
  currentXP,
  level,
  levelTitle,
  levelBadge,
  progressPercent,
  xpToNext,
  compact = false
}) => {
  const safePercent = Math.min(Math.max(Math.round(progressPercent * 100), 0), 100);

  if (compact) {
    return (
      <div className="w-full">
        <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 mb-1">
          <span>Lvl {level}</span>
          <span>{safePercent}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-cyan-500 to-indigo-600 h-1.5 rounded-full transition-all duration-500" 
            style={{ width: `${safePercent}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <span className="text-3xl p-2 bg-indigo-50 border border-indigo-100 rounded-xl">{levelBadge}</span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                Level {level}
              </span>
              <h3 className="text-base font-black text-slate-800">{levelTitle}</h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Accumulate XP through cognitive challenges and streak retention.
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="text-sm font-black text-slate-900">{currentXP.toLocaleString()} XP</div>
          <div className="text-[11px] font-semibold text-slate-400">{xpToNext} XP to Next Tier</div>
        </div>
      </div>

      {/* Animated Fill Bar */}
      <div className="w-full bg-slate-100 rounded-full h-3 p-0.5 border border-slate-200/80">
        <div 
          className="bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 h-2 rounded-full transition-all duration-700 shadow-sm"
          style={{ width: `${safePercent}%` }}
        />
      </div>

      <div className="flex justify-between items-center text-[11px] font-bold text-slate-500 mt-2">
        <span>Progress to Level {level + 1}</span>
        <span className="text-indigo-600 font-extrabold">{safePercent}% Complete</span>
      </div>
    </div>
  );
};
