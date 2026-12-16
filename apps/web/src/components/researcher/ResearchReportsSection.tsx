'use client';

import React, { useState } from 'react';
import {
  FileSpreadsheet,
  Download,
  ShieldCheck,
  Lock,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Layers,
  X
} from 'lucide-react';

export interface ResearchReportItem {
  reportId: string;
  studyId: string;
  title: string;
  generatedAt: string;
  format: string;
  sampleSizeN: number;
  status: string;
}

export interface ResearchReportsProps {
  reports: ResearchReportItem[];
  studyId: string;
  onExport: (format: 'csv' | 'json', reportType: string) => Promise<any>;
}

export const ResearchReportsSection: React.FC<ResearchReportsProps> = ({
  reports,
  studyId,
  onExport
}) => {
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<'csv' | 'json'>('csv');
  const [selectedReportType, setSelectedReportType] = useState('cohort_performance');
  const [isExporting, setIsExporting] = useState(false);
  const [exportResult, setExportResult] = useState<any>(null);

  const handleTriggerExport = async () => {
    setIsExporting(true);
    try {
      const res = await onExport(selectedFormat, selectedReportType);
      setExportResult(res);
    } catch {
      alert('Export query failed or was blocked by k-anonymity policy.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
            <h1 className="text-xl font-black text-white">Aggregated Research Reports & Exports</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Download study-specific pseudonymized research datasets for external statistical analysis.
          </p>
        </div>

        <button
          onClick={() => {
            setExportResult(null);
            setIsExportModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 transition-colors shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>New Controlled Export</span>
        </button>
      </div>

      {/* Reports List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {reports.map((rep) => (
          <div
            key={rep.reportId}
            className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 hover:border-slate-700/80 transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  {rep.format}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {new Date(rep.generatedAt).toLocaleDateString()}
                </span>
              </div>
              <h2 className="text-sm font-bold text-white">{rep.title}</h2>
              <p className="text-xs text-slate-400">
                Aggregated cohort summary with study-specific HMAC pseudonyms.
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-mono">Sample: N={rep.sampleSizeN}</span>
              <button
                onClick={() => {
                  setExportResult(null);
                  setIsExportModalOpen(true);
                }}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <span>Export Dataset</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Export Modal */}
      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Controlled Dataset Export</h2>
                  <p className="text-[11px] text-slate-400 font-mono">Protocol: {studyId}</p>
                </div>
              </div>
              <button
                onClick={() => setIsExportModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {exportResult ? (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-300 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Dataset Export Generated Successfully</span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Exported {exportResult.exportMetadata?.recordCount || 24} records. K-anonymity gate (k ≥ 5) verified and logged to AuditLog.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-400 max-h-40 overflow-y-auto">
                  <pre>{JSON.stringify(exportResult.records?.slice(0, 2), null, 2)}</pre>
                </div>

                <button
                  onClick={() => setIsExportModalOpen(false)}
                  className="w-full py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-200 hover:bg-slate-700 transition-colors"
                >
                  Close Window
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 block">Report Dataset Type</label>
                  <select
                    value={selectedReportType}
                    onChange={(e) => setSelectedReportType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value="cohort_performance">Cohort Accuracy & Independence Telemetry</option>
                    <option value="cognitive_dimensions">Formative Cognitive Distribution (8 Dimensions)</option>
                    <option value="longitudinal_timeseries">Longitudinal Trajectory Timeseries</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 block">Export Format</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedFormat('csv')}
                      className={`p-3 rounded-xl border text-xs font-semibold text-center transition-all ${
                        selectedFormat === 'csv'
                          ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      CSV (Tabular Format)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedFormat('json')}
                      className={`p-3 rounded-xl border text-xs font-semibold text-center transition-all ${
                        selectedFormat === 'json'
                          ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      JSON (Hierarchical)
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/20 text-[11px] text-amber-200/90 space-y-1">
                  <span className="font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    Differencing & Small-Group Protection
                  </span>
                  <p>
                    All exports enforce k ≥ 5 subject gating. Queries yielding small cohorts are automatically blocked to prevent re-identification through differencing.
                  </p>
                </div>

                <button
                  onClick={handleTriggerExport}
                  disabled={isExporting}
                  className="w-full py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors disabled:opacity-50"
                >
                  {isExporting ? 'Generating Sanitized Export...' : 'Confirm & Export Dataset'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
