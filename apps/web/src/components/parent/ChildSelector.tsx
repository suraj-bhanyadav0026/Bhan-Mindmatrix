'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { User, CheckCircle2, AlertCircle, Clock, ChevronDown } from 'lucide-react';

export interface LinkedChild {
  id: string;
  displayName: string;
  avatarId?: string;
  ageGroup?: string;
  gradeLevel?: number;
  xpTotal?: number;
  level?: number;
  streakDays?: number;
  consentStatus?: 'granted' | 'pending' | 'revoked' | 'verified';
}

interface ChildSelectorProps {
  childrenList: LinkedChild[];
  selectedChildId: string;
  onSelectChild: (childId: string) => void;
}

export const ChildSelector: React.FC<ChildSelectorProps> = ({
  childrenList,
  selectedChildId,
  onSelectChild,
}) => {
  if (!childrenList || childrenList.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 text-center">
        <p className="text-slate-400 text-sm">No linked child accounts found.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1.5">
        <User className="w-3.5 h-3.5 text-cyan-400" />
        Linked Child:
      </span>
      {childrenList.map((child) => {
        const isSelected = child.id === selectedChildId;
        const isConsentVerified = child.consentStatus === 'granted' || child.consentStatus === 'verified';

        return (
          <button
            key={child.id}
            onClick={() => onSelectChild(child.id)}
            className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all border ${
              isSelected
                ? 'bg-cyan-500/15 border-cyan-500 text-cyan-300 shadow-lg shadow-cyan-950/40'
                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
            }`}
          >
            <span className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-base border border-slate-700">
              {child.avatarId?.includes('astronaut') ? '🧑‍🚀' : '🌟'}
            </span>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span>{child.displayName}</span>
                {isConsentVerified ? (
                  <span title="Consent Verified" className="inline-flex">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  </span>
                ) : (
                  <span title="Pending Guardian Verification" className="inline-flex">
                    <Clock className="w-3 h-3 text-amber-400" />
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-400 font-normal">
                Grade {child.gradeLevel || 7} • Level {child.level || 1}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
