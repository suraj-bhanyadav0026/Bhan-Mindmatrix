import crypto from 'crypto';
import mongoose from 'mongoose';
import { 
  Attempt, 
  GameSession, 
  StudentProfile, 
  ConsentRecord,
  Class 
} from '../models';
import { AppError } from '../middleware/errorHandler';

/**
 * BHAN MINDMATRIX ANALYTICS ENGINE SERVICE
 * Implements decoupled, mathematically rigorous, formative analytics in strict compliance with
 * the DPDP Act 2023, US COPPA, and educational developmental psychology standards.
 * 
 * CORE CONTRACTS:
 * 1. Zero IQ or clinical aptitude claims (no ADHD, autism, or dyslexia labeling).
 * 2. Decoupled categories (Performance, Engagement, Interest, Improvement, Formative Cognition).
 * 3. Response speed is NEVER used as an intelligence or cognitive ability score.
 * 4. Telemetry is preserved; IQR is used to flag outliers, never to silently discard records.
 * 5. Descriptive sample-size gating (distinct questions Mq >= 5 required for dimension scores).
 */

export interface TimingSummary {
  totalObservations: number;
  validObservations: number;
  flaggedOutliersCount: number;
  excludedObservationsCount: number;
  exclusionReasons: Array<{ attemptId: string; reason: string }>;
  medianActiveTimeMs: number | null;
  medianTotalDurationMs: number | null;
  iqrMs: number | null;
}

export interface PerformanceMetrics {
  distinctQuestions: number;
  totalAttempts: number;
  firstAttemptAccuracy: number | null;
  finalMasteryAccuracy: number | null;
  independentSuccessRate: number | null;
  hintAssistedSuccessRate: number | null;
  averageAttemptsPerChallenge: number | null;
  bySubject: Record<string, {
    distinctQuestions: number;
    totalAttempts: number;
    firstAttemptAccuracy: number;
    finalMasteryAccuracy: number;
  }>;
}

export interface EngagementMetrics {
  totalSessions: number;
  voluntarySessions: number;
  assignedSessions: number;
  voluntaryRatioPct: number | null;
  voluntaryReplaysCount: number;
  completionRatePct: number | null;
  participationRegularityPct: number;
}

export interface InterestDiscovery {
  explorationBreadthPct: number;
  worldAffinities: Array<{
    worldSlug: string;
    voluntarySessions: number;
    voluntaryReplays: number;
    averageEnjoymentRating: number | null;
    normalizedEnjoyment: number | null;
    ratingSkipped: boolean;
    interestIndex: number | null;
    status: string;
  }>;
  exploratoryDisclaimer: string;
}

export interface LongitudinalImprovement {
  tierDeltas: Record<number, {
    baselineAccuracy: number;
    recentAccuracy: number;
    accuracyDeltaPercentagePoints: number;
    distinctQuestionsObserved: number;
    status: string;
  }>;
  fluencyTrend: {
    baselineLatencyMs: number | null;
    recentLatencyMs: number | null;
    latencyChangePct: number | null;
    accuracyDeltaPct: number | null;
    fluencyClassification: 'Fluency Improvement' | 'Impulsive Guessing Pattern' | 'Steady Performance' | 'Insufficient Data';
  };
}

export interface FormativeCognitiveProfile {
  reportingCategory: 'Preliminary Observation' | 'Developing Pattern' | 'Consistent Observation';
  distinctQuestionsTotal: number;
  totalAttemptsTotal: number;
  dimensions: Record<string, {
    score: number | null;
    distinctQuestions: number;
    accuracyComponent: number | null;
    independenceComponent: number | null;
    status: string;
    gameEvidence: string[];
  }>;
  timingSeparation: TimingSummary;
  nonDiagnosticDisclaimer: string;
}

export class AnalyticsService {
  public static NON_DIAGNOSTIC_DISCLOSURE = 
    "BHAN MINDMATRIX is an interactive educational learning system. All analytics, cognitive skill indicators, " +
    "and observation patterns are purely formative educational insights. They do not constitute, and must never be interpreted " +
    "as, medical, psychological, psychiatric, or diagnostic assessments. No evaluation of ADHD, dyslexia, dyscalculia, " +
    "autism spectrum conditions, or general intelligence (IQ) is conducted.";

  public static EXPLORATORY_INTEREST_DISCLAIMER =
    "The Multivariate Interest Index is an exploratory engineering heuristic designed to highlight student self-directed " +
    "learning preferences. It is not a standardized or scientifically validated psychometric interest instrument.";

  // --------------------------------------------------------------------------
  // 1. STATISTICAL UTILITIES & TIMING (IQR PRESERVATIVE FILTERING)
  // --------------------------------------------------------------------------

  public static calculateMedian(values: number[]): number | null {
    if (!values || values.length === 0) return null;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  }

  public static calculateTimingSummary(attempts: any[]): TimingSummary {
    const totalObservations = attempts.length;
    if (totalObservations === 0) {
      return {
        totalObservations: 0,
        validObservations: 0,
        flaggedOutliersCount: 0,
        excludedObservationsCount: 0,
        exclusionReasons: [],
        medianActiveTimeMs: null,
        medianTotalDurationMs: null,
        iqrMs: null
      };
    }

    const validAttempts: any[] = [];
    const excludedAttempts: Array<{ attemptId: string; reason: string }> = [];

    // Filter out physically corrupt/negative latencies (e.g. clock desync)
    for (const a of attempts) {
      const activeMs = a.activeInteractionTimeMs;
      const totalMs = a.totalDurationMs;
      const attemptId = String(a._id || a.questionId || 'unknown');

      if (typeof activeMs !== 'number' || activeMs <= 0) {
        excludedAttempts.push({ attemptId, reason: 'Non-positive or missing active interaction time' });
      } else if (typeof totalMs !== 'number' || totalMs <= 0) {
        excludedAttempts.push({ attemptId, reason: 'Non-positive or missing total duration' });
      } else {
        validAttempts.push(a);
      }
    }

    if (validAttempts.length === 0) {
      return {
        totalObservations,
        validObservations: 0,
        flaggedOutliersCount: 0,
        excludedObservationsCount: excludedAttempts.length,
        exclusionReasons: excludedAttempts,
        medianActiveTimeMs: null,
        medianTotalDurationMs: null,
        iqrMs: null
      };
    }

    // Sort active times for IQR computation
    const activeTimes = validAttempts.map(a => a.activeInteractionTimeMs).sort((a, b) => a - b);
    const totalTimes = validAttempts.map(a => a.totalDurationMs).sort((a, b) => a - b);

    const q1Idx = Math.floor(activeTimes.length * 0.25);
    const q3Idx = Math.floor(activeTimes.length * 0.75);
    const q1 = activeTimes[q1Idx];
    const q3 = activeTimes[q3Idx];
    const iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;

    let flaggedCount = 0;
    for (const t of activeTimes) {
      if (t < lowerBound || t > upperBound) {
        flaggedCount++;
      }
    }

    return {
      totalObservations,
      validObservations: validAttempts.length,
      flaggedOutliersCount: flaggedCount,
      excludedObservationsCount: excludedAttempts.length,
      exclusionReasons: excludedAttempts,
      medianActiveTimeMs: this.calculateMedian(activeTimes),
      medianTotalDurationMs: this.calculateMedian(totalTimes),
      iqrMs: iqr
    };
  }

  // --------------------------------------------------------------------------
  // 2. CATEGORY A: PERFORMANCE METRICS
  // --------------------------------------------------------------------------

  public static calculatePerformanceMetrics(attempts: any[]): PerformanceMetrics {
    if (!attempts || attempts.length === 0) {
      return {
        distinctQuestions: 0,
        totalAttempts: 0,
        firstAttemptAccuracy: null,
        finalMasteryAccuracy: null,
        independentSuccessRate: null,
        hintAssistedSuccessRate: null,
        averageAttemptsPerChallenge: null,
        bySubject: {}
      };
    }

    // Group attempts by questionId to isolate distinct challenges
    const questionMap = new Map<string, any[]>();
    for (const a of attempts) {
      const qId = a.questionId;
      if (!questionMap.has(qId)) {
        questionMap.set(qId, []);
      }
      questionMap.get(qId)!.push(a);
    }

    const distinctQuestions = questionMap.size;
    let firstAttemptCorrectCount = 0;
    let finalMasteryCorrectCount = 0;
    let independentSuccessCount = 0;
    let hintAssistedSuccessCount = 0;
    let questionsWithHintsCount = 0;

    const subjectMap: Record<string, { distinctQuestions: Set<string>; totalAttempts: number; firstCorrect: number; finalCorrect: number }> = {};

    questionMap.forEach((qAttempts, qId) => {
      // Sort attempts chronologically by attemptNumber or timestamp
      qAttempts.sort((a, b) => a.attemptNumber - b.attemptNumber);
      const first = qAttempts[0];
      const isFirstCorrect = Boolean(first.isCorrect);
      const isFinalCorrect = qAttempts.some(a => a.isCorrect);
      const maxHintsUsed = Math.max(...qAttempts.map(a => a.hintsUsedCount || 0));

      if (isFirstCorrect) firstAttemptCorrectCount++;
      if (isFinalCorrect) {
        finalMasteryCorrectCount++;
        if (maxHintsUsed === 0) {
          independentSuccessCount++;
        } else {
          hintAssistedSuccessCount++;
        }
      }
      if (maxHintsUsed > 0) {
        questionsWithHintsCount++;
      }

      // Track by subjectWorld
      const world = first.subjectWorld || 'general';
      if (!subjectMap[world]) {
        subjectMap[world] = {
          distinctQuestions: new Set(),
          totalAttempts: 0,
          firstCorrect: 0,
          finalCorrect: 0
        };
      }
      subjectMap[world].distinctQuestions.add(qId);
      subjectMap[world].totalAttempts += qAttempts.length;
      if (isFirstCorrect) subjectMap[world].firstCorrect++;
      if (isFinalCorrect) subjectMap[world].finalCorrect++;
    });

    const firstAttemptAccuracy = distinctQuestions > 0 
      ? Number(((firstAttemptCorrectCount / distinctQuestions) * 100).toFixed(1)) 
      : null;

    const finalMasteryAccuracy = distinctQuestions > 0 
      ? Number(((finalMasteryCorrectCount / distinctQuestions) * 100).toFixed(1)) 
      : null;

    const independentSuccessRate = distinctQuestions > 0 
      ? Number(((independentSuccessCount / distinctQuestions) * 100).toFixed(1)) 
      : null;

    const hintAssistedSuccessRate = questionsWithHintsCount > 0 
      ? Number(((hintAssistedSuccessCount / questionsWithHintsCount) * 100).toFixed(1)) 
      : (distinctQuestions > 0 ? 0 : null);

    const averageAttemptsPerChallenge = distinctQuestions > 0 
      ? Number((attempts.length / distinctQuestions).toFixed(2)) 
      : null;

    const bySubject: Record<string, any> = {};
    for (const [w, stats] of Object.entries(subjectMap)) {
      const qCount = stats.distinctQuestions.size;
      bySubject[w] = {
        distinctQuestions: qCount,
        totalAttempts: stats.totalAttempts,
        firstAttemptAccuracy: qCount > 0 ? Number(((stats.firstCorrect / qCount) * 100).toFixed(1)) : 0,
        finalMasteryAccuracy: qCount > 0 ? Number(((stats.finalCorrect / qCount) * 100).toFixed(1)) : 0
      };
    }

    return {
      distinctQuestions,
      totalAttempts: attempts.length,
      firstAttemptAccuracy,
      finalMasteryAccuracy,
      independentSuccessRate,
      hintAssistedSuccessRate,
      averageAttemptsPerChallenge,
      bySubject
    };
  }

  // --------------------------------------------------------------------------
  // 3. CATEGORY B: ENGAGEMENT METRICS
  // --------------------------------------------------------------------------

  public static calculateEngagementMetrics(sessions: any[]): EngagementMetrics {
    const totalSessions = sessions ? sessions.length : 0;
    if (totalSessions === 0) {
      return {
        totalSessions: 0,
        voluntarySessions: 0,
        assignedSessions: 0,
        voluntaryRatioPct: null,
        voluntaryReplaysCount: 0,
        completionRatePct: null,
        participationRegularityPct: 0
      };
    }

    let voluntarySessions = 0;
    let assignedSessions = 0;
    let completedSessions = 0;
    const gameVoluntaryCompletions: Record<string, number> = {};
    const activeDates = new Set<string>();

    for (const s of sessions) {
      const isVoluntary = s.sessionType === 'voluntary';
      if (isVoluntary) voluntarySessions++;
      else assignedSessions++;

      if (s.status === 'completed') {
        completedSessions++;
        if (isVoluntary && s.gameSlug) {
          gameVoluntaryCompletions[s.gameSlug] = (gameVoluntaryCompletions[s.gameSlug] || 0) + 1;
        }
      }

      if (s.startedAt) {
        const d = new Date(s.startedAt).toISOString().split('T')[0];
        activeDates.add(d);
      }
    }

    let voluntaryReplaysCount = 0;
    for (const count of Object.values(gameVoluntaryCompletions)) {
      if (count > 1) {
        voluntaryReplaysCount += (count - 1);
      }
    }

    const voluntaryRatioPct = Number(((voluntarySessions / totalSessions) * 100).toFixed(1));
    const completionRatePct = Number(((completedSessions / totalSessions) * 100).toFixed(1));
    const participationRegularityPct = Number(((Math.min(activeDates.size, 28) / 28) * 100).toFixed(1));

    return {
      totalSessions,
      voluntarySessions,
      assignedSessions,
      voluntaryRatioPct,
      voluntaryReplaysCount,
      completionRatePct,
      participationRegularityPct
    };
  }

  // --------------------------------------------------------------------------
  // 4. CATEGORY C: INTEREST DISCOVERY METRICS
  // --------------------------------------------------------------------------

  public static calculateInterestDiscovery(sessions: any[]): InterestDiscovery {
    const WORLDS = ['math', 'science', 'code', 'bio', 'discovery', 'creative'];
    const worldData: Record<string, { voluntaryCount: number; replaysCount: number; ratings: number[] }> = {};
    const gamePlayCounts: Record<string, { world: string; count: number }> = {};
    const completedWorlds = new Set<string>();

    for (const w of WORLDS) {
      worldData[w] = { voluntaryCount: 0, replaysCount: 0, ratings: [] };
    }

    for (const s of sessions || []) {
      const w = s.subjectWorld || this.resolveWorldFromGame(s.gameSlug);
      if (!worldData[w]) worldData[w] = { voluntaryCount: 0, replaysCount: 0, ratings: [] };

      if (s.status === 'completed') {
        completedWorlds.add(w);
      }

      if (s.sessionType === 'voluntary') {
        worldData[w].voluntaryCount++;
        if (s.gameSlug) {
          if (!gamePlayCounts[s.gameSlug]) {
            gamePlayCounts[s.gameSlug] = { world: w, count: 0 };
          }
          gamePlayCounts[s.gameSlug].count++;
        }

        if (typeof s.enjoymentRating === 'number' && s.enjoymentRating >= 1 && s.enjoymentRating <= 5) {
          worldData[w].ratings.push(s.enjoymentRating);
        }
      }
    }

    // Compute replays per world
    for (const item of Object.values(gamePlayCounts)) {
      if (item.count > 1) {
        worldData[item.world].replaysCount += (item.count - 1);
      }
    }

    const totalVoluntary = Object.values(worldData).reduce((sum, d) => sum + d.voluntaryCount, 0);
    const totalReplays = Object.values(worldData).reduce((sum, d) => sum + d.replaysCount, 0);

    const worldAffinities = WORLDS.map(worldSlug => {
      const d = worldData[worldSlug];
      const hasRatings = d.ratings.length > 0;
      const avgRating = hasRatings ? d.ratings.reduce((a, b) => a + b, 0) / d.ratings.length : null;
      // Normalization formula: (rating - 1) / 4 -> [0.0, 1.0]
      const normalizedEnjoyment = avgRating !== null ? Number(((avgRating - 1) / 4).toFixed(3)) : null;

      // Safe zero calculation: if total voluntary and replays are 0
      if (totalVoluntary === 0 && totalReplays === 0) {
        return {
          worldSlug,
          voluntarySessions: d.voluntaryCount,
          voluntaryReplays: d.replaysCount,
          averageEnjoymentRating: avgRating !== null ? Number(avgRating.toFixed(1)) : null,
          normalizedEnjoyment,
          ratingSkipped: !hasRatings,
          interestIndex: null,
          status: 'No voluntary activity recorded'
        };
      }

      const volTerm = totalVoluntary > 0 ? (d.voluntaryCount / totalVoluntary) : 0;
      const replayTerm = totalReplays > 0 ? (d.replaysCount / totalReplays) : 0;

      let interestIndex: number;
      if (hasRatings && normalizedEnjoyment !== null) {
        // Full formula: w1 = 0.45, w2 = 0.35, w3 = 0.20
        interestIndex = 0.45 * volTerm + 0.35 * replayTerm + 0.20 * normalizedEnjoyment;
      } else {
        // Missing ratings weight redistribution: w1' = 0.5625, w2' = 0.4375
        interestIndex = 0.5625 * volTerm + 0.4375 * replayTerm;
      }

      return {
        worldSlug,
        voluntarySessions: d.voluntaryCount,
        voluntaryReplays: d.replaysCount,
        averageEnjoymentRating: avgRating !== null ? Number(avgRating.toFixed(1)) : null,
        normalizedEnjoyment,
        ratingSkipped: !hasRatings,
        interestIndex: Number(interestIndex.toFixed(3)),
        status: d.voluntaryCount >= 5 ? 'Established Interest Pattern' : 'Preliminary Exploration'
      };
    });

    const explorationBreadthPct = Number(((completedWorlds.size / 6) * 100).toFixed(1));

    return {
      explorationBreadthPct,
      worldAffinities,
      exploratoryDisclaimer: this.EXPLORATORY_INTEREST_DISCLAIMER
    };
  }

  // --------------------------------------------------------------------------
  // 5. CATEGORY D: LONGITUDINAL IMPROVEMENT & FLUENCY
  // --------------------------------------------------------------------------

  public static calculateLongitudinalImprovement(attempts: any[]): LongitudinalImprovement {
    const tierAttempts: Record<number, any[]> = { 1: [], 2: [], 3: [], 4: [], 5: [] };

    for (const a of attempts || []) {
      const tier = a.difficultyTier || 1;
      if (tierAttempts[tier]) {
        tierAttempts[tier].push(a);
      }
    }

    const tierDeltas: Record<number, any> = {};

    for (let t = 1; t <= 5; t++) {
      const list = tierAttempts[t];
      // Distinct questions in this tier
      const distinctQMap = new Map<string, any[]>();
      for (const a of list) {
        if (!distinctQMap.has(a.questionId)) distinctQMap.set(a.questionId, []);
        distinctQMap.get(a.questionId)!.push(a);
      }

      const distinctCount = distinctQMap.size;
      if (distinctCount < 4) {
        tierDeltas[t] = {
          baselineAccuracy: 0,
          recentAccuracy: 0,
          accuracyDeltaPercentagePoints: 0,
          distinctQuestionsObserved: distinctCount,
          status: `Accumulating longitudinal data (${distinctCount}/4 distinct challenges)`
        };
        continue;
      }

      const distinctQs = Array.from(distinctQMap.values());
      const splitIdx = Math.floor(distinctQs.length / 2);
      const baselineQs = distinctQs.slice(0, splitIdx);
      const recentQs = distinctQs.slice(splitIdx);

      const baseCorrect = baselineQs.filter(qs => qs.some(a => a.isCorrect)).length;
      const recentCorrect = recentQs.filter(qs => qs.some(a => a.isCorrect)).length;

      const baseAcc = Number(((baseCorrect / baselineQs.length) * 100).toFixed(1));
      const recentAcc = Number(((recentCorrect / recentQs.length) * 100).toFixed(1));
      const delta = Number((recentAcc - baseAcc).toFixed(1));

      tierDeltas[t] = {
        baselineAccuracy: baseAcc,
        recentAccuracy: recentAcc,
        accuracyDeltaPercentagePoints: delta,
        distinctQuestionsObserved: distinctCount,
        status: delta > 5 ? 'Demonstrated Improvement' : (delta < -5 ? 'Needs Additional Practice' : 'Consistent Performance')
      };
    }

    // Fluency Trend Calculation (Guarded by Accuracy)
    if (!attempts || attempts.length < 6) {
      return {
        tierDeltas,
        fluencyTrend: {
          baselineLatencyMs: null,
          recentLatencyMs: null,
          latencyChangePct: null,
          accuracyDeltaPct: null,
          fluencyClassification: 'Insufficient Data'
        }
      };
    }

    const sortedAttempts = [...attempts].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    const half = Math.floor(sortedAttempts.length / 2);
    const baseAttempts = sortedAttempts.slice(0, half);
    const recentAttempts = sortedAttempts.slice(half);

    const baseLatency = this.calculateMedian(baseAttempts.map(a => a.activeInteractionTimeMs));
    const recentLatency = this.calculateMedian(recentAttempts.map(a => a.activeInteractionTimeMs));

    const baseAcc = (baseAttempts.filter(a => a.isCorrect).length / baseAttempts.length) * 100;
    const recentAcc = (recentAttempts.filter(a => a.isCorrect).length / recentAttempts.length) * 100;
    const accuracyDeltaPct = Number((recentAcc - baseAcc).toFixed(1));

    let latencyChangePct: number | null = null;
    let fluencyClassification: 'Fluency Improvement' | 'Impulsive Guessing Pattern' | 'Steady Performance' | 'Insufficient Data' = 'Steady Performance';

    if (baseLatency && recentLatency && baseLatency > 0) {
      latencyChangePct = Number((((baseLatency - recentLatency) / baseLatency) * 100).toFixed(1));

      // Accuracy guard: latency reduction is ONLY fluency if accuracy delta >= -5.0%
      if (latencyChangePct > 10) {
        if (accuracyDeltaPct >= -5.0) {
          fluencyClassification = 'Fluency Improvement';
        } else {
          fluencyClassification = 'Impulsive Guessing Pattern'; // Quick careless clicking
        }
      } else if (latencyChangePct < -10) {
        fluencyClassification = 'Steady Performance'; // More deliberate, thorough inspection
      }
    }

    return {
      tierDeltas,
      fluencyTrend: {
        baselineLatencyMs: baseLatency,
        recentLatencyMs: recentLatency,
        latencyChangePct,
        accuracyDeltaPct,
        fluencyClassification
      }
    };
  }

  // --------------------------------------------------------------------------
  // 6. CATEGORY E: FORMATIVE COGNITIVE SKILL PROFILE
  // --------------------------------------------------------------------------

  public static calculateFormativeCognitiveProfile(attempts: any[]): FormativeCognitiveProfile {
    const DIMENSION_MAP: Record<string, { games: string[]; name: string }> = {
      'Pattern Recognition': { games: ['pattern-detective', 'pattern-artist'], name: 'Pattern Recognition' },
      'Hypothesis Testing': { games: ['experiment-predictor'], name: 'Hypothesis Testing' },
      'Algorithmic Thinking': { games: ['robot-maze', 'sequence-master'], name: 'Algorithmic Thinking' },
      'Spatial Reasoning': { games: ['tangram-quest', 'map-navigator'], name: 'Spatial Reasoning' },
      'Attentional Focus': { games: ['body-mapper', 'robot-maze'], name: 'Attentional Focus' },
      'Working Memory': { games: ['pattern-detective', 'robot-maze'], name: 'Working Memory' },
      'Metacognitive Regulation': { games: ['experiment-predictor', 'tangram-quest'], name: 'Metacognitive Regulation' }
    };

    const distinctQuestionsTotalMap = new Set<string>();
    const skillAttemptsMap: Record<string, Map<string, any[]>> = {};

    for (const key of Object.keys(DIMENSION_MAP)) {
      skillAttemptsMap[key] = new Map();
    }

    for (const a of attempts || []) {
      distinctQuestionsTotalMap.add(a.questionId);
      const skill = this.resolveCognitiveSkill(a);
      if (skill && skillAttemptsMap[skill]) {
        if (!skillAttemptsMap[skill].has(a.questionId)) {
          skillAttemptsMap[skill].set(a.questionId, []);
        }
        skillAttemptsMap[skill].get(a.questionId)!.push(a);
      }
    }

    const dimensions: Record<string, any> = {};

    for (const [skillKey, meta] of Object.entries(DIMENSION_MAP)) {
      const qMap = skillAttemptsMap[skillKey];
      const distinctCount = qMap.size;

      // Sample size gate: requires distinct questions >= 5
      if (distinctCount < 5) {
        dimensions[skillKey] = {
          score: null,
          distinctQuestions: distinctCount,
          accuracyComponent: null,
          independenceComponent: null,
          status: `Insufficient Evidence (${distinctCount}/5 distinct challenges)`,
          gameEvidence: meta.games
        };
        continue;
      }

      let finalCorrectCount = 0;
      let independentCorrectCount = 0;

      qMap.forEach(qAttempts => {
        const solved = qAttempts.some(a => a.isCorrect);
        const maxHints = Math.max(...qAttempts.map(a => a.hintsUsedCount || 0));
        if (solved) {
          finalCorrectCount++;
          if (maxHints === 0) {
            independentCorrectCount++;
          }
        }
      });

      const accuracyFraction = finalCorrectCount / distinctCount;
      const independenceFraction = independentCorrectCount / distinctCount;

      // Formative dimension formula: 70% accuracy + 30% independent resolution
      const rawScore = (0.70 * accuracyFraction + 0.30 * independenceFraction) * 100;

      dimensions[skillKey] = {
        score: Number(rawScore.toFixed(1)),
        distinctQuestions: distinctCount,
        accuracyComponent: Number((accuracyFraction * 100).toFixed(1)),
        independenceComponent: Number((independenceFraction * 100).toFixed(1)),
        status: distinctCount >= 15 ? 'Consistent Observation' : 'Developing Pattern',
        gameEvidence: meta.games
      };
    }

    const totalQuestionsCount = distinctQuestionsTotalMap.size;
    let reportingCategory: 'Preliminary Observation' | 'Developing Pattern' | 'Consistent Observation' = 'Preliminary Observation';
    if (totalQuestionsCount >= 15) {
      reportingCategory = 'Consistent Observation';
    } else if (totalQuestionsCount >= 5) {
      reportingCategory = 'Developing Pattern';
    }

    // Response times are computed and displayed SEPARATELY
    const timingSeparation = this.calculateTimingSummary(attempts || []);

    return {
      reportingCategory,
      distinctQuestionsTotal: totalQuestionsCount,
      totalAttemptsTotal: attempts ? attempts.length : 0,
      dimensions,
      timingSeparation,
      nonDiagnosticDisclaimer: this.NON_DIAGNOSTIC_DISCLOSURE
    };
  }

  // --------------------------------------------------------------------------
  // 7. STUDY-SPECIFIC RESEARCH PSEUDONYMIZATION
  // --------------------------------------------------------------------------

  /**
   * Generates a study-specific pseudonymous identifier for longitudinal research.
   * Unlike a daily salt, a study-specific salt permits tracking learning curves across weeks
   * within an approved study protocol while strictly preventing cross-study data joins.
   */
  public static generateStudySubjectId(studentId: string, studyId: string, studyPepper: string): string {
    if (!studentId || !studyId || !studyPepper) {
      throw new AppError('studentId, studyId, and studyPepper are required for study pseudonymization.', 400);
    }
    const hmac = crypto.createHmac('sha256', studyPepper);
    hmac.update(`${studyId}::${studentId}`);
    return `subj_${hmac.digest('hex').substring(0, 24)}`;
  }

  // --------------------------------------------------------------------------
  // 8. ACCESS CONTROL & ROLE SCOPING GUARDS
  // --------------------------------------------------------------------------

  public static async validateParentChildAccess(parentUserId: string, childStudentId: string): Promise<boolean> {
    const student = await StudentProfile.findById(childStudentId);
    if (!student) {
      throw new AppError('Child student profile not found.', 404, 'CHILD_NOT_FOUND');
    }

    if (String(student.guardianId) !== String(parentUserId)) {
      throw new AppError('Unauthorized: Parent account is not linked to this child.', 403, 'FORBIDDEN_PARENT_ACCESS');
    }

    const consent = await ConsentRecord.findOne({
      studentId: student._id,
      guardianId: parentUserId,
      status: 'verified'
    });

    if (!consent) {
      throw new AppError('Parental consent not verified for this child.', 403, 'CONSENT_NOT_VERIFIED');
    }

    return true;
  }

  public static async validateTeacherClassAccess(teacherUserId: string, classId: string): Promise<boolean> {
    const classDoc = await Class.findById(classId);
    if (!classDoc) {
      throw new AppError('Class not found.', 404, 'CLASS_NOT_FOUND');
    }

    if (String(classDoc.teacherId) !== String(teacherUserId)) {
      throw new AppError('Unauthorized: Teacher is not assigned to this class.', 403, 'FORBIDDEN_TEACHER_ACCESS');
    }

    return true;
  }

  // --------------------------------------------------------------------------
  // HELPER METADATA RESOLVERS
  // --------------------------------------------------------------------------

  private static resolveWorldFromGame(gameSlug?: string): string {
    if (!gameSlug) return 'math';
    if (['pattern-detective', 'equation-solver', 'number-builder', 'shape-architect', 'fraction-challenge', 'quick-calculation'].includes(gameSlug)) return 'math';
    if (['experiment-predictor', 'force-motion-lab', 'circuit-builder', 'science-sorter', 'what-happens-next'].includes(gameSlug)) return 'science';
    if (['robot-maze', 'sequence-master', 'bug-hunter', 'loop-runner', 'logic-gates'].includes(gameSlug)) return 'code';
    if (['body-mapper', 'living-things-sorter', 'food-chain-builder', 'plant-grower', 'animal-detective'].includes(gameSlug)) return 'bio';
    if (['map-navigator', 'history-time-traveler', 'space-explorer', 'weather-watcher', 'world-flags'].includes(gameSlug)) return 'discovery';
    if (['tangram-quest', 'pattern-artist', 'sound-maker', 'color-mixer', 'story-crafter'].includes(gameSlug)) return 'creative';
    return 'math';
  }

  private static resolveCognitiveSkill(attempt: any): string | null {
    if (attempt.cognitiveSkill) {
      // Map exact skill string if it matches
      const s = attempt.cognitiveSkill;
      if (s.includes('Pattern')) return 'Pattern Recognition';
      if (s.includes('Hypothesis')) return 'Hypothesis Testing';
      if (s.includes('Algorithmic') || s.includes('Sequencing') || s.includes('Path')) return 'Algorithmic Thinking';
      if (s.includes('Spatial') || s.includes('Rotation') || s.includes('Geometry')) return 'Spatial Reasoning';
      if (s.includes('Attention') || s.includes('Focus')) return 'Attentional Focus';
      if (s.includes('Memory') || s.includes('Calculation')) return 'Working Memory';
      if (s.includes('Metacognitive') || s.includes('Regulation')) return 'Metacognitive Regulation';
    }

    const g = attempt.gameSlug;
    if (g === 'pattern-detective') return 'Pattern Recognition';
    if (g === 'experiment-predictor') return 'Hypothesis Testing';
    if (g === 'robot-maze') return 'Algorithmic Thinking';
    if (g === 'tangram-quest' || g === 'map-navigator') return 'Spatial Reasoning';
    if (g === 'body-mapper') return 'Attentional Focus';
    return null;
  }
}
