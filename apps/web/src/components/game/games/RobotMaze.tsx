'use client';

import React, { useEffect, useState } from 'react';
import { IGameProps } from '@bhan-mindmatrix/shared';
import { Bot, ArrowUp, RotateCw, RotateCcw, Play, Trash2, BatteryCharging, Repeat } from 'lucide-react';

export const RobotMaze: React.FC<IGameProps> = ({
  question,
  callbacks,
  isEvaluating,
  disabled = false
}) => {
  const [commandQueue, setCommandQueue] = useState<string[]>([]);
  const {
    gridSize = 4,
    start = [0, 0],
    goal = [2, 1],
    obstacles = [],
    maxSteps = 6,
    availableCommands = ['MOVE_FORWARD', 'TURN_LEFT', 'TURN_RIGHT']
  } = question.content || {};

  useEffect(() => {
    setCommandQueue([]);
  }, [question.id]);

  const commandPalette: Array<{
    cmd: string;
    label: string;
    chip: string;
    icon: React.ReactNode;
  }> = [
    {
      cmd: 'MOVE_FORWARD',
      label: 'Forward',
      chip: 'FORWARD',
      icon: <ArrowUp className="w-4 h-4 text-violet-600" />
    },
    {
      cmd: 'TURN_LEFT',
      label: 'Turn Left',
      chip: 'LEFT',
      icon: <RotateCcw className="w-4 h-4 text-violet-600" />
    },
    {
      cmd: 'TURN_RIGHT',
      label: 'Turn Right',
      chip: 'RIGHT',
      icon: <RotateCw className="w-4 h-4 text-violet-600" />
    },
    {
      cmd: 'REPEAT_2X',
      label: 'Repeat 2x',
      chip: 'REPEAT 2×',
      icon: <Repeat className="w-4 h-4 text-violet-600" />
    }
  ];
  const visibleCommands = commandPalette.filter(item => availableCommands.includes(item.cmd));
  const chipLabelMap = Object.fromEntries(commandPalette.map(item => [item.cmd, item.chip]));

  const handleAddCommand = (cmd: string) => {
    if (commandQueue.length >= maxSteps || disabled || isEvaluating) return;
    callbacks.onFirstInteraction();
    callbacks.onRecordEvent('command_added', { command: cmd });
    setCommandQueue([...commandQueue, cmd]);
  };

  const handleClear = () => {
    callbacks.onRecordEvent('command_removed', { count: commandQueue.length });
    setCommandQueue([]);
  };

  const handleExecute = () => {
    if (commandQueue.length === 0 || disabled || isEvaluating) return;
    callbacks.onRecordEvent('robot_movement_executed', { queue: commandQueue });
    callbacks.onSubmitAnswer({
      questionId: question.id,
      attemptNumber: 1,
      submittedValue: commandQueue,
      telemetry: {} as any,
      difficultyTier: question.difficultyTier
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto items-center">
      {/* Maze Grid Surface */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-inner flex flex-col items-center">
        <div 
          className="grid gap-1.5 p-2 bg-slate-950 rounded-2xl border border-slate-800"
          style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: gridSize * gridSize }).map((_, i) => {
            const r = Math.floor(i / gridSize);
            const c = i % gridSize;
            const isStart = start[0] === r && start[1] === c;
            const isGoal = goal[0] === r && goal[1] === c;
            const isObstacle = obstacles.some((obs: number[]) => obs[0] === r && obs[1] === c);

            return (
              <div
                key={i}
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center font-bold text-xs transition-all ${
                  isStart
                    ? 'bg-violet-600 text-white shadow-md'
                    : isGoal
                    ? 'bg-emerald-500 text-white shadow-md animate-pulse'
                    : isObstacle
                    ? 'bg-rose-950/70 border border-rose-800 text-rose-400'
                    : 'bg-slate-800/80 border border-slate-700/60 text-slate-500'
                }`}
              >
                {isStart ? <Bot className="w-6 h-6" /> : isGoal ? <BatteryCharging className="w-6 h-6" /> : isObstacle ? '✖' : ''}
              </div>
            );
          })}
        </div>
        <span className="text-[10px] font-bold text-slate-400 mt-3">
          Goal: Guide Bot to the Battery Cell without hitting obstacles
        </span>
      </div>

      {/* Instruction Stack & Palette */}
      <div className="space-y-4">
        <div>
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Command Sequence ({commandQueue.length}/{maxSteps})
          </label>
          <div className="min-h-[56px] p-2 bg-slate-50 border border-slate-200 rounded-2xl flex flex-wrap gap-1.5 items-center">
            {commandQueue.length === 0 ? (
              <span className="text-xs text-slate-400 italic px-2">Tap buttons below to construct program</span>
            ) : (
              commandQueue.map((cmd, idx) => (
                <span key={idx} className="text-[10px] font-mono font-bold bg-violet-100 text-violet-800 border border-violet-200 px-2 py-1 rounded-lg">
                  {chipLabelMap[cmd] || cmd}
                </span>
              ))
            )}
          </div>
        </div>

        {/* Command Buttons */}
        <div className={`grid gap-2 ${visibleCommands.length >= 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'}`}>
          {visibleCommands.map(item => (
            <button
              key={item.cmd}
              type="button"
              onClick={() => handleAddCommand(item.cmd)}
              disabled={disabled || isEvaluating || commandQueue.length >= maxSteps}
              className="p-3 bg-white text-slate-800 border border-slate-200 hover:border-violet-300 rounded-xl font-bold text-xs flex flex-col items-center gap-1 shadow-sm disabled:opacity-50"
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Action Dispatch */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={handleClear}
            disabled={commandQueue.length === 0 || disabled || isEvaluating}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            onClick={handleExecute}
            disabled={commandQueue.length === 0 || disabled || isEvaluating}
            className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-violet-500/20"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>{isEvaluating ? 'Running Code...' : 'Execute Sequence'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
