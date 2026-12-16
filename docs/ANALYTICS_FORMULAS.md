# ANALYTICS FORMULAS & MATHEMATICAL SPECIFICATIONS
## Project: BHAN MINDMATRIX
### Milestone 2 Specification — Phase 8

> **Document Version:** 2.1.0  
> **Date:** November 20, 2026  
> **Brand Identity:** BHAN MINDMATRIX (*"Explore. Think. Discover. Grow."*)  
> **Status:** Phase 8, Milestone 2 — Verified Mathematical & Metric Contracts  

---

## 1. Principles of Mathematical Integrity

BHAN MINDMATRIX rejects "black-box" diagnostic numbers, pseudo-scientific scoring, and single-score cognitive summaries. All analytical outputs are derived using auditable, reproducible mathematical formulas adhering to rigorous educational and statistical standards:

1. **Multidimensional Observation Counts:** Every metric must be accompanied by its underlying multidimensional observation metrics:
   - Distinct Questions Attempted ($M_q$)
   - Total Attempts Recorded ($N_a$)
   - Completed Game Sessions ($S_{\text{comp}}$)
   - Observation Time Window ($T_{\text{days}}$)
   *Rule:* Repeated attempts on a single question must **never** be counted as independent question evidence.
2. **Descriptive Reporting Categories (Not Proof of Statistical Reliability):**
   - $M_q < 5$: Labelled `"Preliminary Observation"` (numeric radar rendering suppressed; marked `"Insufficient Evidence"`).
   - $5 \le M_q < 15$: Labelled `"Developing Pattern"` (visible sample size $M_q$ required).
   - $M_q \ge 15$: Labelled `"Consistent Observation"`.
   *Critical Caveat:* These labels are descriptive operational categories for child-friendly feedback, **not** formal proof of statistical reliability or psychometric validity.
3. **Decoupled Metric Architecture:** Performance, engagement, interest discovery, improvement, and cognitive profiles are strictly decoupled. No single combined score is ever generated.
4. **Preservation of Raw Telemetry:** Raw timing and event records are permanently preserved in append-only storage. Statistical filters (such as IQR) are used strictly to **flag** potential outliers for transparency, **never** to silently delete or discard unusual records.
5. **Non-Diagnostic Framing:** Cognitive observations reflect task-specific interaction patterns within educational mini-games. They do **not** assess IQ, clinical conditions (e.g., ADHD, autism, dyslexia), or general intellectual aptitude.

---

## 2. Category A: Performance Metrics

### 2.1 First-Attempt Accuracy ($A_{\text{first}}$)
Measures the percentage of distinct challenges solved correctly on the initial attempt:
$$A_{\text{first}} = \left( \frac{\sum_{i=1}^{M_q} \mathbb{I}(\text{Attempt}_{i, 1} = \text{Correct})}{M_q} \right) \times 100$$
*Where:*
- $M_q$ is the total count of distinct questions attempted ($M_q \ge 5$ required for non-preliminary reporting).
- $\mathbb{I}(\cdot)$ is the indicator function ($\mathbb{I}=1$ if condition is true, $0$ otherwise).
- Repeated attempts on question $i$ are ignored in $A_{\text{first}}$.

### 2.2 Final Challenge Accuracy ($A_{\text{final}}$)
Measures the percentage of distinct challenges eventually resolved through iterative problem-solving within allowed attempts:
$$A_{\text{final}} = \left( \frac{\sum_{i=1}^{M_q} \mathbb{I}(\exists a \in \text{Attempts}_i : a = \text{Correct})}{M_q} \right) \times 100$$

### 2.3 Independent Success Rate ($S_{\text{indep}}$)
Measures the proportion of distinct challenges solved correctly without requesting any hints:
$$S_{\text{indep}} = \left( \frac{\sum_{i=1}^{M_q} \mathbb{I}(\text{Solved}_i = \text{Correct} \land \text{HintsUsed}_i = 0)}{M_q} \right) \times 100$$

### 2.4 Hint-Assisted Success Rate ($S_{\text{hint}}$)
Measures the student's ability to utilize progressive scaffolded hints to resolve an initially challenging problem:
$$S_{\text{hint}} = \left( \frac{\sum_{i=1}^{M_q} \mathbb{I}(\text{Solved}_i = \text{Correct} \land \text{HintsUsed}_i \ge 1)}{\max\left(1, \sum_{i=1}^{M_q} \mathbb{I}(\text{HintsUsed}_i \ge 1)\right)} \right) \times 100$$
*Pedagogical Principle:* Hints represent proactive metacognitive self-regulation and help-seeking strategies, never failures or penalties.

### 2.5 Attempts per Challenge Ratio ($\bar{K}$)
$$\bar{K} = \frac{\sum_{i=1}^{M_q} |\text{Attempts}_i|}{M_q}$$
*Where $|\text{Attempts}_i| \ge 1$ is the number of attempts submitted for question $i$.*

---

## 3. Category B: Engagement Metrics

### 3.1 Voluntary Selection Ratio ($E_{\text{vol}}$)
Distinguishes self-initiated learning exploration from teacher/parent-assigned tasks:
$$E_{\text{vol}} = \begin{cases} 
\left( \frac{S_{\text{voluntary}}}{S_{\text{total}}} \right) \times 100 & \text{if } S_{\text{total}} > 0 \\
\text{null} & \text{if } S_{\text{total}} = 0 
\end{cases}$$
*Where $S_{\text{voluntary}}$ is the count of voluntary sessions and $S_{\text{total}}$ is all initiated sessions.*

### 3.2 Voluntary Replay Count ($R_{\text{vol}}$)
Quantifies intrinsic motivation to re-engage with previously completed mini-games:
$$R_{\text{vol}} = \sum_{g \in \text{Games}} \max(0, V_g - 1)$$
*Where $V_g$ is the number of voluntary completions for game $g$.*

### 3.3 Completion Persistence Rate ($C_{\text{rate}}$)
$$C_{\text{rate}} = \begin{cases}
\left( \frac{S_{\text{completed}}}{S_{\text{initiated}}} \right) \times 100 & \text{if } S_{\text{initiated}} > 0 \\
\text{null} & \text{if } S_{\text{initiated}} = 0
\end{cases}$$
*Evaluates whether students sustain engagement to the conclusion of an initiated session ($N \ge 3$ sessions).*

### 3.4 Participation Regularity Index ($P_{\text{reg}}$)
Measures learning habit consistency over a 28-day rolling window:
$$P_{\text{reg}} = \left( \frac{\text{Active Days in Last 28 Days}}{28} \right) \times 100$$

---

## 4. Category C: Interest Discovery Metrics

> [!WARNING]
> **Strict Analytical Constraint:**
> Time spent alone must **never** be treated as proof of interest. A student struggling with an opaque interface or an overly difficult task spends time, but this does not signify interest. Conversely, a student highly proficient in a beloved subject may solve challenges rapidly.

### 4.1 Exploratory Multivariate Interest Index ($I_w$)
The **Multivariate Interest Index ($I_w$)** estimates relative affinity for Subject World $w \in \{ \text{math, science, code, bio, discovery, creative} \}$.

> [!NOTE]
> **Design Choice Disclaimer:**
> This weighting formula is an **exploratory engineering heuristic** designed to highlight areas of student self-directed engagement. It is **not** a standardized or scientifically validated psychometric interest instrument.

#### 4.1.1 Normalization of Child Enjoyment Ratings
Voluntary feedback uses an age-appropriate 1–5 star/emoji rating ($r \in [1, 5]$). This is normalized to a $[0.0, 1.0]$ continuous scale:
$$r_{\text{norm}} = \frac{r - 1}{4}$$
- Rating 1 $\implies 0.00$
- Rating 2 $\implies 0.25$
- Rating 3 $\implies 0.50$
- Rating 4 $\implies 0.75$
- Rating 5 $\implies 1.00$

#### 4.1.2 Handling Missing Ratings & Safe Zero Calculation
Child feedback is entirely voluntary. Missing ratings must **never** be penalized or imputed as zero interest ($0.0$).
Instead, weights are dynamically adjusted:

**Case 1: Both behavioral data and ratings exist ($\text{Ratings}_w > 0$):**
$$I_w = w_1 \left( \frac{V_w}{\sum_{j} V_j} \right) + w_2 \left( \frac{R_w}{\sum_{j} R_j} \right) + w_3 \cdot \bar{r}_{\text{norm}, w}$$
Where $w_1 = 0.45$, $w_2 = 0.35$, $w_3 = 0.20$.

**Case 2: Behavioral data exists but ratings are omitted / skipped ($\text{Ratings}_w = 0$):**
$$I_w = w_1' \left( \frac{V_w}{\sum_{j} V_j} \right) + w_2' \left( \frac{R_w}{\sum_{j} R_j} \right)$$
Where weights are re-scaled proportionally:
$$w_1' = \frac{0.45}{0.45 + 0.35} = 0.5625, \quad w_2' = \frac{0.35}{0.45 + 0.35} = 0.4375$$
And the system records `ratingOmitted: true` without penalizing the subject.

**Case 3: Zero voluntary sessions and zero replays overall ($\sum V = 0 \land \sum R = 0$):**
$$I_w = \text{null (or 0.0 with status 'No Voluntary Activity')}$$
*Division by zero is strictly guarded; no synthetic interest is manufactured.*

### 4.2 Exploration Breadth ($B_{\text{explore}}$)
Measures multidisciplinary curiosity across the 6 Subject Worlds:
$$B_{\text{explore}} = \left( \frac{|\{w \in \text{Worlds} : \text{CompletedSessions}_w \ge 1\}|}{6} \right) \times 100$$

---

## 5. Category D: Improvement & Longitudinal Metrics

### 5.1 Difficulty-Controlled Accuracy Delta ($\Delta A_{\text{tier}}$)
Compares baseline accuracy against subsequent performance on challenges of equivalent difficulty tier $T \in \{1, 2, 3, 4, 5\}$:
$$\Delta A_{\text{tier}}(T) = \bar{A}_{\text{recent}}(T) - \bar{A}_{\text{baseline}}(T) \quad (\text{percentage points})$$
*Conditions:*
- Requires baseline distinct questions $M_{\text{base}} \ge 5$ and recent distinct questions $M_{\text{recent}} \ge 5$.
- If $M < 5$, status reports: `"Accumulating longitudinal observations (M/5 distinct challenges)"`.

### 5.2 Response Time Fluency Trend ($\Delta \tilde{T}$) with Accuracy Guard
Evaluates solving fluency alongside accuracy:
$$\Delta \tilde{T} = \left( \frac{\tilde{T}_{\text{baseline}} - \tilde{T}_{\text{recent}}}{\tilde{T}_{\text{baseline}}} \right) \times 100$$

> [!CRITICAL]
> **Accuracy Guard Condition:**
> Latency reduction is categorized as **fluency improvement** *only* when accuracy is maintained or improved:
> $$\Delta A_{\text{tier}} \ge -5.0\%$$
> If response time drops but accuracy drops by more than $5$ percentage points, the system classifies the trend as **"Impulsive Guessing Pattern"**, **not** fluency.

### 5.3 Concept Retention Rate ($R_{\Delta t}$)
Evaluates retention of concepts at temporal follow-up intervals $\Delta t \in [3, 14]$ days:
$$R_{\Delta t} = \begin{cases}
\left( \frac{A_{\text{follow\_up}}(\Delta t)}{A_{\text{initial\_mastery}}} \right) \times 100 & \text{if } A_{\text{initial\_mastery}} > 0 \\
\text{null} & \text{otherwise}
\end{cases}$$

---

## 6. Category E: Cognitive Skill Profile (Formative Observations)

> [!IMPORTANT]
> **Strict Non-Diagnostic & Non-IQ Rules:**
> 1. **Zero IQ or Aptitude Claims:** These indicators do **not** measure general intelligence (IQ), mental capacity, or cognitive aptitude.
> 2. **Response Speed Excluded from Cognitive Scores:** Response speed is **never** used as a proxy for intelligence or cognitive capability. A fast solver is not necessarily smarter than a deliberate, reflective solver. Response times are computed and displayed **separately** in a dedicated timing section.
> 3. **Accuracy and Independent Success Foundation:** Formative dimension scores are calculated strictly from observable challenge accuracy and independent problem-solving success.
> 4. **Sample Size Gate ($M_q \ge 5$):** No dimension score is generated unless the student has completed at least 5 distinct challenges linked to that dimension.

### 6.1 Formative Dimension Formula
For any cognitive dimension $d$:
$$C_d = \left( w_1 \cdot A_{\text{final}, d} + w_2 \cdot S_{\text{indep}, d} \right) \times 100$$
*Parameters:*
- $w_1 = 0.70$ (Weight for challenge resolution accuracy)
- $w_2 = 0.30$ (Weight for independent resolution without hints)
- Range: $C_d \in [0.0, 100.0]$
- If distinct questions $M_{q, d} < 5 \implies C_d = \text{null}$, labelled `"Insufficient Evidence (< 5 challenges)"`.

### 6.2 Evidence Mapping to Games and Challenges

| Cognitive Dimension | Associated Subject Worlds | Primary Mini-Game Evidence | Concrete Challenge Mechanics |
|:---|:---|:---|:---|
| **Pattern Recognition** | Math Universe, Creative Cove | *Pattern Detective* | Sequence rule identification, arithmetic progression, geometric matrix completion. |
| **Hypothesis Testing** | Science Explorer | *Experiment Predictor* | Variable manipulation, outcome prediction, empirical falsification. |
| **Algorithmic Thinking** | Code Galaxy | *Robot Maze* | Sequential execution, condition branching, step minimization. |
| **Spatial Reasoning** | Creative Cove, Discovery Island | *Tangram Quest*, *Map Navigator* | Geometric shape rotation, spatial composition, coordinate wayfinding. |
| **Attentional Focus** | All Worlds | Multi-step challenges across games | Sustained interaction continuity, low idle lapse, deliberate input pacing. |
| **Working Memory** | Math Universe, Code Galaxy | Multi-operand calculation, nested maze loops | Retaining intermediate states, back-tracking without repetitive state errors. |
| **Information Processing** | All Worlds | Independent Timing Dashboard | Tracked **separately** as median response latency; never merged into cognitive score. |
| **Metacognitive Regulation** | All Worlds | Hint usage patterns | Strategic hint deployment after initial failure; error self-correction rate. |

---

## 7. Response Time Architecture & IQR Outlier Flagging

### 7.1 Preservation of All Original Telemetry
Every attempt record stores exact millisecond timing fields:
- `initialResponseTimeMs` (time from presentation to first interaction)
- `activeInteractionTimeMs` (time actively dragging, typing, clicking)
- `idleDurationMs` (time with no mouse/keyboard/touch interaction)
- `hintViewingTimeMs` (time hint overlay was visible)
- `totalDurationMs` (complete challenge lifecycle)

All records are permanently stored in append-only storage. **No records are deleted.**

### 7.2 Interquartile Range (IQR) Outlier Flagging
To prevent anomalous interruptions (e.g., student leaving browser open during dinner) from skewing median latencies, IQR is used to **flag** potential outliers:
Given response times $T = \{t_1, t_2, \dots, t_N\}$ sorted in ascending order:
- $Q_1 = \text{Value at 25th percentile}$
- $Q_3 = \text{Value at 75th percentile}$
- $\text{IQR} = Q_3 - Q_1$
- Valid Range Boundary: $[t_{\text{lower}}, t_{\text{upper}}] = [Q_1 - 1.5 \cdot \text{IQR}, \quad Q_3 + 1.5 \cdot \text{IQR}]$

Attempts where $t < t_{\text{lower}}$ or $t > t_{\text{upper}}$ are marked with `isFlaggedOutlier: true`.

> [!NOTE]
> **No Automatic Fast-Response Discarding:**
> Fast responses ($t < t_{\text{lower}}$) are **not** automatically discarded. If $t > 0$ and the answer is correct or deliberate, it is preserved and flagged for audit. Only physically impossible values (e.g. $t \le 0$ ms resulting from client clock drift or technical disconnect) are marked as excluded from median calculation.

### 7.3 Timing Summary Contract
Every analytical timing payload must report a full transparency audit:
```typescript
interface ITimingSummary {
  totalObservations: number;       // All attempts recorded
  validObservations: number;       // Observations included in median
  flaggedOutliersCount: number;    // Count flagged by IQR
  excludedObservationsCount: number; // Excluded due to corrupt/negative latency
  exclusionReasons: Array<{ attemptId: string; reason: string }>;
  medianActiveTimeMs: number | null;
  medianTotalDurationMs: number | null;
  iqrMs: number | null;
}
```

---

## 8. Longitudinal Research Pseudonymization

To support longitudinal educational research across multi-week interventions while safeguarding student privacy:

### 8.1 Study-Specific Pseudonymous Identifier (`studySubjectId`)
Rather than using a daily rotating salt (which destroys longitudinal linkability), the system uses a **study-specific research identifier**:
$$\text{studySubjectId} = \text{HMAC-SHA256}(\text{studentId}, \text{STUDY\_RESEARCH\_PEPPER})$$
*Properties:*
1. **Longitudinal Linkability:** Within a registered research study (e.g., `"STUDY-2026-COGNITIVE-GROWTH"`), a student's events across weeks and months map to the same `studySubjectId`.
2. **Cross-Study Unlinkability:** Different studies use distinct cryptographic peppers. A student participating in Study A and Study B will have completely different pseudonyms that cannot be joined.
3. **Key Separation & Isolation:** `STUDY_RESEARCH_PEPPER` is stored in an isolated Hardware Security Module (HSM) / Key Management Service (KMS). Operational application databases and researcher query outputs never contain the pepper.
4. **Key Rotation & Destruction:** When a research study concludes or its retention period expires, the study's pepper is destroyed, rendering all stored research tokens cryptographically irreversible and unmatchable to student identities.
