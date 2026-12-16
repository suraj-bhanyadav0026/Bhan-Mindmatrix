'use client';

import React, { useState } from 'react';
import {
  Users,
  Search,
  Brain,
  X,
  ShieldCheck,
  ChevronRight,
  Loader2,
  Info,
  AlertTriangle
} from 'lucide-react';
import type {
  NormalizedStudentRosterItem,
  NormalizedStudentProgressDetail
} from '@/lib/teacherNormalizers';

export type { NormalizedStudentRosterItem as StudentRosterItem, NormalizedStudentProgressDetail as StudentProgressDetail };

export interface StudentRosterProps {
  roster: NormalizedStudentRosterItem[];
  isLoading?: boolean;
  hasData?: boolean;
  onFetchStudentProgress: (studentId: string) => Promise<NormalizedStudentProgressDetail | null>;
  classId: string;
}

function formatFractionPct(value: number | null): string {
  return value !== null ? `${Math.round(value * 100)}%` : 'N/A';
}

function formatDateSafe(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
}

export const StudentRosterSection: React.FC<StudentRosterProps> = ({
  roster,
  isLoading,
  hasData = true,
  onFetchStudentProgress
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudentDetail, setSelectedStudentDetail] = useState<NormalizedStudentProgressDetail | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const filteredRoster = (roster || []).filter((s) =>
    s.displayName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenStudent = async (studentId: string) => {
    setIsLoadingDetail(true);
    setDetailError(null);
    setSelectedStudentDetail(null);
    try {
      const detail = await onFetchStudentProgress(studentId);
      if (detail) {
        setSelectedStudentDetail(detail);
      } else {
        setDetailError('Detailed educational progress record could not be resolved for this student.');
      }
    } catch (err: any) {
      setDetailError(err?.message || 'Unable to load student progress details from the server.');
    } finally {
      setIsLoadingDetail(false);
    }
  };

  if (isLoading && roster.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
        <p className="text-xs text-slate-400">Loading authorized student roster...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-400" />
              <h1 className="text-xl font-black text-white">Authorized Student Roster</h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Class roster of verified enrolled learners. Review individual learning metrics, accuracy, and detailed progress summaries.
            </p>
          </div>

          {/* Search input */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search student..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 hover:border-slate-600 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
          </div>
        </div>
      </div>

      {/* Roster Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {!hasData && roster.length === 0 ? (
          <div className="p-8 flex items-center gap-3 text-xs text-slate-400">
            <Info className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Student roster data is currently unavailable.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <th className="py-3 px-4 font-bold">Student Name</th>
                  <th className="py-3 px-4 font-bold">Level & XP</th>
                  <th className="py-3 px-4 font-bold">Sessions</th>
                  <th className="py-3 px-4 font-bold">Distinct Challenges</th>
                  <th className="py-3 px-4 font-bold">Attempt Accuracy</th>
                  <th className="py-3 px-4 font-bold">Independence</th>
                  <th className="py-3 px-4 font-bold">Trend</th>
                  <th className="py-3 px-4 font-bold">Last Activity</th>
                  <th className="py-3 px-4 font-bold text-right">Progress Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredRoster.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-500">
                      {roster.length === 0
                        ? 'No students are currently enrolled in this class.'
                        : 'No students match your search criteria.'}
                    </td>
                  </tr>
                ) : (
                  filteredRoster.map((student) => (
                    <tr
                      key={student.id}
                      className="hover:bg-slate-800/40 transition-colors group"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center font-bold text-emerald-400">
                            {student.displayName.charAt(0)}
                          </div>
                          <div>
                            <span className="font-bold text-white block">
                              {student.displayName}
                            </span>
                            <span className="text-[10px] text-slate-500 font-mono">
                              {student.gradeLevel !== null ? `Grade ${student.gradeLevel}` : 'Grade N/A'}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="text-white font-bold">Lvl {student.level}</span>
                        <span className="text-[10px] text-slate-400 block font-mono">
                          {student.xpTotal} XP
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-slate-300">
                        {student.totalSessions}
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-slate-200">
                        {student.distinctChallengesCompleted}
                      </td>

                      <td className="py-3.5 px-4 font-mono font-semibold text-emerald-400">
                        {formatFractionPct(student.accuracyRate)}
                      </td>

                      <td className="py-3.5 px-4 font-mono font-semibold text-cyan-400">
                        {formatFractionPct(student.independentSuccessRate)}
                      </td>

                      <td className="py-3.5 px-4 text-slate-300 text-[11px]">
                        {student.learningTrend || '—'}
                      </td>

                      <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">
                        {formatDateSafe(student.recentActivityDate)}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleOpenStudent(student.id)}
                          disabled={isLoadingDetail}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-slate-200 transition-colors border border-slate-700 hover:border-emerald-400 disabled:opacity-50"
                        >
                          <span>View Progress</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Error Notice */}
      {detailError && !selectedStudentDetail && (
        <div className="bg-rose-950/30 border border-rose-500/30 rounded-xl p-4 flex items-center justify-between gap-3 text-xs text-rose-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{detailError}</span>
          </div>
          <button
            onClick={() => setDetailError(null)}
            className="text-slate-400 hover:text-white"
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Modal / Progress Drawer */}
      {selectedStudentDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center font-black text-slate-950 text-lg">
                  {selectedStudentDetail.student.displayName.charAt(0)}
                </div>
                <div>
                  <h2 className="text-lg font-black text-white">
                    {selectedStudentDetail.student.displayName}
                  </h2>
                  <p className="text-xs text-slate-400 font-medium">
                    {selectedStudentDetail.student.gradeLevel !== null
                      ? `Grade ${selectedStudentDetail.student.gradeLevel} • `
                      : ''}
                    Level {selectedStudentDetail.student.level} • {selectedStudentDetail.student.xpTotal} XP
                    {selectedStudentDetail.student.streakDays !== null
                      ? ` • ${selectedStudentDetail.student.streakDays} Day Streak`
                      : ''}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedStudentDetail(null)}
                aria-label="Close progress modal"
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Performance Summary Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Challenges</span>
                <span className="text-xl font-black text-white font-mono">
                  {selectedStudentDetail.summary.distinctChallenges}
                </span>
                <span className="text-[10px] text-slate-500 block">
                  {selectedStudentDetail.summary.totalAttempts} attempts
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">First-Attempt</span>
                <span className="text-xl font-black text-emerald-400 font-mono">
                  {formatFractionPct(selectedStudentDetail.summary.firstAttemptAccuracy)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Final Mastery</span>
                <span className="text-xl font-black text-teal-400 font-mono">
                  {formatFractionPct(selectedStudentDetail.summary.finalAccuracy)}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 uppercase font-bold block">Independent</span>
                <span className="text-xl font-black text-cyan-400 font-mono">
                  {formatFractionPct(selectedStudentDetail.summary.independentSuccessRate)}
                </span>
              </div>
            </div>

            {/* Pacing & Exploration Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400 font-medium">Median Active Pacing</span>
                <span className="font-mono font-bold text-slate-200">
                  {selectedStudentDetail.pacing.medianResponseSeconds !== null
                    ? `${selectedStudentDetail.pacing.medianResponseSeconds}s (${selectedStudentDetail.pacing.totalObservations} obs.)`
                    : 'N/A'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                <span className="text-slate-400 font-medium">Subject Exploration Breadth</span>
                <span className="font-mono font-bold text-emerald-400">
                  {formatFractionPct(selectedStudentDetail.summary.explorationBreadth)}
                </span>
              </div>
            </div>

            {/* Formative Skill Profile */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Formative Cognitive Skill Profile
                </h3>
              </div>

              {selectedStudentDetail.skills.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400">
                  No cognitive skill dimension data recorded yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedStudentDetail.skills.map((skill, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-2"
                    >
                      <div>
                        <span className="text-xs font-bold text-slate-200 block">{skill.name}</span>
                        <span className="text-[10px] text-slate-500">
                          {skill.evidenceCount} challenge{skill.evidenceCount === 1 ? '' : 's'} evidence
                        </span>
                      </div>
                      {skill.status === 'sufficient' && skill.score !== null ? (
                        <span className="text-sm font-mono font-bold text-emerald-400">
                          {Math.round(skill.score)}%
                        </span>
                      ) : (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-medium text-right">
                          Insufficient Evidence ({skill.evidenceCount}/5)
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pedagogical Support Observations */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Instructional Observations & Support Guidance
              </h3>
              {selectedStudentDetail.supportNotes.length === 0 ? (
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-400 leading-relaxed">
                  Narrative support notes are unavailable from the individual progress endpoint. Review the verified challenge counts, accuracy, and M_q ≥ 5 skill evidence above.
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedStudentDetail.supportNotes.map((note, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-300 leading-relaxed flex items-start gap-2"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 mt-1.5" />
                      <span>{note}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Non-Diagnostic Disclaimer */}
            <div className="pt-4 border-t border-slate-800 flex items-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                {selectedStudentDetail.disclaimer ||
                  'Formative educational summary to support individualized instruction. Not a diagnostic evaluation.'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
