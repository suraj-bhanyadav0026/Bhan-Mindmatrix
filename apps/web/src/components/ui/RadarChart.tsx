import React, { useEffect, useRef } from 'react';
import { ICognitiveProfileRadar } from '@bhan-mindmatrix/shared';

export interface RadarChartProps {
  data: ICognitiveProfileRadar;
  size?: number;
}

export const RadarChart: React.FC<RadarChartProps> = ({
  data,
  size = 420
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 45;

    ctx.clearRect(0, 0, width, height);

    const skills = [
      { name: 'Pattern Recognition', val: data.patternRecognition },
      { name: 'Numerical Reasoning', val: data.numericalReasoning },
      { name: 'Logical Deduction', val: data.logicalDeduction },
      { name: 'Spatial Rotation', val: data.spatialRotation },
      { name: 'Algorithmic Logic', val: data.algorithmicLogic },
      { name: 'Classification', val: data.classification },
      { name: 'Processing Speed', val: data.processingSpeed },
      { name: 'Cognitive Flexibility', val: data.cognitiveFlexibility }
    ];

    const total = skills.length;
    const angleStep = (Math.PI * 2) / total;

    // Concentric Web rings
    for (let level = 1; level <= 5; level++) {
      const r = (radius / 5) * level;
      ctx.beginPath();
      for (let i = 0; i < total; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const x = centerX + Math.cos(angle) * r;
        const y = centerY + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Radial Spokes
    for (let i = 0; i < total; i++) {
      const angle = i * angleStep - Math.PI / 2;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.strokeStyle = '#475569';
      ctx.stroke();

      // Axis Label
      const labelX = centerX + Math.cos(angle) * (radius + 24);
      const labelY = centerY + Math.sin(angle) * (radius + 24);
      ctx.font = 'bold 11px Plus Jakarta Sans, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(skills[i].name, labelX, labelY);
    }

    // Data Shape
    ctx.beginPath();
    for (let i = 0; i < total; i++) {
      const angle = i * angleStep - Math.PI / 2;
      const r = radius * skills[i].val;
      const x = centerX + Math.cos(angle) * r;
      const y = centerY + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 188, 212, 0.25)';
    ctx.fill();
    ctx.strokeStyle = '#00bcd4';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }, [data, size]);

  return (
    <div className="flex items-center justify-center">
      <canvas ref={canvasRef} width={size} height={size} className="max-w-full" />
    </div>
  );
};
