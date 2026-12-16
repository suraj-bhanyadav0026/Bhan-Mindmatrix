'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useParams, notFound } from 'next/navigation';
import {
  WorldSlug,
  DifficultyTier,
  IGameSubmissionPayload
} from '@bhan-mindmatrix/shared';
import { GameEngine, PublicGameQuestion, QueuedBehavioralEvent } from '@/components/game/GameEngine';
import { PatternDetective } from '@/components/game/games/PatternDetective';
import { ExperimentPredictor } from '@/components/game/games/ExperimentPredictor';
import { RobotMaze } from '@/components/game/games/RobotMaze';
import { BodyMapper } from '@/components/game/games/BodyMapper';
import { MapNavigator } from '@/components/game/games/MapNavigator';
import { TangramQuest } from '@/components/game/games/TangramQuest';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { ArrowLeft, Loader2, AlertTriangle, RotateCcw } from 'lucide-react';

const GAME_META_MAP: Record<string, { name: string; worldSlug: WorldSlug; worldName: string }> = {
  'pattern-detective': { name: 'Pattern Detective', worldSlug: 'math', worldName: 'Math Universe' },
  'experiment-predictor': { name: 'Experiment Predictor', worldSlug: 'science', worldName: 'Science Explorer' },
  'robot-maze': { name: 'Robot Maze', worldSlug: 'code', worldName: 'Code Galaxy' },
  'body-mapper': { name: 'Body Mapper', worldSlug: 'bio', worldName: 'Bio World' },
  'map-navigator': { name: 'Map Navigator', worldSlug: 'discovery', worldName: 'Discovery Planet' },
  'tangram-quest': { name: 'Tangram Quest', worldSlug: 'creative', worldName: 'Creative Studio' }
};

export default function StudentPlayPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { refreshProfile } = useAuth();

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [startingTier, setStartingTier] = useState<DifficultyTier>(1);
  const [questions, setQuestions] = useState<PublicGameQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const initStartedForSlugRef = useRef<string | null>(null);

  const meta = GAME_META_MAP[slug];

  const initGame = useCallback(async () => {
    if (!meta) return;
    setIsLoading(true);
    setLoadError(null);

    // 1. Start server-controlled session (do NOT pass client initialTier)
    const sessionRes = await api.post<{
      sessionId: string;
      currentTier: DifficultyTier;
    }>('/games/session/start', {
      gameSlug: slug,
      sessionType: 'voluntary'
    });

    if (!sessionRes.success || !sessionRes.data?.sessionId) {
      setLoadError(sessionRes.error?.message || 'Unable to start verified game session.');
      setIsLoading(false);
      return;
    }

    // 2. Fetch sanitized questions (zero solution exposure)
    const qRes = await api.get<{ questions: PublicGameQuestion[] }>(`/games/${slug}/questions`);
    if (!qRes.success || !qRes.data?.questions?.length) {
      setLoadError(qRes.error?.message || 'Unable to load challenge questions for this game.');
      setIsLoading(false);
      return;
    }

    setSessionId(sessionRes.data.sessionId);
    setStartingTier(sessionRes.data.currentTier || 1);
    setQuestions(qRes.data.questions);
    setIsLoading(false);
  }, [slug, meta]);

  useEffect(() => {
    if (initStartedForSlugRef.current === slug) return;
    initStartedForSlugRef.current = slug;
    initGame();
  }, [slug, initGame]);

  if (!meta) {
    return notFound();
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
        <span className="text-xs font-bold text-slate-500">Calibrating {meta.name} Challenge Environment...</span>
      </div>
    );
  }

  if (loadError || !sessionId || questions.length === 0) {
    return (
      <div className="max-w-lg mx-auto my-10 bg-white border border-rose-200 rounded-3xl p-8 text-center shadow-sm space-y-4">
        <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-black text-slate-900">Unable to Start {meta.name}</h2>
        <p className="text-xs text-slate-600">{loadError || 'Challenge session could not be initialized.'}</p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={initGame}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Retry Initialization
          </button>
          <Link
            href={`/student/worlds/${meta.worldSlug}`}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to {meta.worldName}
          </Link>
        </div>
      </div>
    );
  }

  // Handle authoritative server attempt submission (no silent client grading fallback)
  const handleAttemptSubmit = async (submission: IGameSubmissionPayload) => {
    const res = await api.post<{
      isCorrect: boolean;
      explanation: string;
      xpEarned: number;
      adaptiveEvaluation?: any;
    }>(`/games/session/${sessionId}/attempt`, {
      questionId: submission.questionId,
      attemptNumber: submission.attemptNumber,
      submittedValue: submission.submittedValue,
      initialResponseTimeMs: submission.telemetry?.initialResponseTimeMs ?? 1000,
      activeInteractionTimeMs: submission.telemetry?.activeInteractionTimeMs ?? 3000,
      idleDurationMs: submission.telemetry?.idleDurationMs ?? 0,
      hintViewingTimeMs: submission.telemetry?.hintViewingTimeMs ?? 0,
      totalDurationMs: submission.telemetry?.totalDurationMs ?? 4000,
      hintsUsedCount: submission.telemetry?.hintsUsedCount ?? 0
    });

    if (!res.success || !res.data) {
      throw new Error(res.error?.message || 'Attempt grading failed on server.');
    }

    return {
      isCorrect: res.data.isCorrect,
      explanation: res.data.explanation || '',
      xpEarned: res.data.xpEarned || 0,
      newTier: res.data.adaptiveEvaluation?.newTier,
      adaptiveEvaluation: res.data.adaptiveEvaluation
    };
  };

  // Handle buffered behavioral event batching
  const handleEventsFlush = async (events: QueuedBehavioralEvent[]) => {
    if (!sessionId || events.length === 0) return;
    const res = await api.post(`/games/session/${sessionId}/events`, { events });
    if (!res.success) {
      throw new Error(res.error?.message || 'Event telemetry ingestion failed.');
    }
  };

  // Handle authoritative session completion + student profile XP/level sync
  const handleSessionComplete = async (summary: {
    totalQuestions: number;
    totalCorrect: number;
    totalDurationSeconds: number;
    endingTier: DifficultyTier;
  }) => {
    const res = await api.post<{
      completionBonusXP?: number;
      endingTier?: DifficultyTier;
    }>(`/games/session/${sessionId}/complete`, {
      durationSeconds: summary.totalDurationSeconds
    });

    if (!res.success || !res.data) {
      throw new Error(res.error?.message || 'Failed to finalize game session on server.');
    }

    await refreshProfile();

    return {
      completionBonusXP: res.data.completionBonusXP ?? 25,
      endingTier: res.data.endingTier ?? summary.endingTier
    };
  };

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      {/* Back Link */}
      <Link
        href={`/student/worlds/${meta.worldSlug}`}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Return to {meta.worldName}
      </Link>

      {/* Mount Game Engine */}
      <GameEngine
        gameSlug={slug}
        gameName={meta.name}
        worldSlug={meta.worldSlug}
        worldName={meta.worldName}
        questions={questions}
        initialTier={startingTier}
        onAttemptSubmit={handleAttemptSubmit}
        onEventsFlush={handleEventsFlush}
        onSessionComplete={handleSessionComplete}
        renderGame={(gameProps) => {
          switch (slug) {
            case 'pattern-detective':
              return <PatternDetective {...gameProps} />;
            case 'experiment-predictor':
              return <ExperimentPredictor {...gameProps} />;
            case 'robot-maze':
              return <RobotMaze {...gameProps} />;
            case 'body-mapper':
              return <BodyMapper {...gameProps} />;
            case 'map-navigator':
              return <MapNavigator {...gameProps} />;
            case 'tangram-quest':
              return <TangramQuest {...gameProps} />;
            default:
              return <div>Challenge not found.</div>;
          }
        }}
      />
    </div>
  );
}
