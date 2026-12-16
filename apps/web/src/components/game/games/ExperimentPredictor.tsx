'use client';

import React, { useState } from 'react';
import { IGameProps } from '@bhan-mindmatrix/shared';
import { Beaker, Eye, CheckCircle2 } from 'lucide-react';

export const ExperimentPredictor: React.FC<IGameProps> = ({
  question,
  callbacks,
  isEvaluating,
  disabled = false
}) => {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [simulationRevealed, setSimulationRevealed] = useState(false);

  const { scenario = '', hypothesisQuestion = '', options = [], simulation = {} } = question.content || {};

  const handleSelect = (id: string) => {
    if (disabled || isEvaluating) return;
    callbacks.onFirstInteraction();
    callbacks.onRecordEvent('option_hover', { optionId: id });
    setSelectedOptionId(id);
  };

  const handleSubmit = () => {
    if (!selectedOptionId || disabled || isEvaluating) return;
    setSimulationRevealed(true);
    callbacks.onSubmitAnswer({
      questionId: question.id,
      attemptNumber: 1,
      submittedValue: selectedOptionId,
      telemetry: {} as any,
      difficultyTier: question.difficultyTier
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Scenario Overview */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-800 mb-2">
          <Beaker className="w-4 h-4 text-emerald-600" />
          <span>Scientific Laboratory Scenario</span>
        </div>
        <p className="text-sm font-semibold text-slate-800 leading-relaxed mb-3">
          {scenario}
        </p>
        <div className="p-3 bg-white/80 rounded-xl border border-emerald-100 text-xs text-slate-700 font-bold">
          {hypothesisQuestion}
        </div>
      </div>

      {/* Hypothesis Options */}
      <div>
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-3">
          Formulate Your Scientific Hypothesis
        </label>
        <div className="space-y-2.5">
          {options.map((opt: any) => {
            const isSelected = selectedOptionId === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => handleSelect(opt.id)}
                disabled={disabled || isEvaluating}
                className={`w-full p-4 rounded-2xl border text-left text-xs font-bold transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-emerald-50 border-emerald-500 shadow-md ring-2 ring-emerald-300 text-emerald-950'
                    : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <span>{opt.text}</span>
                {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 ml-2" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Button */}
      <div className="text-center pt-2">
        <button
          onClick={handleSubmit}
          disabled={!selectedOptionId || disabled || isEvaluating}
          className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs rounded-2xl shadow-md transition-all cursor-pointer"
        >
          {isEvaluating ? 'Running Simulation...' : 'Confirm Hypothesis & Run Experiment'}
        </button>
      </div>
    </div>
  );
};
