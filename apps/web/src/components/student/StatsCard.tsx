'use client';

import React from 'react';

export interface StatsCardProps {
  label: string;
  value: string | number;
  emoji: string;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: string;
  colorClass?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  label,
  value,
  emoji,
  trend,
  trendValue,
  colorClass = 'text-blue-600'
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
          {label}
        </span>
        <div className={`text-2xl font-black ${colorClass} tracking-tight`}>
          {value}
        </div>
        {trendValue && (
          <span className="text-[10px] font-semibold text-slate-500 mt-0.5 block">
            {trendValue}
          </span>
        )}
      </div>
      <div className="text-3xl p-2.5 bg-slate-50 border border-slate-100 rounded-2xl">
        {emoji}
      </div>
    </div>
  );
};
