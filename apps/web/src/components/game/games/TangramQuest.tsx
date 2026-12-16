'use client';

import React, { useState } from 'react';
import { IGameProps } from '@bhan-mindmatrix/shared';
import { Shapes, RotateCw, Check } from 'lucide-react';

export const TangramQuest: React.FC<IGameProps> = ({
  question,
  callbacks,
  isEvaluating,
  disabled = false
}) => {
  const { puzzleName = 'Tangram Silhouette', shapesRequired = [] } = question.content || {};
  
  // Track rotation state per shape piece (0, 90, 180, 270)
  const [pieceRotations, setPieceRotations] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    shapesRequired.forEach((s: any) => {
      init[s.id] = s.defaultRotation || 0;
    });
    return init;
  });

  const handleRotate = (id: string) => {
    if (disabled || isEvaluating) return;
    callbacks.onFirstInteraction();
    callbacks.onRecordEvent('shape_rotated', { shapeId: id });
    setPieceRotations(prev => ({
      ...prev,
      [id]: (prev[id] + 90) % 360
    }));
  };

  const handleSubmit = () => {
    if (disabled || isEvaluating) return;
    callbacks.onSubmitAnswer({
      questionId: question.id,
      attemptNumber: 1,
      submittedValue: pieceRotations,
      telemetry: {} as any,
      difficultyTier: question.difficultyTier
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto text-center">
      <div>
        <span className="text-[10px] font-black uppercase tracking-wider text-pink-700 bg-pink-100 px-2.5 py-1 rounded-md">
          Spatial Assembly
        </span>
        <h3 className="text-xl font-black text-slate-900 mt-2">
          {puzzleName}
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Rotate and orient the geometric tangram pieces to fit into the composed silhouette.
        </p>
      </div>

      {/* Tangram Interactive Pieces Palette */}
      <div className="flex flex-wrap items-center justify-center gap-6 py-6 bg-pink-50/50 border border-pink-200 rounded-3xl">
        {shapesRequired.map((shape: any) => {
          const rotation = pieceRotations[shape.id] || 0;
          return (
            <div key={shape.id} className="flex flex-col items-center gap-2">
              <div 
                className="w-20 h-20 rounded-2xl flex items-center justify-center shadow-md transition-transform duration-300 border border-white/60"
                style={{ 
                  backgroundColor: shape.color,
                  transform: `rotate(${rotation}deg)` 
                }}
              >
                <Shapes className="w-8 h-8 text-white" />
              </div>
              <button
                onClick={() => handleRotate(shape.id)}
                disabled={disabled || isEvaluating}
                className="flex items-center gap-1 text-[11px] font-bold text-pink-700 hover:text-pink-900 bg-white border border-pink-200 px-2.5 py-1 rounded-lg shadow-sm"
              >
                <RotateCw className="w-3 h-3" />
                <span>{rotation}°</span>
              </button>
            </div>
          );
        })}
      </div>

      <div className="pt-2">
        <button
          onClick={handleSubmit}
          disabled={disabled || isEvaluating}
          className="px-8 py-3 bg-pink-600 hover:bg-pink-500 disabled:opacity-40 text-white font-bold text-xs rounded-2xl shadow-md transition-all cursor-pointer"
        >
          {isEvaluating ? 'Validating Geometric Silhouette...' : 'Submit Tangram Assembly'}
        </button>
      </div>
    </div>
  );
};
