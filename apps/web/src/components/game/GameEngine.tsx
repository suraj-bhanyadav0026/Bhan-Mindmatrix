'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  IQuestion,
  WorldSlug,
  DifficultyTier,
  BehavioralEventType,
  IGameEngineTelemetry,
  IGameSubmissionPayload,
  IGameEngineCallbacks,
  IAdaptiveSubmissionSummary
} from '@bhan-mindmatrix/shared';
import {
  Play,
  Pause,
  Lightbulb,
  Flame,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
  Trophy,
  Clock,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

export type PublicGameQuestion = Omit<IQuestion, 'solution' | 'explanation'> & {
  solution?: any;
  explanation?: string;
};

export interface QueuedBehavioralEvent {
  eventType: BehavioralEventType;
  questionId: string;
  clientTimestamp: number;
  metadata?: Record<string, any>;
}

export interface GameEngineProps {
  gameSlug: string;
  gameName: string;
  worldSlug: WorldSlug;
  worldName: string;
  questions: PublicGameQuestion[];
  initialTier?: DifficultyTier;
  onAttemptSubmit?: (submission: IGameSubmissionPayload) => Promise<{
    isCorrect: boolean;
    explanation: string;
    xpEarned: number;
    newTier?: DifficultyTier;
    adaptiveEvaluation?: IAdaptiveSubmissionSummary;
  }>;
  onEventsFlush?: (events: QueuedBehavioralEvent[]) => Promise<void>;
  onSessionComplete?: (summary: {
    totalQuestions: number;
    totalCorrect: number;
    totalDurationSeconds: number;
    endingTier: DifficultyTier;
  }) => Promise<{ completionBonusXP?: number; endingTier?: DifficultyTier } | void>;
  renderGame: (props: {
    question: PublicGameQuestion;
    callbacks: IGameEngineCallbacks;
    isEvaluating: boolean;
    attemptNumber: number;
  }) => React.ReactNode;
}

const getQuestionId = (q: any): string => String(q?.id || q?._id || '');

const pickBestQuestionId = (
  pool: PublicGameQuestion[],
  excludedIds: Set<string>,
  targetTier: DifficultyTier
): string => {
  const remaining = pool.filter(q => !excludedIds.has(getQuestionId(q)));
  if (remaining.length === 0) return '';
  const exact = remaining.find(q => q.difficultyTier === targetTier);
  if (exact) return getQuestionId(exact);
  const closest = [...remaining].sort(
    (a, b) => Math.abs(a.difficultyTier - targetTier) - Math.abs(b.difficultyTier - targetTier)
  )[0];
  return getQuestionId(closest);
};

export const GameEngine: React.FC<GameEngineProps> = ({
  gameSlug,
  gameName,
  worldSlug,
  worldName,
  questions,
  initialTier = 1,
  onAttemptSubmit,
  onEventsFlush,
  onSessionComplete,
  renderGame
}) => {
  const sessionQuestionCap = useMemo(() => Math.min(5, questions.length), [questions.length]);

  // Session & Adaptive Question Navigation
  const [currentTier, setCurrentTier] = useState<DifficultyTier>(initialTier);
  const [completedQuestionIds, setCompletedQuestionIds] = useState<Set<string>>(() => new Set());
  const [currentQuestionId, setCurrentQuestionId] = useState<string>(() =>
    pickBestQuestionId(questions, new Set(), initialTier)
  );
  const [streakCount, setStreakCount] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [completionError, setCompletionError] = useState<string | null>(null);

  // Score & Telemetry counters
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [totalXpEarned, setTotalXpEarned] = useState(0);
  const [attemptNumber, setAttemptNumber] = useState(1);
  const [isEvaluating, setIsEvaluating] = useState(false);

  // Timer & Disaggregated Timings
  const [timerSeconds, setTimerSeconds] = useState(0);
  const presentationTimeRef = useRef<number>(Date.now());
  const firstInteractionTimeRef = useRef<number | null>(null);
  const hintViewingStartRef = useRef<number | null>(null);
  const cumulativeHintMsRef = useRef<number>(0);
  const lastActivityTimeRef = useRef<number>(Date.now());
  const cumulativeIdleMsRef = useRef<number>(0);
  const eventQueueRef = useRef<QueuedBehavioralEvent[]>([]);

  // Hints State
  const [activeHintLevel, setActiveHintLevel] = useState<0 | 1 | 2 | 3>(0);
  const [isHintOpen, setIsHintOpen] = useState(false);

  // Result Feedback Modal
  const [feedbackState, setFeedbackState] = useState<{
    isOpen: boolean;
    isCorrect: boolean;
    explanation: string;
    xpEarned: number;
    adaptiveEval: IAdaptiveSubmissionSummary | null;
  }>({
    isOpen: false,
    isCorrect: false,
    explanation: '',
    xpEarned: 0,
    adaptiveEval: null
  });

  const currentQuestion = useMemo(() => {
    return questions.find(q => getQuestionId(q) === currentQuestionId) || questions[0];
  }, [questions, currentQuestionId]);

  // 1. Session Timer (Authoritative ticking while not paused or completed)
  useEffect(() => {
    if (isPaused || sessionCompleted) return;
    const interval = setInterval(() => {
      setTimerSeconds(s => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isPaused, sessionCompleted]);

  // 2. Idle Detection & Window Blur Tracking
  useEffect(() => {
    const markActivity = () => {
      const now = Date.now();
      const delta = now - lastActivityTimeRef.current;
      if (delta > 10000) {
        cumulativeIdleMsRef.current += delta - 10000;
      }
      lastActivityTimeRef.current = now;
    };

    window.addEventListener('mousemove', markActivity);
    window.addEventListener('keydown', markActivity);
    window.addEventListener('click', markActivity);

    return () => {
      window.removeEventListener('mousemove', markActivity);
      window.removeEventListener('keydown', markActivity);
      window.removeEventListener('click', markActivity);
    };
  }, []);

  // Flush queued behavioral events to backend
  const flushEventQueue = useCallback(async () => {
    if (!onEventsFlush || eventQueueRef.current.length === 0) return;
    const batch = [...eventQueueRef.current];
    eventQueueRef.current = [];
    try {
      await onEventsFlush(batch);
    } catch {
      // Restore unsent events on transient failure
      eventQueueRef.current = [...batch, ...eventQueueRef.current];
    }
  }, [onEventsFlush]);

  const queueEvent = useCallback(
    (eventType: BehavioralEventType, metadata?: Record<string, any>) => {
      eventQueueRef.current.push({
        eventType,
        questionId: getQuestionId(currentQuestion) || 'general',
        clientTimestamp: Date.now(),
        metadata
      });
    },
    [currentQuestion]
  );

  // 3. Reset Timing when advancing question
  const resetQuestionTiming = useCallback(() => {
    presentationTimeRef.current = Date.now();
    firstInteractionTimeRef.current = null;
    hintViewingStartRef.current = null;
    cumulativeHintMsRef.current = 0;
    lastActivityTimeRef.current = Date.now();
    cumulativeIdleMsRef.current = 0;
    setAttemptNumber(1);
    setActiveHintLevel(0);
    setIsHintOpen(false);
  }, []);

  // First Interaction Trigger
  const handleFirstInteraction = useCallback(() => {
    if (!firstInteractionTimeRef.current) {
      firstInteractionTimeRef.current = Date.now();
      queueEvent('first_interaction');
    }
  }, [queueEvent]);

  // Progressive Hint Management (Prompt -> Visual Cue -> Structural Scaffold)
  const handleRequestHint = useCallback(() => {
    handleFirstInteraction();
    const maxHints = currentQuestion?.hints?.length || 3;
    const nextLevel = Math.min(activeHintLevel + 1, maxHints) as 1 | 2 | 3;
    setActiveHintLevel(nextLevel);
    setIsHintOpen(true);
    if (!hintViewingStartRef.current) {
      hintViewingStartRef.current = Date.now();
    }
    queueEvent('hint_requested', { hintLevel: nextLevel });
    queueEvent('hint_viewed', { hintLevel: nextLevel });
  }, [activeHintLevel, currentQuestion, handleFirstInteraction, queueEvent]);

  const handleCloseHint = useCallback(() => {
    if (hintViewingStartRef.current) {
      cumulativeHintMsRef.current += Date.now() - hintViewingStartRef.current;
      hintViewingStartRef.current = null;
    }
    setIsHintOpen(false);
    queueEvent('hint_closed', { hintLevel: activeHintLevel });
  }, [activeHintLevel, queueEvent]);

  const handleTogglePause = useCallback(() => {
    setIsPaused(prev => {
      const next = !prev;
      queueEvent(next ? 'game_paused' : 'game_resumed');
      return next;
    });
  }, [queueEvent]);

  // Telemetry Snapshot Builder
  const getTelemetrySnapshot = (): IGameEngineTelemetry => {
    const now = Date.now();
    const initialResponseTimeMs = firstInteractionTimeRef.current
      ? firstInteractionTimeRef.current - presentationTimeRef.current
      : now - presentationTimeRef.current;

    let currentHintMs = cumulativeHintMsRef.current;
    if (hintViewingStartRef.current) {
      currentHintMs += now - hintViewingStartRef.current;
    }

    const totalDurationMs = now - presentationTimeRef.current;
    const activeInteractionTimeMs = Math.max(totalDurationMs - cumulativeIdleMsRef.current - currentHintMs, 0);

    return {
      initialResponseTimeMs,
      activeInteractionTimeMs,
      idleDurationMs: cumulativeIdleMsRef.current,
      hintViewingTimeMs: currentHintMs,
      totalDurationMs,
      attemptsCount: attemptNumber,
      hintsUsedCount: activeHintLevel
    };
  };

  // Submit Answer Action (authoritative backend grading only)
  const handleSubmitAnswer = async (submission: IGameSubmissionPayload) => {
    setSubmissionError(null);
    setIsEvaluating(true);

    const telemetry = getTelemetrySnapshot();
    const qId = submission.questionId || getQuestionId(currentQuestion);
    const enrichedSubmission: IGameSubmissionPayload = {
      ...submission,
      questionId: qId,
      telemetry,
      difficultyTier: currentTier,
      attemptNumber
    };

    queueEvent('answer_submitted', { attemptNumber });
    await flushEventQueue();

    try {
      if (!onAttemptSubmit) {
        throw new Error('Attempt submission handler is not configured.');
      }

      const result = await onAttemptSubmit(enrichedSubmission);
      setIsEvaluating(false);

      // Update adaptive tier HUD on BOTH escalations and de-escalations
      if (result.newTier) {
        setCurrentTier(result.newTier);
      }

      if (result.isCorrect) {
        setTotalCorrect(c => c + 1);
        setTotalXpEarned(xp => xp + result.xpEarned);
        setStreakCount(s => s + 1);
      } else {
        setStreakCount(0);
        setAttemptNumber(a => a + 1);
      }

      setFeedbackState({
        isOpen: true,
        isCorrect: result.isCorrect,
        explanation: result.explanation,
        xpEarned: result.xpEarned,
        adaptiveEval: result.adaptiveEvaluation || null
      });

      return result;
    } catch (err: any) {
      setIsEvaluating(false);
      setSubmissionError(err?.message || 'Unable to submit your attempt. Please try again.');
    }
  };

  // Retry current problem without skipping question or resetting attemptNumber
  const handleRetryCurrent = () => {
    setFeedbackState(prev => ({ ...prev, isOpen: false }));
  };

  // Finalize session cleanly on server before displaying completion view
  const finalizeSession = async (finalQuestionCount: number) => {
    setCompletionError(null);
    setIsCompleting(true);
    try {
      await flushEventQueue();
      if (onSessionComplete) {
        const compRes = await onSessionComplete({
          totalQuestions: finalQuestionCount,
          totalCorrect,
          totalDurationSeconds: timerSeconds,
          endingTier: currentTier
        });
        if (compRes && typeof compRes.completionBonusXP === 'number') {
          setTotalXpEarned(xp => xp + compRes.completionBonusXP!);
        }
        if (compRes && compRes.endingTier) {
          setCurrentTier(compRes.endingTier);
        }
      }
      setSessionCompleted(true);
    } catch (err: any) {
      setCompletionError(err?.message || 'Failed to save session completion. Please retry.');
    } finally {
      setIsCompleting(false);
    }
  };

  // Advance to next tier-matched unanswered question or complete session
  const handleProceedNext = async () => {
    setFeedbackState(prev => ({ ...prev, isOpen: false }));

    const nextVisited = new Set(completedQuestionIds);
    nextVisited.add(getQuestionId(currentQuestion));

    const nextQId =
      nextVisited.size < sessionQuestionCap
        ? pickBestQuestionId(questions, nextVisited, currentTier)
        : '';

    if (nextQId) {
      setCompletedQuestionIds(nextVisited);
      setCurrentQuestionId(nextQId);
      resetQuestionTiming();
    } else {
      setCompletedQuestionIds(nextVisited);
      await finalizeSession(nextVisited.size);
    }
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  };

  const callbacks: IGameEngineCallbacks = {
    onFirstInteraction: handleFirstInteraction,
    onSubmitAnswer: handleSubmitAnswer,
    onHintRequested: handleRequestHint,
    onHintClosed: handleCloseHint,
    onRecordEvent: (ev, meta) => {
      queueEvent(ev, meta);
    }
  };

  // Session Completion View (shown strictly after backend confirmation)
  if (sessionCompleted) {
    const totalAttempted = Math.max(completedQuestionIds.size, 1);
    const accuracyPct = Math.round((totalCorrect / totalAttempted) * 100);

    return (
      <div className="max-w-xl mx-auto my-8 bg-white border border-slate-200 rounded-3xl p-8 shadow-xl text-center">
        <div className="w-16 h-16 bg-gradient-to-tr from-emerald-400 to-teal-500 rounded-3xl flex items-center justify-center mx-auto mb-4 text-white shadow-lg shadow-emerald-500/20">
          <Trophy className="w-8 h-8" />
        </div>
        <span className="text-xs font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
          Mission Completed
        </span>
        <h2 className="text-2xl font-black text-slate-900 mt-2 mb-1">
          {gameName} Session Complete!
        </h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto mb-6">
          Telemetry data captured and added to your verified formative learning profile (Ending Tier: {currentTier}).
        </p>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Accuracy</span>
            <div className="text-lg font-black text-slate-900">{accuracyPct}%</div>
            <span className="text-[10px] text-slate-500">{totalCorrect}/{totalAttempted} Solved</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase">XP Awarded</span>
            <div className="text-lg font-black text-indigo-600">+{totalXpEarned} XP</div>
            <span className="text-[10px] text-slate-500">Verified Bonus</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Total Time</span>
            <div className="text-lg font-black text-slate-900">{formatTimer(timerSeconds)}</div>
            <span className="text-[10px] text-slate-500">Active Solving</span>
          </div>
        </div>

        <Link
          href={`/student/worlds/${worldSlug}`}
          className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-2xl shadow-md transition-all"
        >
          <span>Return to {worldName}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const currentStepNumber = Math.min(completedQuestionIds.size + 1, sessionQuestionCap);

  return (
    <div className="space-y-4">
      {/* ═══ 1. GAME ENGINE TOP HUD ═══ */}
      <header className="bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl px-5 py-3 shadow-sm flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-black uppercase tracking-wider text-cyan-800 bg-cyan-100/70 px-2.5 py-1 rounded-lg">
            {worldName}
          </span>
          <h2 className="text-sm font-black text-slate-900 hidden sm:inline-block">
            {gameName}
          </h2>
          <span className="text-[10px] font-bold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded-md">
            Tier {currentTier}
          </span>
        </div>

        {/* Center: Live Timer & Streak */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-xl">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span className="font-mono">{formatTimer(timerSeconds)}</span>
          </div>

          <div className="flex items-center gap-1 text-xs font-bold text-orange-700 bg-orange-100/80 px-2.5 py-1 rounded-xl">
            <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
            <span>Streak {streakCount}</span>
          </div>
        </div>

        {/* Right: Hint & Pause */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleRequestHint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-sm transition-all"
            aria-label="Request hint"
          >
            <Lightbulb className="w-3.5 h-3.5 fill-slate-950" />
            <span>Hint ({activeHintLevel}/{currentQuestion?.hints?.length || 3})</span>
          </button>

          <button
            onClick={handleTogglePause}
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
            aria-label={isPaused ? 'Resume game' : 'Pause game'}
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Error Alerts (Visible Non-Silent Handling) */}
      {submissionError && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs text-rose-900">
          <div className="flex items-center gap-2 font-bold">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{submissionError}</span>
          </div>
          <button
            onClick={() => setSubmissionError(null)}
            className="text-rose-700 font-bold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {completionError && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs text-rose-900">
          <div className="flex items-center gap-2 font-bold">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{completionError}</span>
          </div>
          <button
            onClick={() => finalizeSession(completedQuestionIds.size)}
            disabled={isCompleting}
            className="px-3 py-1.5 bg-rose-600 text-white rounded-xl font-bold hover:bg-rose-700 disabled:opacity-50"
          >
            {isCompleting ? 'Retrying...' : 'Retry Save'}
          </button>
        </div>
      )}

      {/* ═══ 2. PAUSE OVERLAY ═══ */}
      {isPaused && (
        <div className="p-8 bg-slate-900/80 backdrop-blur-md rounded-3xl text-center text-white space-y-4">
          <Pause className="w-12 h-12 mx-auto text-amber-400" />
          <h3 className="text-xl font-black">Mission Paused</h3>
          <p className="text-xs text-slate-300 max-w-sm mx-auto">
            Take a breather! Your problem-solving telemetry and timer are held in place.
          </p>
          <button
            onClick={handleTogglePause}
            className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all"
          >
            Resume Challenge
          </button>
        </div>
      )}

      {/* ═══ 3. PROGRESSIVE HINT DRAWER (Prompt -> Visual Cue -> Structural Scaffold) ═══ */}
      {isHintOpen && activeHintLevel > 0 && currentQuestion && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 shadow-sm animate-fade-in">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-600 fill-amber-500" />
              <span className="text-xs font-black uppercase tracking-wider text-amber-900">
                Hint Level {activeHintLevel} of {currentQuestion.hints?.length || 3} —{' '}
                {activeHintLevel === 1 ? 'Conceptual Prompt' : activeHintLevel === 2 ? 'Visual Cue' : 'Structural Scaffold'}
              </span>
            </div>
            <button
              onClick={handleCloseHint}
              className="text-xs font-bold text-amber-800 hover:text-amber-950 px-2 py-0.5 rounded-lg hover:bg-amber-200/60"
            >
              Hide Clue ✕
            </button>
          </div>
          <p className="text-xs text-amber-950 font-medium leading-relaxed">
            {currentQuestion.hints[activeHintLevel - 1]?.hintText}
          </p>
          {currentQuestion.hints[activeHintLevel - 1]?.visualCueUrl && (
            <div className="mt-2">
              <img
                src={currentQuestion.hints[activeHintLevel - 1]?.visualCueUrl}
                alt={`Visual clue level ${activeHintLevel}`}
                className="max-h-36 rounded-xl border border-amber-200"
              />
            </div>
          )}
        </div>
      )}

      {/* ═══ 4. ACTIVE GAME INTERACTION WORKSPACE ═══ */}
      {!isPaused && currentQuestion && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm min-h-[420px] flex flex-col justify-between">
          <div className="mb-4">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-1">
              <span>Challenge {currentStepNumber} of {sessionQuestionCap}</span>
              <span>Cognitive Dimension: {currentQuestion.cognitiveSkill}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-cyan-500 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${Math.round((currentStepNumber / Math.max(sessionQuestionCap, 1)) * 100)}%` }}
              />
            </div>
          </div>

          {/* Keyed per-question wrapper guarantees clean state reset across questions */}
          <div key={getQuestionId(currentQuestion)} className="my-auto py-2">
            {renderGame({
              question: currentQuestion,
              callbacks,
              isEvaluating: isEvaluating || isCompleting,
              attemptNumber
            })}
          </div>
        </div>
      )}

      {/* ═══ 5. EVALUATION & ADAPTIVE FEEDBACK MODAL ═══ */}
      {feedbackState.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100 text-center space-y-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto text-white shadow-md ${
              feedbackState.isCorrect ? 'bg-emerald-500' : 'bg-amber-500'
            }`}>
              {feedbackState.isCorrect ? <CheckCircle2 className="w-8 h-8" /> : <RotateCcw className="w-8 h-8" />}
            </div>

            <h3 className="text-xl font-black text-slate-900">
              {feedbackState.isCorrect ? 'Splendid Deductive Work!' : 'Good Effort! Try Another Angle'}
            </h3>

            {feedbackState.isCorrect && feedbackState.xpEarned > 0 && (
              <span className="inline-block text-xs font-black text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full">
                +{feedbackState.xpEarned} XP Credited
              </span>
            )}

            {/* Adaptive Engine Guidance Badges */}
            {feedbackState.adaptiveEval && feedbackState.adaptiveEval.newTier > feedbackState.adaptiveEval.priorTier && (
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
                <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Tier Advanced: {feedbackState.adaptiveEval.priorTier} → {feedbackState.adaptiveEval.newTier}</span>
              </div>
            )}

            {feedbackState.adaptiveEval && feedbackState.adaptiveEval.newTier < feedbackState.adaptiveEval.priorTier && (
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-amber-900 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl">
                <TrendingDown className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Tier Adjusted: {feedbackState.adaptiveEval.priorTier} → {feedbackState.adaptiveEval.newTier} (Core Reinforcement)</span>
              </div>
            )}

            {feedbackState.adaptiveEval?.fluencyPracticeRecommended && (
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-indigo-800 bg-indigo-50 border border-indigo-200 px-3 py-2 rounded-xl text-left">
                <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>Fluency Focus: High accuracy achieved—practicing steady pace at Tier {feedbackState.adaptiveEval.newTier}.</span>
              </div>
            )}

            {feedbackState.adaptiveEval?.scaffoldRecommended && (
              <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-cyan-900 bg-cyan-50 border border-cyan-200 px-3 py-2 rounded-xl text-left">
                <Lightbulb className="w-4 h-4 text-cyan-600 shrink-0" />
                <span>Learning Scaffold Active: Step through Hint Levels 1 → 2 → 3 whenever helpful.</span>
              </div>
            )}

            {feedbackState.explanation && (
              <p className="text-xs text-slate-600 leading-relaxed text-left bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                {feedbackState.explanation}
              </p>
            )}

            <div className="space-y-2">
              {feedbackState.isCorrect ? (
                <button
                  onClick={handleProceedNext}
                  disabled={isCompleting}
                  className="w-full py-3 rounded-2xl font-bold text-xs text-white shadow-md transition-all bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
                >
                  {completedQuestionIds.size + 1 >= sessionQuestionCap ? 'Complete Mission' : 'Advance to Next Challenge'}
                </button>
              ) : (
                <>
                  <button
                    onClick={handleRetryCurrent}
                    className="w-full py-3 rounded-2xl font-bold text-xs text-white shadow-md transition-all bg-blue-600 hover:bg-blue-700"
                  >
                    Retry Problem (Attempt {attemptNumber})
                  </button>
                  <button
                    onClick={handleProceedNext}
                    disabled={isCompleting}
                    className="w-full py-2.5 rounded-2xl font-bold text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all disabled:opacity-50"
                  >
                    {completedQuestionIds.size + 1 >= sessionQuestionCap ? 'Finish Session' : 'Move to Next Challenge'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
