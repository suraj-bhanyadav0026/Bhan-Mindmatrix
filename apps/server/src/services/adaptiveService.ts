import { DifficultyTier } from '@bhan-mindmatrix/shared';
import { AnalyticsService } from './analyticsService';

export interface PerformanceWindowInput {
  currentTier: DifficultyTier;
  rollingAttempts: Array<{ isCorrect: boolean; responseTimeMs: number; hintsUsed: number }>;
  consecutiveErrorsCount: number;
  previousValidLatenciesMs?: number[];
  currentAttempt?: { isCorrect: boolean; responseTimeMs: number; hintsUsed: number };
}

export interface AdaptiveEvaluationResult {
  newTier: DifficultyTier;
  actionTaken: 'increase' | 'decrease' | 'maintain' | 'scaffold_practice';
  ruleId: string;
  reason: string;
  fluencyPracticeRecommended?: boolean;
  scaffoldRecommended?: boolean;
  performanceSnapshot: {
    rollingAccuracy: number;
    windowSize: number;
    consecutiveErrors: number;
  };
}

export class AdaptiveService {
  /**
   * Evaluates tier-scoped first-attempt rolling performance using strict precedence:
   * 1. ADAPT-02: De-escalation (3 consecutive first-attempt errors at current tier, min tier 1)
   * 2. ADAPT-04: Strict Fluency Hold (>= 4 eligible attempts, >= 90% acc, latency > Q3 of >= 4 prior samples)
   * 3. ADAPT-01: Escalation (>= 4 eligible attempts, >= 80% accuracy, max tier 5)
   * 4. ADAPT-03: Hint or Hesitation Scaffolding (hint used any outcome, OR > 1.5x median of >= 5 prior samples)
   * 5. Default Maintain
   */
  public static evaluateDifficulty(input: PerformanceWindowInput): AdaptiveEvaluationResult {
    const {
      currentTier,
      rollingAttempts,
      consecutiveErrorsCount,
      previousValidLatenciesMs = [],
      currentAttempt
    } = input;

    const windowSize = rollingAttempts.length;
    const correctCount = rollingAttempts.filter(a => a.isCorrect).length;
    const rollingAccuracy = windowSize > 0 ? (correctCount / windowSize) * 100 : 0;

    const validPrevLatencies = previousValidLatenciesMs
      .filter(ms => typeof ms === 'number' && Number.isFinite(ms) && ms > 0)
      .sort((a, b) => a - b);

    const latestAttempt = currentAttempt ?? rollingAttempts[0];

    // 1. Rule ADAPT-02: 3 consecutive eligible first-attempt errors -> De-escalate Tier (min tier 1)
    if (consecutiveErrorsCount >= 3 && currentTier > 1) {
      const newTier = (currentTier - 1) as DifficultyTier;
      return {
        newTier,
        actionTaken: 'decrease',
        ruleId: 'ADAPT_RULE_02_DE_ESCALATE',
        reason: `3 consecutive first-attempt errors at Tier ${currentTier}. Decreasing to Tier ${newTier} to reinforce fundamental skills.`,
        performanceSnapshot: { rollingAccuracy, windowSize, consecutiveErrors: consecutiveErrorsCount }
      };
    }

    // 2. Rule ADAPT-04 (Option B — Strict Fluency Hold Before Escalation)
    if (
      windowSize >= 4 &&
      rollingAccuracy >= 90 &&
      validPrevLatencies.length >= 4 &&
      latestAttempt &&
      latestAttempt.responseTimeMs > 0
    ) {
      const q3Idx = Math.floor(validPrevLatencies.length * 0.75);
      const q3LatencyMs = validPrevLatencies[q3Idx];
      if (latestAttempt.responseTimeMs > q3LatencyMs) {
        return {
          newTier: currentTier,
          actionTaken: 'maintain',
          ruleId: 'ADAPT_RULE_04_FLUENCY_PRACTICE',
          reason: `High accuracy (${rollingAccuracy.toFixed(0)}%) with response time (${latestAttempt.responseTimeMs}ms) above 75th percentile baseline (${q3LatencyMs}ms) at Tier ${currentTier}. Maintaining tier and recommending low-pressure fluency practice.`,
          fluencyPracticeRecommended: true,
          performanceSnapshot: { rollingAccuracy, windowSize, consecutiveErrors: consecutiveErrorsCount }
        };
      }
    }

    // 3. Rule ADAPT-01: Difficulty Escalation (>= 80% accuracy over >= 4 eligible first attempts, max 5 window, max tier 5)
    if (windowSize >= 4 && rollingAccuracy >= 80 && currentTier < 5) {
      const newTier = (currentTier + 1) as DifficultyTier;
      return {
        newTier,
        actionTaken: 'increase',
        ruleId: 'ADAPT_RULE_01_ESCALATE',
        reason: `Demonstrated mastery with ${rollingAccuracy.toFixed(0)}% accuracy over ${windowSize} eligible first attempts at Tier ${currentTier}. Advancing to Tier ${newTier}.`,
        performanceSnapshot: { rollingAccuracy, windowSize, consecutiveErrors: consecutiveErrorsCount }
      };
    }

    // 4. Rule ADAPT-03: Hint or Hesitation Scaffolding (never overrides ADAPT-01 / ADAPT-02)
    const hintTriggered = Boolean(latestAttempt && latestAttempt.hintsUsed > 0);
    let hesitationTriggered = false;
    let tierMedianMs: number | null = null;

    if (validPrevLatencies.length >= 5 && latestAttempt && latestAttempt.responseTimeMs > 0) {
      tierMedianMs = AnalyticsService.calculateMedian(validPrevLatencies);
      if (tierMedianMs !== null && latestAttempt.responseTimeMs > 1.5 * tierMedianMs) {
        hesitationTriggered = true;
      }
    }

    if (hintTriggered || hesitationTriggered) {
      const triggerDetail = hintTriggered
        ? `Hint level ${latestAttempt!.hintsUsed} requested`
        : `Hesitation detected (${latestAttempt!.responseTimeMs}ms > 1.5x tier median ${tierMedianMs}ms)`;
      return {
        newTier: currentTier,
        actionTaken: 'scaffold_practice',
        ruleId: 'ADAPT_RULE_03_HINT_SCAFFOLD',
        reason: `${triggerDetail} at Tier ${currentTier}. Maintaining tier and delivering progressive scaffolding (Prompt -> Visual Cue -> Structural Scaffold).`,
        scaffoldRecommended: true,
        performanceSnapshot: { rollingAccuracy, windowSize, consecutiveErrors: consecutiveErrorsCount }
      };
    }

    // 5. Default: Maintain Tier
    return {
      newTier: currentTier,
      actionTaken: 'maintain',
      ruleId: 'ADAPT_RULE_DEFAULT_MAINTAIN',
      reason: `Performance stable at Tier ${currentTier} (${rollingAccuracy.toFixed(0)}% rolling accuracy). Maintaining challenge level.`,
      performanceSnapshot: { rollingAccuracy, windowSize, consecutiveErrors: consecutiveErrorsCount }
    };
  }
}
