'use client';

import React from 'react';
import { AVATAR_CATALOGUE, IAvatar } from '@bhan-mindmatrix/shared';
import { Lock, Check } from 'lucide-react';

export interface AvatarSelectorProps {
  selectedAvatarId: string;
  studentLevel: number;
  onSelect: (avatar: IAvatar) => void;
}

export const AvatarSelector: React.FC<AvatarSelectorProps> = ({
  selectedAvatarId,
  studentLevel,
  onSelect
}) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
      {AVATAR_CATALOGUE.map((avatar) => {
        const isSelected = selectedAvatarId === avatar.id;
        const isLocked = avatar.unlockCondition === 'level' && (avatar.requiredLevel || 1) > studentLevel;

        return (
          <button
            key={avatar.id}
            onClick={() => !isLocked && onSelect(avatar)}
            disabled={isLocked}
            className={`p-4 rounded-2xl border text-center transition-all relative flex flex-col items-center ${
              isSelected
                ? 'bg-blue-50 border-blue-500 shadow-md ring-2 ring-blue-400/40'
                : isLocked
                ? 'bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed'
                : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
            }`}
          >
            {isSelected && (
              <span className="absolute top-2 right-2 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs shadow-sm">
                <Check className="w-3 h-3 stroke-[3]" />
              </span>
            )}
            
            <div className="text-4xl p-2 bg-slate-50 rounded-2xl mb-2 border border-slate-100">
              {avatar.emoji}
            </div>

            <div className="font-bold text-xs text-slate-900">{avatar.name}</div>
            
            {isLocked ? (
              <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500 mt-1">
                <Lock className="w-2.5 h-2.5" /> Lvl {avatar.requiredLevel}
              </div>
            ) : (
              <span className="text-[10px] font-semibold text-slate-400 capitalize mt-1">
                {avatar.category}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
