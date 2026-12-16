'use client';

import React, { useState } from 'react';
import { IGameProps } from '@bhan-mindmatrix/shared';
import { Compass, Navigation, CheckCircle2 } from 'lucide-react';

export const MapNavigator: React.FC<IGameProps> = ({
  question,
  callbacks,
  isEvaluating,
  disabled = false
}) => {
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const { origin = {}, destination = {}, instructions = [], options = [] } = question.content || {};

  const handleSelect = (id: string) => {
    if (disabled || isEvaluating) return;
    callbacks.onFirstInteraction();
    callbacks.onRecordEvent('map_route_selected', { routeId: id });
    setSelectedRouteId(id);
  };

  const handleSubmit = () => {
    if (!selectedRouteId || disabled || isEvaluating) return;
    callbacks.onSubmitAnswer({
      questionId: question.id,
      attemptNumber: 1,
      submittedValue: selectedRouteId,
      telemetry: {} as any,
      difficultyTier: question.difficultyTier
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Waypoint Card */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-900 mb-2">
          <Compass className="w-4 h-4 text-amber-600" />
          <span>Cartographic Waypoint Mission</span>
        </div>
        <div className="text-xs font-bold text-slate-700 mb-2">
          Departure: <span className="text-slate-900">{origin.name}</span> ➔ Target: <span className="text-amber-700">{destination.name}</span>
        </div>
        <div className="space-y-1 text-xs text-slate-600 bg-white/80 p-3 rounded-xl border border-amber-100">
          {instructions.map((ins: string, i: number) => (
            <div key={i} className="flex items-center gap-1.5">
              <Navigation className="w-3 h-3 text-amber-600 shrink-0" />
              <span>{ins}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Options */}
      <div>
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-3">
          Select Valid Trajectory Route
        </label>
        <div className="space-y-2.5">
          {options.map((opt: any) => {
            const isSelected = selectedRouteId === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => handleSelect(opt.id)}
                disabled={disabled || isEvaluating}
                className={`w-full p-4 rounded-2xl border text-left text-xs font-bold transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-amber-50 border-amber-500 shadow-md ring-2 ring-amber-300 text-amber-950'
                    : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <span>{opt.label}</span>
                {isSelected && <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 ml-2" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Confirm Action */}
      <div className="text-center pt-2">
        <button
          onClick={handleSubmit}
          disabled={!selectedRouteId || disabled || isEvaluating}
          className="px-8 py-3 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-slate-950 font-bold text-xs rounded-2xl shadow-md transition-all cursor-pointer"
        >
          {isEvaluating ? 'Charting Trajectory...' : 'Chart Navigation Vector'}
        </button>
      </div>
    </div>
  );
};
