'use client';

import React from 'react';
import { School, Users, BookOpen, ChevronDown } from 'lucide-react';

import type { TeacherClass } from '@/lib/teacherNormalizers';
export type { TeacherClass };

export interface ClassSelectorProps {
  classes: TeacherClass[];
  selectedClassId: string;
  onSelectClass: (classId: string) => void;
  isLoading?: boolean;
}

export const ClassSelector: React.FC<ClassSelectorProps> = ({
  classes,
  selectedClassId,
  onSelectClass,
  isLoading
}) => {
  const currentClass = classes.find((c) => c.id === selectedClassId) || classes[0];

  if (!classes || classes.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 text-center">
        <p className="text-xs text-slate-400">No classroom sections assigned to this instructor profile.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/80 border border-slate-800/80 rounded-2xl p-4 backdrop-blur shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Class Overview Pill */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-slate-950 font-black shadow-md shadow-emerald-500/20">
            <School className="w-6 h-6 text-white" />
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">
                {currentClass ? currentClass.name : 'Select a Classroom'}
              </span>
              {currentClass && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Grade {currentClass.gradeLevel}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-slate-500" />
                {currentClass?.studentCount || 0} Enrolled Students
              </span>
              <span className="text-slate-600">•</span>
              <span className="flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                Curriculum Track
              </span>
            </div>
          </div>
        </div>

        {/* Classroom Switcher Dropdown */}
        {classes.length > 1 && (
          <div className="relative">
            <label htmlFor="class-select" className="sr-only">
              Switch Classroom
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium hidden md:inline">
                Active Section:
              </span>
              <div className="relative">
                <select
                  id="class-select"
                  value={selectedClassId}
                  onChange={(e) => onSelectClass(e.target.value)}
                  disabled={isLoading}
                  className="appearance-none bg-slate-950 border border-slate-700 hover:border-slate-600 rounded-xl px-4 py-2 pr-9 text-xs font-semibold text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer disabled:opacity-50"
                >
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name} (Grade {cls.gradeLevel} — {cls.studentCount} students)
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
