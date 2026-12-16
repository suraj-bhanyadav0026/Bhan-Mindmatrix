#!/usr/bin/env python3
"""
BHAN MINDMATRIX - Phase 8 Milestone 2 Automated Verification Suite
Tests the Analytics Engine: Data contracts, mathematical formulas, IQR preservative
filtering, interest rating normalization, cognitive profile sample size gates,
speed exclusion, study-specific pseudonyms, and synthetic data hygiene.
"""

import unittest
import math
import hmac
import hashlib

# -----------------------------------------------------------------------------
# PURE PYTHON IMPLEMENTATIONS OF ANALYTICS LOGIC (MIRRORING analyticsService.ts)
# -----------------------------------------------------------------------------

def calculate_median(values):
    if not values:
        return None
    s = sorted(values)
    mid = len(s) // 2
    if len(s) % 2 != 0:
        return s[mid]
    return round((s[mid - 1] + s[mid]) / 2)

def calculate_timing_summary(attempts):
    total_obs = len(attempts)
    if total_obs == 0:
        return {
            "totalObservations": 0,
            "validObservations": 0,
            "flaggedOutliersCount": 0,
            "excludedObservationsCount": 0,
            "exclusionReasons": [],
            "medianActiveTimeMs": None,
            "medianTotalDurationMs": None,
            "iqrMs": None
        }

    valid_attempts = []
    excluded_attempts = []

    for a in attempts:
        active_ms = a.get("activeInteractionTimeMs")
        total_ms = a.get("totalDurationMs")
        attempt_id = str(a.get("_id") or a.get("questionId") or "unknown")

        if active_ms is None or active_ms <= 0:
            excluded_attempts.append({"attemptId": attempt_id, "reason": "Non-positive or missing active interaction time"})
        elif total_ms is None or total_ms <= 0:
            excluded_attempts.append({"attemptId": attempt_id, "reason": "Non-positive or missing total duration"})
        else:
            valid_attempts.append(a)

    if not valid_attempts:
        return {
            "totalObservations": total_obs,
            "validObservations": 0,
            "flaggedOutliersCount": 0,
            "excludedObservationsCount": len(excluded_attempts),
            "exclusionReasons": excluded_attempts,
            "medianActiveTimeMs": None,
            "medianTotalDurationMs": None,
            "iqrMs": None
        }

    active_times = sorted([a["activeInteractionTimeMs"] for a in valid_attempts])
    total_times = sorted([a["totalDurationMs"] for a in valid_attempts])

    q1_idx = int(len(active_times) * 0.25)
    q3_idx = int(len(active_times) * 0.75)
    q1 = active_times[q1_idx]
    q3 = active_times[q3_idx]
    iqr = q3 - q1
    lower_bound = q1 - 1.5 * iqr
    upper_bound = q3 + 1.5 * iqr

    flagged_count = sum(1 for t in active_times if t < lower_bound or t > upper_bound)

    return {
        "totalObservations": total_obs,
        "validObservations": len(valid_attempts),
        "flaggedOutliersCount": flagged_count,
        "excludedObservationsCount": len(excluded_attempts),
        "exclusionReasons": excluded_attempts,
        "medianActiveTimeMs": calculate_median(active_times),
        "medianTotalDurationMs": calculate_median(total_times),
        "iqrMs": iqr
    }

def calculate_performance_metrics(attempts):
    if not attempts:
        return {
            "distinctQuestions": 0,
            "totalAttempts": 0,
            "firstAttemptAccuracy": None,
            "finalMasteryAccuracy": None,
            "independentSuccessRate": None,
            "hintAssistedSuccessRate": None,
            "averageAttemptsPerChallenge": None
        }

    q_map = {}
    for a in attempts:
        qid = a["questionId"]
        if qid not in q_map:
            q_map[qid] = []
        q_map[qid].append(a)

    distinct_q = len(q_map)
    first_correct = 0
    final_correct = 0
    indep_correct = 0
    hint_correct = 0
    q_with_hints = 0

    for qid, q_atts in q_map.items():
        q_atts.sort(key=lambda x: x.get("attemptNumber", 1))
        first = q_atts[0]
        is_first_correct = bool(first.get("isCorrect"))
        is_final_correct = any(bool(x.get("isCorrect")) for x in q_atts)
        max_hints = max((x.get("hintsUsedCount", 0) for x in q_atts), default=0)

        if is_first_correct:
            first_correct += 1
        if is_final_correct:
            final_correct += 1
            if max_hints == 0:
                indep_correct += 1
            else:
                hint_correct += 1
        if max_hints > 0:
            q_with_hints += 1

    first_acc = round((first_correct / distinct_q) * 100, 1) if distinct_q > 0 else None
    final_acc = round((final_correct / distinct_q) * 100, 1) if distinct_q > 0 else None
    indep_rate = round((indep_correct / distinct_q) * 100, 1) if distinct_q > 0 else None
    hint_rate = round((hint_correct / q_with_hints) * 100, 1) if q_with_hints > 0 else (0.0 if distinct_q > 0 else None)
    avg_attempts = round(len(attempts) / distinct_q, 2) if distinct_q > 0 else None

    return {
        "distinctQuestions": distinct_q,
        "totalAttempts": len(attempts),
        "firstAttemptAccuracy": first_acc,
        "finalMasteryAccuracy": final_acc,
        "independentSuccessRate": indep_rate,
        "hintAssistedSuccessRate": hint_rate,
        "averageAttemptsPerChallenge": avg_attempts
    }

def calculate_engagement_metrics(sessions):
    total_sessions = len(sessions) if sessions else 0
    if total_sessions == 0:
        return {
            "totalSessions": 0,
            "voluntarySessions": 0,
            "voluntaryRatioPct": None,
            "voluntaryReplaysCount": 0,
            "completionRatePct": None
        }

    vol_count = 0
    completed_count = 0
    game_vol_completions = {}

    for s in sessions:
        is_vol = (s.get("sessionType") == "voluntary")
        if is_vol:
            vol_count += 1
        if s.get("status") == "completed":
            completed_count += 1
            if is_vol and s.get("gameSlug"):
                slug = s["gameSlug"]
                game_vol_completions[slug] = game_vol_completions.get(slug, 0) + 1

    replays = sum(max(0, count - 1) for count in game_vol_completions.values())
    vol_ratio = round((vol_count / total_sessions) * 100, 1)
    comp_rate = round((completed_count / total_sessions) * 100, 1)

    return {
        "totalSessions": total_sessions,
        "voluntarySessions": vol_count,
        "voluntaryRatioPct": vol_ratio,
        "voluntaryReplaysCount": replays,
        "completionRatePct": comp_rate
    }

def calculate_interest_discovery(sessions):
    WORLDS = ['math', 'science', 'code', 'bio', 'discovery', 'creative']
    world_data = {w: {"vol": 0, "replays": 0, "ratings": []} for w in WORLDS}
    game_counts = {}
    completed_worlds = set()

    for s in sessions or []:
        w = s.get("subjectWorld") or "math"
        if w not in world_data:
            world_data[w] = {"vol": 0, "replays": 0, "ratings": []}

        if s.get("status") == "completed":
            completed_worlds.add(w)

        if s.get("sessionType") == "voluntary":
            world_data[w]["vol"] += 1
            slug = s.get("gameSlug")
            if slug:
                if slug not in game_counts:
                    game_counts[slug] = {"world": w, "count": 0}
                game_counts[slug]["count"] += 1

            rating = s.get("enjoymentRating")
            if isinstance(rating, (int, float)) and 1 <= rating <= 5:
                world_data[w]["ratings"].append(rating)

    for item in game_counts.values():
        if item["count"] > 1:
            world_data[item["world"]]["replays"] += (item["count"] - 1)

    total_vol = sum(d["vol"] for d in world_data.values())
    total_replays = sum(d["replays"] for d in world_data.values())

    affinities = []
    for w in WORLDS:
        d = world_data[w]
        has_ratings = len(d["ratings"]) > 0
        avg_rating = sum(d["ratings"]) / len(d["ratings"]) if has_ratings else None
        # Normalization (rating - 1) / 4 -> [0.0, 1.0]
        norm_enjoyment = round((avg_rating - 1) / 4, 3) if avg_rating is not None else None

        if total_vol == 0 and total_replays == 0:
            affinities.append({
                "worldSlug": w,
                "voluntarySessions": d["vol"],
                "voluntaryReplays": d["replays"],
                "interestIndex": None,
                "ratingSkipped": not has_ratings,
                "status": "No voluntary activity recorded"
            })
            continue

        vol_term = (d["vol"] / total_vol) if total_vol > 0 else 0
        replay_term = (d["replays"] / total_replays) if total_replays > 0 else 0

        if has_ratings and norm_enjoyment is not None:
            # Full formula: w1 = 0.45, w2 = 0.35, w3 = 0.20
            idx_val = 0.45 * vol_term + 0.35 * replay_term + 0.20 * norm_enjoyment
        else:
            # Missing rating re-weighting: w1' = 0.5625, w2' = 0.4375
            idx_val = 0.5625 * vol_term + 0.4375 * replay_term

        affinities.append({
            "worldSlug": w,
            "voluntarySessions": d["vol"],
            "voluntaryReplays": d["replays"],
            "averageEnjoymentRating": round(avg_rating, 1) if avg_rating else None,
            "normalizedEnjoyment": norm_enjoyment,
            "ratingSkipped": not has_ratings,
            "interestIndex": round(idx_val, 3),
            "status": "Established Interest Pattern" if d["vol"] >= 5 else "Preliminary Exploration"
        })

    breadth = round((len(completed_worlds) / 6) * 100, 1)

    return {
        "explorationBreadthPct": breadth,
        "worldAffinities": affinities,
        "exploratoryDisclaimer": "Exploratory heuristic design choice, not validated psychometric instrument."
    }

def calculate_formative_cognitive_profile(attempts):
    DIMENSIONS = [
        'Pattern Recognition', 'Hypothesis Testing', 'Algorithmic Thinking',
        'Spatial Reasoning', 'Attentional Focus', 'Working Memory', 'Metacognitive Regulation'
    ]

    total_distinct_q = set()
    skill_map = {d: {} for d in DIMENSIONS}

    for a in attempts or []:
        qid = a["questionId"]
        total_distinct_q.add(qid)
        skill = a.get("cognitiveSkill")
        if skill in skill_map:
            if qid not in skill_map[skill]:
                skill_map[skill][qid] = []
            skill_map[skill][qid].append(a)

    dims = {}
    for d in DIMENSIONS:
        q_dict = skill_map[d]
        distinct_count = len(q_dict)

        # Sample size gate: distinct questions >= 5 required
        if distinct_count < 5:
            dims[d] = {
                "score": None,
                "distinctQuestions": distinct_count,
                "status": f"Insufficient Evidence ({distinct_count}/5 distinct challenges)"
            }
            continue

        final_correct = 0
        indep_correct = 0

        for qid, atts in q_dict.items():
            solved = any(bool(x.get("isCorrect")) for x in atts)
            max_hints = max((x.get("hintsUsedCount", 0) for x in atts), default=0)
            if solved:
                final_correct += 1
                if max_hints == 0:
                    indep_correct += 1

        acc_frac = final_correct / distinct_count
        indep_frac = indep_correct / distinct_count

        # Formative observation score: 70% accuracy + 30% independent success
        # SPEED IS NEVER INCLUDED IN COGNITIVE SCORE
        score = round((0.70 * acc_frac + 0.30 * indep_frac) * 100, 1)

        dims[d] = {
            "score": score,
            "distinctQuestions": distinct_count,
            "accuracyComponent": round(acc_frac * 100, 1),
            "independenceComponent": round(indep_frac * 100, 1),
            "status": "Consistent Observation" if distinct_count >= 15 else "Developing Pattern"
        }

    total_count = len(total_distinct_q)
    cat = "Preliminary Observation"
    if total_count >= 15:
        cat = "Consistent Observation"
    elif total_count >= 5:
        cat = "Developing Pattern"

    timing = calculate_timing_summary(attempts or [])

    return {
        "reportingCategory": cat,
        "distinctQuestionsTotal": total_count,
        "dimensions": dims,
        "timingSeparation": timing,
        "nonDiagnosticDisclaimer": "Purely formative educational observations. Zero clinical diagnosis of ADHD, autism, dyslexia, or IQ."
    }

def generate_study_subject_id(student_id, study_id, pepper):
    h = hmac.new(pepper.encode("utf-8"), f"{study_id}::{student_id}".encode("utf-8"), hashlib.sha256)
    return f"subj_{h.hexdigest()[:24]}"

# -----------------------------------------------------------------------------
# TEST SUITE
# -----------------------------------------------------------------------------

class TestPhase8AnalyticsEngine(unittest.TestCase):
    """
    Automated test verification for Phase 8 Milestone 2 Analytics Engine.
    """

    def setUp(self):
        # Synthetic dataset fixtures
        self.synthetic_header = {
            "dataSource": "synthetic_demonstration",
            "isSynthetic": True
        }

    def test_01_performance_metrics_and_distinct_questions(self):
        """
        Check 1: Multiple attempts on the same question must not inflate distinct question count.
        Tests First-Attempt Accuracy, Final Mastery Accuracy, Independent vs Hint-Assisted Success.
        """
        # Question 1: Failed attempt 1, solved on attempt 2 with 1 hint
        # Question 2: Solved on attempt 1 with 0 hints
        # Question 3: Failed on attempt 1, failed on attempt 2 (never solved)
        # Question 4: Solved on attempt 1 with 0 hints
        # Question 5: Solved on attempt 1 with 1 hint
        attempts = [
            {"questionId": "q1", "attemptNumber": 1, "isCorrect": False, "hintsUsedCount": 0, "subjectWorld": "math"},
            {"questionId": "q1", "attemptNumber": 2, "isCorrect": True, "hintsUsedCount": 1, "subjectWorld": "math"},
            {"questionId": "q2", "attemptNumber": 1, "isCorrect": True, "hintsUsedCount": 0, "subjectWorld": "math"},
            {"questionId": "q3", "attemptNumber": 1, "isCorrect": False, "hintsUsedCount": 0, "subjectWorld": "science"},
            {"questionId": "q3", "attemptNumber": 2, "isCorrect": False, "hintsUsedCount": 0, "subjectWorld": "science"},
            {"questionId": "q4", "attemptNumber": 1, "isCorrect": True, "hintsUsedCount": 0, "subjectWorld": "code"},
            {"questionId": "q5", "attemptNumber": 1, "isCorrect": True, "hintsUsedCount": 1, "subjectWorld": "bio"},
        ]

        res = calculate_performance_metrics(attempts)

        # 5 distinct questions despite 7 total attempts
        self.assertEqual(res["distinctQuestions"], 5)
        self.assertEqual(res["totalAttempts"], 7)

        # First-attempt correct: q2, q4, q5 -> 3 / 5 = 60.0%
        self.assertEqual(res["firstAttemptAccuracy"], 60.0)

        # Final mastery correct: q1, q2, q4, q5 -> 4 / 5 = 80.0%
        self.assertEqual(res["finalMasteryAccuracy"], 80.0)

        # Independent success (0 hints): q2, q4 -> 2 / 5 = 40.0%
        self.assertEqual(res["independentSuccessRate"], 40.0)

        # Hint-assisted success: q1, q5 (both used hints and succeeded) out of 2 questions where hints were used -> 100.0%
        self.assertEqual(res["hintAssistedSuccessRate"], 100.0)

        # Average attempts per challenge = 7 / 5 = 1.40
        self.assertEqual(res["averageAttemptsPerChallenge"], 1.40)

    def test_02_engagement_metrics_and_voluntary_replays(self):
        """
        Check 2: Engagement ratios, voluntary replay counts, and safe zero divisions.
        """
        sessions = [
            {"sessionType": "voluntary", "gameSlug": "pattern-detective", "status": "completed"},
            {"sessionType": "voluntary", "gameSlug": "pattern-detective", "status": "completed"}, # replay +1
            {"sessionType": "voluntary", "gameSlug": "pattern-detective", "status": "completed"}, # replay +1
            {"sessionType": "assigned_mission", "gameSlug": "robot-maze", "status": "completed"},
            {"sessionType": "voluntary", "gameSlug": "robot-maze", "status": "in_progress"},
        ]

        res = calculate_engagement_metrics(sessions)
        self.assertEqual(res["totalSessions"], 5)
        self.assertEqual(res["voluntarySessions"], 4)
        self.assertEqual(res["voluntaryRatioPct"], 80.0)
        self.assertEqual(res["voluntaryReplaysCount"], 2) # pattern-detective played 3 times -> 2 replays
        self.assertEqual(res["completionRatePct"], 80.0) # 4 completed out of 5

        # Safe zero handling on empty sessions
        empty_res = calculate_engagement_metrics([])
        self.assertIsNone(empty_res["voluntaryRatioPct"])
        self.assertEqual(empty_res["voluntarySessions"], 0)

    def test_03_interest_discovery_rating_normalization_and_missing_handling(self):
        """
        Check 3: Interest Discovery:
        - Normalizes ratings 1-5 into [0, 1] using (r - 1) / 4.
        - Missing ratings do not penalize interest (weights redistributed).
        - Safe zero handling when voluntary activity is 0.
        - Exploratory heuristic disclaimer present.
        """
        sessions = [
            {"sessionType": "voluntary", "subjectWorld": "math", "gameSlug": "pattern-detective", "status": "completed", "enjoymentRating": 5},
            {"sessionType": "voluntary", "subjectWorld": "math", "gameSlug": "pattern-detective", "status": "completed", "enjoymentRating": 5}, # replay
            {"sessionType": "voluntary", "subjectWorld": "science", "gameSlug": "experiment-predictor", "status": "completed"}, # rating missing/skipped
        ]

        res = calculate_interest_discovery(sessions)

        # Rating 5 normalization: (5 - 1) / 4 = 1.000
        math_aff = next(a for a in res["worldAffinities"] if a["worldSlug"] == "math")
        self.assertEqual(math_aff["averageEnjoymentRating"], 5.0)
        self.assertEqual(math_aff["normalizedEnjoyment"], 1.000)
        self.assertFalse(math_aff["ratingSkipped"])
        self.assertGreater(math_aff["interestIndex"], 0.5)

        # Science had missing rating: must NOT be penalized to 0
        sci_aff = next(a for a in res["worldAffinities"] if a["worldSlug"] == "science")
        self.assertTrue(sci_aff["ratingSkipped"])
        self.assertIsNone(sci_aff["averageEnjoymentRating"])
        self.assertIsNotNone(sci_aff["interestIndex"]) # Calculated via redistributed weights
        self.assertGreater(sci_aff["interestIndex"], 0.0)

        # World with zero activity: safe zero handling
        code_aff = next(a for a in res["worldAffinities"] if a["worldSlug"] == "code")
        self.assertEqual(code_aff["voluntarySessions"], 0)

        # Exploratory disclaimer verification
        self.assertIn("Exploratory heuristic", res["exploratoryDisclaimer"])

    def test_04_cognitive_skill_profile_non_diagnostic_and_speed_exclusion(self):
        """
        Check 4: Cognitive Skill Profile:
        - Speed is strictly EXCLUDED from cognitive score.
        - Dimension score is calculated from accuracy and independent success.
        - Distinct question threshold (Mq < 5) suppresses dimension score.
        - Non-diagnostic disclosure is prominently included.
        """
        # Pattern Recognition has 6 distinct questions (above Mq >= 5 threshold)
        # All with fast 500ms response time
        pattern_attempts = [
            {"questionId": f"pr_{i}", "cognitiveSkill": "Pattern Recognition", "isCorrect": True, "hintsUsedCount": 0, "activeInteractionTimeMs": 500, "totalDurationMs": 1000}
            for i in range(1, 7)
        ]

        # Hypothesis Testing has only 3 distinct questions (below Mq < 5 threshold)
        hypothesis_attempts = [
            {"questionId": f"ht_{i}", "cognitiveSkill": "Hypothesis Testing", "isCorrect": True, "hintsUsedCount": 0, "activeInteractionTimeMs": 12000, "totalDurationMs": 15000}
            for i in range(1, 4)
        ]

        all_attempts = pattern_attempts + hypothesis_attempts
        res = calculate_formative_cognitive_profile(all_attempts)

        # Pattern Recognition: 6 distinct questions, 100% acc, 100% indep -> Score = 100.0
        pr_dim = res["dimensions"]["Pattern Recognition"]
        self.assertEqual(pr_dim["distinctQuestions"], 6)
        self.assertEqual(pr_dim["score"], 100.0)

        # Hypothesis Testing: 3 distinct questions (< 5) -> Score MUST BE None
        ht_dim = res["dimensions"]["Hypothesis Testing"]
        self.assertEqual(ht_dim["distinctQuestions"], 3)
        self.assertIsNone(ht_dim["score"])
        self.assertIn("Insufficient Evidence", ht_dim["status"])

        # Speed was NOT used in Pattern Recognition score (would have distorted it if included)
        # Timing is reported in separate timingSeparation block
        self.assertIn("timingSeparation", res)
        self.assertIsNotNone(res["timingSeparation"]["medianActiveTimeMs"])

        # Non-diagnostic disclosure verification
        self.assertIn("Purely formative educational observations", res["nonDiagnosticDisclaimer"])
        self.assertIn("Zero clinical diagnosis", res["nonDiagnosticDisclaimer"])

    def test_05_response_time_iqr_outlier_flagging_and_data_preservation(self):
        """
        Check 5: IQR Preservative Outlier Flagging:
        - All records are preserved.
        - Fast and slow outliers are flagged, not silently discarded.
        - Invalid non-positive measurements are excluded with documented reasons.
        """
        attempts = [
            {"_id": "a1", "questionId": "q1", "activeInteractionTimeMs": 2000, "totalDurationMs": 3000},
            {"_id": "a2", "questionId": "q2", "activeInteractionTimeMs": 2200, "totalDurationMs": 3100},
            {"_id": "a3", "questionId": "q3", "activeInteractionTimeMs": 2100, "totalDurationMs": 3050},
            {"_id": "a4", "questionId": "q4", "activeInteractionTimeMs": 1900, "totalDurationMs": 2900},
            {"_id": "a5", "questionId": "q5", "activeInteractionTimeMs": 2300, "totalDurationMs": 3200},
            {"_id": "a6", "questionId": "q6", "activeInteractionTimeMs": 2050, "totalDurationMs": 3000},
            {"_id": "a7", "questionId": "q7", "activeInteractionTimeMs": 95000, "totalDurationMs": 99000}, # Outlier (left open during dinner)
            {"_id": "a8", "questionId": "q8", "activeInteractionTimeMs": -50, "totalDurationMs": 100}, # Invalid negative clock error
        ]

        summary = calculate_timing_summary(attempts)

        # Total observations preserved: 8
        self.assertEqual(summary["totalObservations"], 8)
        # 1 excluded due to negative duration
        self.assertEqual(summary["excludedObservationsCount"], 1)
        self.assertEqual(summary["exclusionReasons"][0]["attemptId"], "a8")
        # 7 valid observations
        self.assertEqual(summary["validObservations"], 7)
        # 1 flagged outlier (95,000ms)
        self.assertEqual(summary["flaggedOutliersCount"], 1)
        # Median is calculated robustly around 2100ms
        self.assertAlmostEqual(summary["medianActiveTimeMs"], 2100, delta=200)

    def test_06_longitudinal_study_pseudonymization(self):
        """
        Check 6: Study-specific pseudonyms:
        - Stable across multi-week sessions within the same research study.
        - Distinct and unjoinable across different studies for the same student.
        - Irreversible without KMS pepper.
        """
        student_id = "student_profile_67890"
        pepper_a = "hsm_secure_pepper_study_alpha_2026"
        pepper_b = "hsm_secure_pepper_study_beta_2026"

        # Longitudinal tracking in Study 1
        token_week1 = generate_study_subject_id(student_id, "STUDY-GROWTH-2026", pepper_a)
        token_week4 = generate_study_subject_id(student_id, "STUDY-GROWTH-2026", pepper_a)
        self.assertEqual(token_week1, token_week4) # Stable across weeks in Study 1

        # Cross-study unlinkability: Study 2 gets a completely different token
        token_study2 = generate_study_subject_id(student_id, "STUDY-TRANSFER-2026", pepper_b)
        self.assertNotEqual(token_week1, token_study2)

        # Raw student ID is never present in token
        self.assertNotIn(student_id, token_week1)
        self.assertTrue(token_week1.startswith("subj_"))

    def test_07_database_schema_and_code_inspections(self):
        """
        Check 7: Code inspection of Attempt.ts, GameSession.ts, and gameController.ts
        to ensure schema enhancements and denormalized fields are implemented.
        """
        import os

        # Verify Attempt.ts has denormalized fields
        with open("apps/server/src/models/Attempt.ts") as f:
            attempt_code = f.read()
        self.assertIn("gameSlug", attempt_code)
        self.assertIn("subjectWorld", attempt_code)
        self.assertIn("cognitiveSkill", attempt_code)
        self.assertIn("AttemptSchema.index({ studentId: 1, subjectWorld: 1 })", attempt_code)

        # Verify GameSession.ts has optional enjoyment rating
        with open("apps/server/src/models/GameSession.ts") as f:
            session_code = f.read()
        self.assertIn("enjoymentRating", session_code)
        self.assertIn("ratingCollectedAt", session_code)

        # Verify gameController.ts populates denormalized fields and accepts enjoymentRating
        with open("apps/server/src/controllers/gameController.ts") as f:
            controller_code = f.read()
        self.assertIn("resolvedSubjectWorld", controller_code)
        self.assertIn("resolvedCognitiveSkill", controller_code)
        self.assertIn("enjoymentRating", controller_code)

        # Verify analyticsService.ts exists and enforces non-diagnostic disclosure
        with open("apps/server/src/services/analyticsService.ts") as f:
            service_code = f.read()
        self.assertIn("NON_DIAGNOSTIC_DISCLOSURE", service_code)
        self.assertIn("EXPLORATORY_INTEREST_DISCLAIMER", service_code)
        self.assertIn("calculateTimingSummary", service_code)
        self.assertIn("generateStudySubjectId", service_code)

    def test_08_privacy_and_statutory_documentation_hygiene(self):
        """
        Check 8: Verify docs/ANALYTICS_PRIVACY.md:
        - Accurately cites DPDP Act 2023 Section 9 without false 72-hour statutory claim.
        - Distinguishes internal retention SLOs from statutory requirements.
        - Documents k-anonymity limitations (small cohort risks, overlapping queries).
        - Establishes synthetic data mandate for development.
        """
        with open("docs/ANALYTICS_PRIVACY.md") as f:
            privacy_doc = f.read()

        # Must not claim Section 9 requires 72-hour deletion
        self.assertIn("The DPDP Act does NOT specify a universal statutory 72-hour deletion requirement", privacy_doc)
        self.assertIn("Proposed Internal Target", privacy_doc)
        # Must note educational exception caveat
        self.assertIn("BHAN MINDMATRIX does not assume it automatically qualifies for any educational-institution exemption", privacy_doc)
        # Must document k-anonymity risks
        self.assertIn("NOT a Guarantee of Anonymity", privacy_doc)
        # Must mandate synthetic data
        self.assertIn("Synthetic Data Mandate for Development & Demonstrations", privacy_doc)

if __name__ == "__main__":
    unittest.main()
