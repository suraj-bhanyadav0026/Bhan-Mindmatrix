import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'cyan' | 'violet' | 'amber' | 'emerald' | 'rose' | 'slate';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'cyan',
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-xs'
  };

  const variantClasses = {
    cyan: 'bg-cyan-950 text-cyan-300 border border-cyan-800',
    violet: 'bg-purple-950 text-purple-300 border border-purple-800',
    amber: 'bg-amber-950 text-amber-300 border border-amber-800',
    emerald: 'bg-emerald-950 text-emerald-300 border border-emerald-800',
    rose: 'bg-rose-950 text-rose-300 border border-rose-800',
    slate: 'bg-slate-800 text-slate-300 border border-slate-700'
  };

  return (
    <span className={`inline-flex items-center font-bold rounded-full uppercase tracking-wider ${sizeClasses[size]} ${variantClasses[variant]}`}>
      {children}
    </span>
  );
};
