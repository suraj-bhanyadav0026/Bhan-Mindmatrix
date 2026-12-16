'use client';

import React, { useState } from 'react';
import { 
  BarChart3, 
  HelpCircle, 
  Info, 
  Sparkles, 
  TrendingUp, 
  ShieldCheck, 
  AlertTriangle, 
  Timer,
  CheckCircle2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface LearningProgressSectionProps {
  analyticsData: any;
  loading: boolean;
}

export const LearningProgressSection: React.FC<LearningProgressSectionProps> = ({
  analyticsData,
  loading
}) => {
  const [showExplanations, setShowExplanations] = useState(false);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-28 bg-slate-900/60 rounded-2xl border border-slate-800" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 bg-slate-900/40 rounded-2xl border border-slate-800" />
          <div className="h-64 bg-slate-900/40 rounded-2xl border border-slate-800" />
        </div>
      </div>
    );
  }

  const performance = analyticsData?.performance || {};
  const cognitiveProfile = analyticsData?.cognitiveProfile || {};
  const improvement = analyticsData?.improvement || {};
  const timingSummary = analyticsData?.timingSummary || {};

  const dimensions = cognitiveProfile?.dimensions || {};
  const distinctQuestions = performance?.distinctQuestions || 0;

  return (
    <div className="space-y-8">
      {/* Statutory Non-Diagnostic Disclosure */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 leading-relaxed">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-white block mb-0.5">Formative Educational Assessment Disclosure</span>
            BHAN MINDMATRIX indicators are formative problem-solving observations derived within interactive mini-games. 
            They do not evaluate IQ, general cognitive capacity, or diagnostic conditions such as ADHD, dyslexia, or autism. 
            All insights support reflective educational growth.
          </div>
        </div>
      </div>

      {/* Accuracy & Independence Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card variant="glass" className="p-4 border-l-4 border-l-cyan-500">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">First-Attempt Accuracy</div>
          <div className="text-2xl font-black text-cyan-300 mt-1">
            {performance.firstAttemptAccuracy !== null ? `${performance.firstAttemptAccuracy}%` : 'N/A'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Solved on 1st prompt</div>
        </Card>

        <Card variant="glass" className="p-4 border-l-4 border-l-emerald-500">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Final Mastery Accuracy</div>
          <div className="text-2xl font-black text-emerald-300 mt-1">
            {performance.finalMasteryAccuracy !== null ? `${performance.finalMasteryAccuracy}%` : 'N/A'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Eventually solved</div>
        </Card>

        <Card variant="glass" className="p-4 border-l-4 border-l-purple-500">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Independent Success</div>
          <div className="text-2xl font-black text-purple-300 mt-1">
            {performance.independentSuccessRate !== null ? `${performance.independentSuccessRate}%` : 'N/A'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Without opening hints</div>
        </Card>

        <Card variant="glass" className="p-4 border-l-4 border-l-amber-500">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Hint-Assisted Success</div>
          <div className="text-2xl font-black text-amber-300 mt-1">
            {performance.hintAssistedSuccessRate !== null ? `${performance.hintAssistedSuccessRate}%` : 'N/A'}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Scaffolded resolution</div>
        </Card>
      </div>

      {/* Metric Explanations Toggle */}
      <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-3">
        <button
          onClick={() => setShowExplanations(!showExplanations)}
          className="w-full flex items-center justify-between text-xs font-bold text-slate-300 hover:text-white"
        >
          <span className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-cyan-400" />
            How to read these metrics: Hints are helpful strategies, not penalties
          </span>
          {showExplanations ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showExplanations && (
          <div className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-400 space-y-2">
            <p>
              • <strong>Independent Success:</strong> Indicates confidence in applying prior knowledge directly without seeking hints.
            </p>
            <p>
              • <strong>Hint-Assisted Success:</strong> Represents <em>metacognitive self-regulation</em> — recognizing when help is needed and successfully absorbing a clue to solve a challenge. On BHAN MINDMATRIX, asking for hints is celebrated as smart problem-solving.
            </p>
            <p>
              • <strong>Average Attempts ({performance.averageAttemptsPerChallenge || 1.0}):</strong> Shows iterative persistence when working through multi-step challenges.
            </p>
          </div>
        )}
      </div>

      {/* Formative Cognitive Skill Profile (Radar Dimensions) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              Formative Cognitive Skill Profile
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Task-specific problem-solving evidence ({cognitiveProfile.reportingCategory || 'Observation'})
            </p>
          </div>
          <Badge variant="cyan" size="sm">
            {distinctQuestions} Distinct Challenges Observed
          </Badge>
        </div>

        {/* Skill Dimensions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(dimensions).map(([skillName, d]: [string, any]) => {
            const hasSufficientEvidence = d.distinctQuestions >= 5;

            return (
              <Card key={skillName} variant="raised" className="p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-white">{skillName}</h4>
                    <span className="text-[11px] text-slate-400">
                      {d.distinctQuestions} distinct challenge{d.distinctQuestions === 1 ? '' : 's'} attempted
                    </span>
                  </div>

                  {hasSufficientEvidence ? (
                    <div className="text-right">
                      <span className="text-lg font-black text-cyan-400">{d.score}</span>
                      <span className="text-xs text-slate-500 font-bold">/100</span>
                    </div>
                  ) : (
                    <Badge variant="amber" size="sm">
                      Insufficient Evidence (Accumulating Data)
                    </Badge>
                  )}
                </div>

                {hasSufficientEvidence ? (
                  <div>
                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.max(0, d.score))}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-semibold">
                      <span>Accuracy: {d.accuracyComponent}%</span>
                      <span>Independence: {d.independenceComponent}%</span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-2.5 flex items-center gap-2 text-xs text-amber-300">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Insufficient Evidence: Requires 5 distinct challenges before presenting score ({d.distinctQuestions}/5 completed).</span>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      {/* Response Pacing & Timing Section (SEPARATED FROM COGNITIVE SCORES) */}
      <Card variant="glass" className="p-5 space-y-3 border-slate-700/80">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-800 flex items-center justify-center">
              <Timer className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Problem-Solving Pacing (Separated Timing Telemetry)</h4>
              <p className="text-xs text-slate-400">
                Pacing metrics monitor deliberate focus versus rapid guessing. They are never used as a measure of cognitive ability.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Median Solving Time</span>
            <span className="text-lg font-black text-white">
              {timingSummary.medianActiveTimeMs ? `${(timingSummary.medianActiveTimeMs / 1000).toFixed(1)}s` : 'N/A'}
            </span>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Challenge Latency</span>
            <span className="text-lg font-black text-white">
              {timingSummary.medianTotalDurationMs ? `${(timingSummary.medianTotalDurationMs / 1000).toFixed(1)}s` : 'N/A'}
            </span>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Valid Observations</span>
            <span className="text-lg font-black text-emerald-400">
              {timingSummary.validObservations || 0}
            </span>
          </div>

          <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">IQR Flagged Outliers</span>
            <span className="text-lg font-black text-amber-400">
              {timingSummary.flaggedOutliersCount || 0}
            </span>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 leading-normal italic">
          * Outliers are flagged for transparency (such as leaving a challenge open during an interruption) and preserved in audit records without distorting median metrics.
        </p>
      </Card>
    </div>
  );
};
