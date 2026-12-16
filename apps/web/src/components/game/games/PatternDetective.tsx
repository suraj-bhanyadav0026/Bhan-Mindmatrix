'use client';

import React, { useState } from 'react';
import { IGameProps } from '@bhan-mindmatrix/shared';
import { Sparkles, Check } from 'lucide-react';

export const PatternDetective: React.FC<IGameProps> = ({
  question,
  callbacks,
  isEvaluating,
  disabled = false
}) => {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  const { sequence = [], ruleType = 'Sequence Pattern', options = [] } = question.content || {};

  const handleSelectOption = (opt: number) => {
    if (disabled || isEvaluating) return;
    callbacks.onFirstInteraction();
    callbacks.onRecordEvent('option_hover', { option: opt });
    setSelectedAnswer(opt);
  };

  const handleConfirm = () => {
    if (selectedAnswer === null || disabled || isEvaluating) return;
    callbacks.onSubmitAnswer({
      questionId: question.id,
      attemptNumber: 1,
      submittedValue: selectedAnswer,
      telemetry: {} as any,
      difficultyTier: question.difficultyTier
    });
  };

  return (
    <div className="space-y-6 text-center max-w-2xl mx-auto">
      <div>
        <span className="text-[10px] font-black uppercase tracking-wider text-cyan-700 bg-cyan-100 px-2.5 py-1 rounded-md">
          {ruleType}
        </span>
        <h3 className="text-xl font-black text-slate-900 mt-2">
          Identify the Missing Pattern Element
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Observe how the sequence transitions from left to right. Deduce the governing rule.
        </p>
      </div>

      {/* Sequence Display Nodes */}
      <div className="flex flex-wrap items-center justify-center gap-3 py-4">
        {sequence.map((item: any, idx: number) => {
          const isMissing = item === '?';
          return (
            <div
              key={idx}
              className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center font-mono font-black text-lg transition-all ${
                isMissing
                  ? selectedAnswer !== null
                    ? 'bg-cyan-500 text-slate-950 border-2 border-cyan-400 shadow-lg scale-105'
                    : 'bg-amber-100 text-amber-900 border-2 border-dashed border-amber-400 animate-pulse'
                  : 'bg-slate-100 text-slate-800 border border-slate-200 shadow-sm'
              }`}
            >
              {isMissing ? (selectedAnswer !== null ? selectedAnswer : '?') : item}
            </div>
          );
        })}
      </div>

      {/* Candidate Tile Selection */}
      <div className="pt-2">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-3">
          Select Candidate Value
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-md mx-auto">
          {options.map((opt: number) => {
            const isSelected = selectedAnswer === opt;
            return (
              <button
                key={opt}
                onClick={() => handleSelectOption(opt)}
                disabled={disabled || isEvaluating}
                className={`py-3 px-4 rounded-2xl font-mono font-bold text-sm border transition-all ${
                  isSelected
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md ring-2 ring-cyan-300'
                    : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-4">
        <button
          onClick={handleConfirm}
          disabled={selectedAnswer === null || disabled || isEvaluating}
          className="px-8 py-3 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-bold text-xs rounded-2xl shadow-md transition-all cursor-pointer"
        >
          {isEvaluating ? 'Evaluating Telemetry...' : 'Submit Pattern Hypothesis'}
        </button>
      </div>
    </div>
  );
};
