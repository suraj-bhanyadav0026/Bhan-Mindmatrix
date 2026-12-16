'use client';

import React from 'react';
import { Microscope, ShieldCheck, ChevronDown, Users, FileText } from 'lucide-react';

export interface ResearchStudy {
  id: string;
  title: string;
  irbProtocolNumber: string;
  principalInvestigator: string;
  institution: string;
  status: string;
  totalParticipants: number;
  syntheticDataOnly?: boolean;
}

export interface StudySelectorProps {
  studies: ResearchStudy[];
  selectedStudyId: string;
  onSelectStudy: (studyId: string) => void;
  isLoading?: boolean;
}

export const StudySelector: React.FC<StudySelectorProps> = ({
  studies,
  selectedStudyId,
  onSelectStudy,
  isLoading
}) => {
  const currentStudy = studies.find((s) => s.id === selectedStudyId) || studies[0];

  if (!studies || studies.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 text-center">
        <p className="text-xs text-slate-400">No approved scientific research studies assigned to this account.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 backdrop-blur shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Study Info Pill */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-500 flex items-center justify-center text-slate-950 font-black shadow-md shadow-indigo-500/20">
            <Microscope className="w-6 h-6 text-white" />
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white line-clamp-1">
                {currentStudy ? currentStudy.title : 'Select a Study Protocol'}
              </span>
              {currentStudy && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
                  {currentStudy.irbProtocolNumber}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-slate-500" />
                {currentStudy?.totalParticipants || 0} Pseudonymized Subjects (N)
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                IRB Approved Protocol
              </span>
              <span className="text-slate-600">•</span>
              <span className="px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 text-[10px] border border-amber-500/20">
                Synthetic Telemetry
              </span>
            </div>
          </div>
        </div>

        {/* Study Switcher Dropdown */}
        {studies.length > 1 && (
          <div className="relative">
            <label htmlFor="study-select" className="sr-only">
              Switch Research Study Protocol
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium hidden md:inline">
                Active Protocol:
              </span>
              <div className="relative">
                <select
                  id="study-select"
                  value={selectedStudyId}
                  onChange={(e) => onSelectStudy(e.target.value)}
                  disabled={isLoading}
                  className="appearance-none bg-slate-950 border border-slate-700 hover:border-slate-600 rounded-xl px-4 py-2 pr-9 text-xs font-semibold text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer disabled:opacity-50"
                >
                  {studies.map((std) => (
                    <option key={std.id} value={std.id}>
                      {std.title.substring(0, 40)}... ({std.irbProtocolNumber})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
