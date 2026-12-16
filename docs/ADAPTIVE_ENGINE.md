# ADAPTIVE INTELLIGENCE ENGINE SPECIFICATION
## Project: BHAN MINDMATRIX

> **Document Version:** 1.1.0  
> **Date:** December 7, 2026  
> **Status:** Milestone 9 Remediated Specification  

---

## 1. Adaptive Philosophy & Deterministic Foundations

BHAN MINDMATRIX begins with a **transparent, rule-based adaptive engine**. Complex machine learning or neural models are not introduced prematurely without sufficient empirical ground truth.

Every adaptive action must be:
1. **Explainable:** Accompanied by a plain-language rationale.
2. **Auditable:** Persisted in the `adaptive_decisions` collection.
3. **Bounded:** Governed by strict safety guardrails.

---

## 2. Difficulty Scaling Model

Difficulty is quantized into 5 tiers:
* **Tier 1 (Foundation):** Basic pattern recognition, minimal distractors, generous time limits.
* **Tier 2 (Developing):** Standard problem complexity, single-step inferencing.
* **Tier 3 (Competent):** Multi-step problem solving, moderate distractor elements.
* **Tier 4 (Advanced):** Abstract reasoning, non-linear logic, time fluency challenges.
* **Tier 5 (Mastery):** Complex system modeling, rapid hypothesis testing, novel constraint scenarios.

```mermaid
stateDiagram-v2
    [*] --> Tier1
    Tier1 --> Tier2 : >= 4 First Attempts at Tier 1, >= 80% Acc (Window <= 5)
    Tier2 --> Tier3 : >= 4 First Attempts at Tier 2, >= 80% Acc (Window <= 5)
    Tier3 --> Tier4 : >= 4 First Attempts at Tier 3, >= 80% Acc (Window <= 5)
    Tier4 --> Tier5 : >= 4 First Attempts at Tier 4, >= 80% Acc (Window <= 5)

    Tier5 --> Tier4 : 3 Consecutive First-Attempt Errors at Tier 5
    Tier4 --> Tier3 : 3 Consecutive First-Attempt Errors at Tier 4
    Tier3 --> Tier2 : 3 Consecutive First-Attempt Errors at Tier 3
    Tier2 --> Tier1 : 3 Consecutive First-Attempt Errors at Tier 2
```

---

## 3. Core Adaptive Rules & Strict Precedence

All rolling performance windows evaluate **eligible first attempts (`attemptNumber === 1`) belonging strictly to `currentTier`** since entering that tier (maximum window size = `5`). Response-time baselines exclude the current attempt.

Evaluation executes in strict precedence order:
1. **`ADAPT-02` — Targeted Practice & De-escalation (`decrease`)**
   * **Trigger:** `3` consecutive eligible incorrect first-attempts (`attemptNumber === 1`) at current tier $k$ (where $k > 1$).
   * **Action:** Decrease by exactly `1` tier ($k - 1$). Never drops below Tier `1`.
   * **Rule ID:** `ADAPT_RULE_02_DE_ESCALATE`.
2. **`ADAPT-04` — Strict Fluency Hold (`maintain` + Fluency Recommendation)**
   * **Trigger:** At least `4` eligible first-attempts at tier $k$, rolling accuracy $\ge 90\%$, at least `4` **previous** valid `activeInteractionTimeMs` samples at tier $k$ (excluding the current attempt), and current active response time $> Q_3$ ($75\text{th}$ percentile of previous valid samples).
   * **Action:** Maintain tier $k$ (`fluencyPracticeRecommended: true`) without escalating or de-escalating, recommending low-pressure fluency reinforcement.
   * **Rule ID:** `ADAPT_RULE_04_FLUENCY_PRACTICE`.
3. **`ADAPT-01` — Difficulty Escalation (`increase`)**
   * **Trigger:** At least `4` eligible first-attempts out of a maximum rolling window of `5` at current tier $k$ (where $k < 5$) with rolling accuracy $\ge 80\%$.
   * **Action:** Escalate by exactly `+1` tier ($k + 1$). Never exceeds Tier `5`.
   * **Rule ID:** `ADAPT_RULE_01_ESCALATE`.
4. **`ADAPT-03` — Hint & Hesitation Scaffolding (`scaffold_practice`)**
   * **Precedence:** Evaluated only when `ADAPT-02`, `ADAPT-04`, and `ADAPT-01` do not trigger; never overrides a tier transition.
   * **Trigger:** A hint is requested (`hintsUsed > 0`, regardless of whether the answer is correct or incorrect), **OR** active response time exceeds $1.5\times$ the median of at least `5` **previous** valid response-time samples at current tier $k$ (excluding the current attempt).
   * **Action:** Maintain tier $k$ and deliver progressive scaffolding (`Prompt -> Visual Cue -> Structural Scaffold`).
   * **Rule ID:** `ADAPT_RULE_03_HINT_SCAFFOLD`.
5. **Default Maintain (`maintain`)**
   * **Action:** Maintain tier $k$. **Rule ID:** `ADAPT_RULE_DEFAULT_MAINTAIN`.

---

## 4. Safety Guardrails & Invariants

1. **Maximum Step Bound:** Difficulty shall never increase or decrease by more than $\pm 1$ tier in a single transition.
2. **Observation Window Invariant:** No escalation (`ADAPT-01`) can occur until at least `4` eligible first-attempts (`attemptNumber === 1`) have been evaluated at the current tier.
3. **Floor & Ceiling Bounds:** Tier `1` is the strict minimum floor; Tier `5` is the strict maximum ceiling.
4. **Server-Controlled Starting Tier:** Ordinary student sessions initialize at the `endingTier` of the student's most recent completed session for the same game (defaulting to Tier `1`), ignoring untrusted client overrides.
