'use client';

import React from 'react';
import { AlertTriangle, Loader2, RotateCcw } from 'lucide-react';

export const StudentLoadingCard: React.FC<{ label?: string }> = ({
  label = 'Loading learning data...'
}) => (
  <div className="flex flex-col items-center justify-center min-h-[280px] bg-white/80 border border-slate-200 rounded-3xl p-8 gap-3">
    <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
    <span className="text-xs font-bold text-slate-500">{label}</span>
  </div>
);

export const StudentErrorCard: React.FC<{
  title?: string;
  message: string;
  onRetry?: () => void;
}> = ({
  title = 'Unable to Load Student Data',
  message,
  onRetry
}) => (
  <div className="bg-white border border-rose-200 rounded-3xl p-8 text-center shadow-sm space-y-3 max-w-lg mx-auto my-8">
    <AlertTriangle className="w-9 h-9 text-rose-500 mx-auto" />
    <h2 className="text-base font-black text-slate-900">{title}</h2>
    <p className="text-xs text-slate-600 leading-relaxed">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>Retry Request</span>
      </button>
    )}
  </div>
);
