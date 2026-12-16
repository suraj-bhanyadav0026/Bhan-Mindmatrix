'use client';

import React, { useState } from 'react';
import { IGameProps } from '@bhan-mindmatrix/shared';
import { HeartPulse, Check, Sparkles } from 'lucide-react';

export const BodyMapper: React.FC<IGameProps> = ({
  question,
  callbacks,
  isEvaluating,
  disabled = false
}) => {
  const [placedParts, setPlacedParts] = useState<Record<string, string>>({});
  const { targetSystem = '', parts = [] } = question.content || {};

  const anatomyTargets = [
    { id: 'cranial', name: 'Cranial Cavity (Head)', top: '15%', left: '50%' },
    { id: 'thoracic_sides', name: 'Thoracic Sides (Chest)', top: '35%', left: '38%' },
    { id: 'thoracic_center', name: 'Thoracic Center (Chest)', top: '38%', left: '50%' },
    { id: 'upper_left_abdomen', name: 'Upper Left Abdomen', top: '55%', left: '58%' },
    { id: 'upper_right_abdomen', name: 'Upper Right Abdomen', top: '52%', left: '42%' },
    { id: 'lower_abdomen', name: 'Lower Abdomen', top: '68%', left: '50%' }
  ];

  const handleSlotSelect = (partId: string, regionId: string) => {
    if (disabled || isEvaluating) return;
    callbacks.onFirstInteraction();
    callbacks.onRecordEvent('tile_drop', { partId, regionId });
    setPlacedParts(prev => ({ ...prev, [partId]: regionId }));
  };

  const handleSubmit = () => {
    if (Object.keys(placedParts).length === 0 || disabled || isEvaluating) return;
    callbacks.onSubmitAnswer({
      questionId: question.id,
      attemptNumber: 1,
      submittedValue: placedParts,
      telemetry: {} as any,
      difficultyTier: question.difficultyTier
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto items-center">
      {/* Anatomy Visual Target Map */}
      <div className="bg-lime-50/70 border border-lime-200 rounded-3xl p-6 relative min-h-[320px] flex items-center justify-center">
        <div className="text-center w-full">
          <HeartPulse className="w-16 h-16 text-lime-600/40 mx-auto mb-2" />
          <span className="text-xs font-black uppercase tracking-wider text-lime-900 block mb-4">
            {targetSystem} Diagram
          </span>

          <div className="space-y-2">
            {anatomyTargets.map(target => {
              // Find organ placed in this target
              const placedPartId = Object.keys(placedParts).find(k => placedParts[k] === target.id);
              const organ = parts.find((p: any) => p.id === placedPartId);

              return (
                <div 
                  key={target.id}
                  className="p-2.5 rounded-xl border border-lime-200/80 bg-white/90 text-xs font-bold text-slate-700 flex items-center justify-between"
                >
                  <span className="text-slate-500">{target.name}</span>
                  {organ ? (
                    <span className="text-lime-800 bg-lime-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                      <span>{organ.icon}</span> <span>{organ.name}</span>
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400 italic">Unassigned Slot</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Organs Palette */}
      <div className="space-y-4">
        <div>
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Match Organs to Anatomical Positions
          </label>
          <div className="space-y-3">
            {parts.map((part: any) => (
              <div key={part.id} className="p-3 bg-white border border-slate-200 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{part.icon}</span>
                    <span className="text-xs font-black text-slate-900">{part.name}</span>
                  </div>
                  <select
                    value={placedParts[part.id] || ''}
                    onChange={(e) => handleSlotSelect(part.id, e.target.value)}
                    disabled={disabled || isEvaluating}
                    className="text-xs font-bold bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-slate-700"
                  >
                    <option value="">Select target slot...</option>
                    {anatomyTargets.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <p className="text-[10px] text-slate-500">{part.clue}</p>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={Object.keys(placedParts).length < parts.length || disabled || isEvaluating}
          className="w-full py-3 bg-lime-600 hover:bg-lime-500 disabled:opacity-40 text-white font-bold text-xs rounded-2xl shadow-md transition-all cursor-pointer"
        >
          {isEvaluating ? 'Evaluating Placements...' : 'Validate Anatomy Mapping'}
        </button>
      </div>
    </div>
  );
};
