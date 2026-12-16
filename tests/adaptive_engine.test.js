const assert = require('assert');
const { AdaptiveService } = require('../apps/server/dist/services/adaptiveService');

function att(isCorrect, responseTimeMs = 2000, hintsUsed = 0) {
  return { isCorrect, responseTimeMs, hintsUsed };
}

function runCompiledAdaptiveTests() {
  let count = 0;

  // 1. ADAPT-01: Requires >= 4 eligible attempts, < 4 maintains tier
  {
    const res3 = AdaptiveService.evaluateDifficulty({
      currentTier: 1,
      rollingAttempts: [att(true), att(true), att(true)],
      consecutiveErrorsCount: 0,
      currentAttempt: att(true)
    });
    assert.strictEqual(res3.newTier, 1);
    assert.strictEqual(res3.actionTaken, 'maintain');
    assert.strictEqual(res3.ruleId, 'ADAPT_RULE_DEFAULT_MAINTAIN');
    count++;
  }

  // 2. ADAPT-01: Escalates +1 on 4/4 (100%) and on 4/5 (80%)
  {
    const res4 = AdaptiveService.evaluateDifficulty({
      currentTier: 1,
      rollingAttempts: [att(true), att(true), att(true), att(true)],
      consecutiveErrorsCount: 0,
      currentAttempt: att(true)
    });
    assert.strictEqual(res4.newTier, 2);
    assert.strictEqual(res4.actionTaken, 'increase');
    assert.strictEqual(res4.ruleId, 'ADAPT_RULE_01_ESCALATE');

    const res5 = AdaptiveService.evaluateDifficulty({
      currentTier: 3,
      rollingAttempts: [att(true), att(true), att(false), att(true), att(true)],
      consecutiveErrorsCount: 0,
      currentAttempt: att(true)
    });
    assert.strictEqual(res5.newTier, 4);
    assert.strictEqual(res5.actionTaken, 'increase');
    assert.strictEqual(res5.ruleId, 'ADAPT_RULE_01_ESCALATE');
    count++;
  }

  // 3. Single-step transition bound (+1 / -1 only) & Tier 5 Ceiling
  {
    const resT5 = AdaptiveService.evaluateDifficulty({
      currentTier: 5,
      rollingAttempts: [att(true), att(true), att(true), att(true), att(true)],
      consecutiveErrorsCount: 0,
      currentAttempt: att(true)
    });
    assert.strictEqual(resT5.newTier, 5);
    assert.strictEqual(resT5.actionTaken, 'maintain');
    assert.strictEqual(resT5.ruleId, 'ADAPT_RULE_DEFAULT_MAINTAIN');
    count++;
  }

  // 4. ADAPT-02: 3 consecutive first-attempt errors de-escalate by 1, and Tier 1 Floor
  {
    const resDeesc = AdaptiveService.evaluateDifficulty({
      currentTier: 4,
      rollingAttempts: [att(false), att(false), att(false), att(true)],
      consecutiveErrorsCount: 3,
      currentAttempt: att(false)
    });
    assert.strictEqual(resDeesc.newTier, 3);
    assert.strictEqual(resDeesc.actionTaken, 'decrease');
    assert.strictEqual(resDeesc.ruleId, 'ADAPT_RULE_02_DE_ESCALATE');

    const resFloor = AdaptiveService.evaluateDifficulty({
      currentTier: 1,
      rollingAttempts: [att(false), att(false), att(false)],
      consecutiveErrorsCount: 3,
      currentAttempt: att(false)
    });
    assert.strictEqual(resFloor.newTier, 1);
    assert.strictEqual(resFloor.actionTaken, 'maintain');
    assert.strictEqual(resFloor.ruleId, 'ADAPT_RULE_DEFAULT_MAINTAIN');
    count++;
  }

  // 5. Mixed-performance sequences (e.g. 3/4 = 75% maintains; broken error streak maintains)
  {
    const res75 = AdaptiveService.evaluateDifficulty({
      currentTier: 2,
      rollingAttempts: [att(true), att(false), att(true), att(true)],
      consecutiveErrorsCount: 0,
      currentAttempt: att(true)
    });
    assert.strictEqual(res75.newTier, 2);
    assert.strictEqual(res75.actionTaken, 'maintain');

    // 2 errors, then 1 correct, then 2 errors => consecutiveErrorsCount = 2 => maintain
    const resMixedErr = AdaptiveService.evaluateDifficulty({
      currentTier: 2,
      rollingAttempts: [att(false), att(false), att(true), att(false), att(false)],
      consecutiveErrorsCount: 2,
      currentAttempt: att(false)
    });
    assert.strictEqual(resMixedErr.newTier, 2);
    assert.strictEqual(resMixedErr.actionTaken, 'maintain');
    count++;
  }

  // 6. ADAPT-04 (Option B — Strict Fluency Hold BEFORE ADAPT-01 Escalation)
  {
    // Previous 4 valid samples: [1000, 1200, 1400, 2000] -> sorted index floor(4*0.75)=3 => Q3 = 2000ms
    // Current attempt: 2500ms > 2000ms with 4/4 (100% >= 90%) -> MUST hold Tier 2 (NOT escalate to Tier 3)
    const resHold = AdaptiveService.evaluateDifficulty({
      currentTier: 2,
      rollingAttempts: [att(true, 2500), att(true, 1200), att(true, 1400), att(true, 2000)],
      consecutiveErrorsCount: 0,
      previousValidLatenciesMs: [1000, 1200, 1400, 2000],
      currentAttempt: att(true, 2500, 0)
    });
    assert.strictEqual(resHold.newTier, 2);
    assert.strictEqual(resHold.actionTaken, 'maintain');
    assert.strictEqual(resHold.ruleId, 'ADAPT_RULE_04_FLUENCY_PRACTICE');
    assert.strictEqual(resHold.fluencyPracticeRecommended, true);

    // If only 3 prior samples exist (< 4 required), ADAPT-04 does NOT fire -> ADAPT-01 escalates 2 -> 3
    const resInsuffBaseline = AdaptiveService.evaluateDifficulty({
      currentTier: 2,
      rollingAttempts: [att(true, 2500), att(true, 1200), att(true, 1400), att(true, 2000)],
      consecutiveErrorsCount: 0,
      previousValidLatenciesMs: [1000, 1200, 1400],
      currentAttempt: att(true, 2500, 0)
    });
    assert.strictEqual(resInsuffBaseline.newTier, 3);
    assert.strictEqual(resInsuffBaseline.actionTaken, 'increase');
    assert.strictEqual(resInsuffBaseline.ruleId, 'ADAPT_RULE_01_ESCALATE');

    // If current attempt responseTimeMs <= Q3 (1800 <= 2000), ADAPT-04 does NOT fire -> ADAPT-01 escalates 2 -> 3
    const resFastEnough = AdaptiveService.evaluateDifficulty({
      currentTier: 2,
      rollingAttempts: [att(true, 1800), att(true, 1200), att(true, 1400), att(true, 2000)],
      consecutiveErrorsCount: 0,
      previousValidLatenciesMs: [1000, 1200, 1400, 2000],
      currentAttempt: att(true, 1800, 0)
    });
    assert.strictEqual(resFastEnough.newTier, 3);
    assert.strictEqual(resFastEnough.actionTaken, 'increase');
    count++;
  }

  // 7. ADAPT-03: Hint Scaffolding (both correct and incorrect!) + Hesitation (> 1.5x median over >= 5 prior samples)
  {
    // Hint requested on CORRECT answer (< 4 attempts so ADAPT-01 doesn't trigger)
    const resHintCorrect = AdaptiveService.evaluateDifficulty({
      currentTier: 1,
      rollingAttempts: [att(true, 1500, 1)],
      consecutiveErrorsCount: 0,
      currentAttempt: att(true, 1500, 1)
    });
    assert.strictEqual(resHintCorrect.newTier, 1);
    assert.strictEqual(resHintCorrect.actionTaken, 'scaffold_practice');
    assert.strictEqual(resHintCorrect.ruleId, 'ADAPT_RULE_03_HINT_SCAFFOLD');
    assert.strictEqual(resHintCorrect.scaffoldRecommended, true);

    // Hint requested on INCORRECT answer (1 error < 3)
    const resHintWrong = AdaptiveService.evaluateDifficulty({
      currentTier: 2,
      rollingAttempts: [att(false, 1500, 2)],
      consecutiveErrorsCount: 1,
      currentAttempt: att(false, 1500, 2)
    });
    assert.strictEqual(resHintWrong.actionTaken, 'scaffold_practice');
    assert.strictEqual(resHintWrong.ruleId, 'ADAPT_RULE_03_HINT_SCAFFOLD');

    // Hesitation baseline: 5 prior valid samples [1000, 1500, 2000, 2500, 3000] -> median = 2000 -> 1.5x = 3000
    // Current attempt = 3100ms (> 3000ms) with 0 hints -> triggers ADAPT-03
    const resHesitation = AdaptiveService.evaluateDifficulty({
      currentTier: 2,
      rollingAttempts: [att(true, 3100, 0), att(true, 2000, 0)],
      consecutiveErrorsCount: 0,
      previousValidLatenciesMs: [1000, 1500, 2000, 2500, 3000],
      currentAttempt: att(true, 3100, 0)
    });
    assert.strictEqual(resHesitation.newTier, 2);
    assert.strictEqual(resHesitation.actionTaken, 'scaffold_practice');
    assert.strictEqual(resHesitation.ruleId, 'ADAPT_RULE_03_HINT_SCAFFOLD');

    // With only 4 prior samples (< 5 required), hesitation does NOT trigger ADAPT-03
    const resOnly4 = AdaptiveService.evaluateDifficulty({
      currentTier: 2,
      rollingAttempts: [att(true, 5000, 0), att(true, 2000, 0)],
      consecutiveErrorsCount: 0,
      previousValidLatenciesMs: [1000, 1500, 2000, 2500],
      currentAttempt: att(true, 5000, 0)
    });
    assert.strictEqual(resOnly4.actionTaken, 'maintain');
    assert.strictEqual(resOnly4.ruleId, 'ADAPT_RULE_DEFAULT_MAINTAIN');
    count++;
  }

  // 8. Precedence Verification: ADAPT-02 & ADAPT-01 MUST NOT be overridden by ADAPT-03
  {
    // 3 consecutive errors at Tier 3 WITH hint -> ADAPT-02 wins (decrease 3 -> 2)
    const resDeescWins = AdaptiveService.evaluateDifficulty({
      currentTier: 3,
      rollingAttempts: [att(false, 9000, 2), att(false, 2000, 0), att(false, 2000, 0)],
      consecutiveErrorsCount: 3,
      previousValidLatenciesMs: [1000, 1000, 1000, 1000, 1000],
      currentAttempt: att(false, 9000, 2)
    });
    assert.strictEqual(resDeescWins.newTier, 2);
    assert.strictEqual(resDeescWins.actionTaken, 'decrease');
    assert.strictEqual(resDeescWins.ruleId, 'ADAPT_RULE_02_DE_ESCALATE');

    // 4/4 correct at Tier 1 WITH hint (and fast latency) -> ADAPT-01 wins (increase 1 -> 2)
    const resEscWins = AdaptiveService.evaluateDifficulty({
      currentTier: 1,
      rollingAttempts: [att(true, 1000, 1), att(true, 1000, 0), att(true, 1000, 0), att(true, 1000, 0)],
      consecutiveErrorsCount: 0,
      previousValidLatenciesMs: [2000, 2000, 2000, 2000, 2000],
      currentAttempt: att(true, 1000, 1)
    });
    assert.strictEqual(resEscWins.newTier, 2);
    assert.strictEqual(resEscWins.actionTaken, 'increase');
    assert.strictEqual(resEscWins.ruleId, 'ADAPT_RULE_01_ESCALATE');
    count++;
  }

  console.log(`COMPILED ADAPTIVE UNIT TESTS PASSED: ${count}/${count} groups`);
}

runCompiledAdaptiveTests();
