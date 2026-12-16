import React, { HTMLAttributes } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'glass' | 'raised' | 'outlined' | 'bright';
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'glass',
  className = '',
  ...props
}) => {
  const baseClasses = 'rounded-2xl transition-all duration-200';

  const variantClasses = {
    glass: 'bg-slate-900/80 backdrop-blur-md border border-slate-800 text-slate-100 shadow-xl',
    raised: 'bg-slate-800/90 border border-slate-700 text-slate-100 shadow-2xl',
    outlined: 'bg-transparent border border-slate-700 text-slate-200',
    bright: 'bg-white border border-slate-200 text-slate-900 shadow-lg'
  };

  return (
    <div className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>
      {children}
    </div>
  );
};
