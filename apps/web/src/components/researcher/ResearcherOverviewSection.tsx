'use client';

import React from 'react';
import {
  Users,
  ShieldCheck,
  FileSpreadsheet,
  Activity,
  Layers,
  ArrowRight,
  Lock,
  AlertTriangle,
  BookOpen
} from 'lucide-react';

export interface ResearcherOverviewProps {
  overviewData: {
    studyId: string;
    studyTitle: string;
    protocolNumber: string;
    sampleSummary: {
      eligibleParticipantsCount: number;
      totalSessionsLogged: number;
      totalAttemptTrials: number;
      distinctChallengesEvaluated: number;
      minimumCohortGateMet: boolean;
      minCohortThreshold: number;
    };
    privacyNotice: {
      pseudonymization: string;
      piiPolicy: string;
      anonymityCaveat: string;
    };
    recentReports: Array<{
      id: string;
      title: string;
      generatedAt: string;
      sampleSize: number;
      format: string;
    }>;
  };
  onNavigateTab: (tab: string) => void;
}

export const ResearcherOverviewSection: React.FC<ResearcherOverviewProps> = ({
  overviewData,
  onNavigateTab
}) => {
  const { studyTitle, protocolNumber, sampleSummary, privacyNotice, recentReports } = overviewData;

  const kpis = [
    {
      title: 'Eligible Subjects (N)',
      value: sampleSummary.eligibleParticipantsCount,
      subtitle: `Minimum threshold k ≥ ${sampleSummary.minCohortThreshold} met`,
      icon: Users,
      color: 'indigo'
    },
    {
      title: 'Telemetry Sessions (S)',
      value: sampleSummary.totalSessionsLogged,
      subtitle: 'Recorded multi-game experimental sessions',
      icon: Activity,
      color: 'purple'
    },
    {
      title: 'Inquiry Trials (A)',
      value: sampleSummary.totalAttemptTrials,
      subtitle: 'Granular interaction attempt logs',
      icon: Layers,
      color: 'teal'
    },
    {
      title: <>Distinct Challenges (M<sub>q</sub>)</>,
      value: sampleSummary.distinctChallengesEvaluated,
      subtitle: 'Unique curriculum problem tasks',
      icon: BookOpen,
      color: 'amber'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Protocol Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-950/60 via-slate-900 to-purple-950/50 border border-indigo-500/20 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Scientific Research Workspace
              </span>
              <span className="text-xs text-slate-400 font-medium font-mono">
                {protocolNumber}
              </span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white">
              {studyTitle}
            </h1>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              Aggregated, de-identified cognitive science and educational data mining console. All telemetry is pseudonymized with study-scoped keys; individual raw student IDs are strictly prohibited.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
            <button
              onClick={() => onNavigateTab('reports')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-600/20"
            >
              <span>Export Cohort Dataset</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <div
              key={index}
              className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 hover:border-slate-700/80 transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">{kpi.title}</span>
                <div className="p-2 rounded-xl bg-slate-800/80 text-indigo-400 border border-slate-700/60">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-2xl font-black text-white">{kpi.value}</span>
                <p className="text-[11px] text-slate-400 mt-1">{kpi.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Privacy Safeguards Card & Recent Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Privacy & Ethical Governance Notice (2 cols) */}
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <Lock className="w-4 h-4 text-indigo-400" />
            <h2 className="text-sm font-bold text-white">Ethical Data Protection & Privacy Governance</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
              <span className="font-bold text-slate-200 block">Study-Specific Pseudonymization</span>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                {privacyNotice.pseudonymization}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1">
              <span className="font-bold text-slate-200 block">Strict Direct Identifier Prohibition</span>
              <p className="text-slate-400 leading-relaxed text-[11px]">
                {privacyNotice.piiPolicy}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/20 flex items-start gap-2.5 text-xs text-amber-200/90 leading-relaxed">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Statutory Privacy Caveat: </span>
              {privacyNotice.anonymityCaveat}
            </div>
          </div>
        </div>

        {/* Recent Generated Reports (1 col) */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-indigo-400" />
                <h2 className="text-sm font-bold text-white">Recent Datasets</h2>
              </div>
              <button
                onClick={() => onNavigateTab('reports')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
              >
                View All
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {recentReports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1"
                >
                  <span className="text-xs font-bold text-white block">{rep.title}</span>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span>Sample: N={rep.sampleSize}</span>
                    <span>{new Date(rep.generatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span>Audited under IRB Protocol {protocolNumber}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
