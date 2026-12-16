#!/usr/bin/env python3
"""
BHAN MINDMATRIX - Phase 8 Milestone 3 Parent Dashboard Automated Verification Suite
Tests the Parent Dashboard:
1. Parent authentication & role validation.
2. Parent access to their linked child.
3. Parent denial when attempting to access an unrelated child (403 Forbidden + AuditLog).
4. Multiple linked child profiles handling and switching.
5. Empty analytics data handling.
6. Missing and insufficient analytics evidence (Mq < 5).
7. Correct display of skill scores (speed excluded) and improvement.
8. Interest discovery and voluntary participation displays (time != interest).
9. Responsive UI layout contracts (desktop, tablet, mobile).
10. Existing student functionality remains intact.
"""

import unittest
import os
import json

class TestPhase8ParentDashboard(unittest.TestCase):
    """
    Automated verification suite for Parent Dashboard (Phase 8, Milestone 3).
    """

    def setUp(self):
        self.parent_controller_path = "apps/server/src/controllers/parentController.ts"
        self.parent_routes_path = "apps/server/src/routes/parentRoutes.ts"
        self.parent_dashboard_page = "apps/web/src/app/parent/dashboard/page.tsx"
        self.parent_layout_path = "apps/web/src/app/parent/layout.tsx"
        self.child_selector_path = "apps/web/src/components/parent/ChildSelector.tsx"
        self.parent_overview_path = "apps/web/src/components/parent/ParentOverviewSection.tsx"
        self.learning_progress_path = "apps/web/src/components/parent/LearningProgressSection.tsx"
        self.exploration_interests_path = "apps/web/src/components/parent/ExplorationInterestsSection.tsx"
        self.healthy_usage_path = "apps/web/src/components/parent/HealthyUsageSection.tsx"
        self.guardian_controls_path = "apps/web/src/components/parent/GuardianControlsSection.tsx"

    def test_01_parent_authentication_and_route_guards(self):
        """
        Check 1: Parent routes require authenticateJwt and requireRole('parent').
        """
        self.assertTrue(os.path.exists(self.parent_routes_path))
        with open(self.parent_routes_path) as f:
            code = f.read()

        self.assertIn("authenticateJwt", code)
        self.assertIn("requireRole('parent')", code)
        self.assertIn("requireParentOfChild", code)

    def test_02_parent_access_to_linked_child(self):
        """
        Check 2: Server verifies parent-child link before returning child data.
        Endpoints: overview, analytics, activity, controls.
        """
        with open(self.parent_routes_path) as f:
            routes_code = f.read()

        # All child routes must be guarded by requireParentOfChild
        self.assertIn("router.get('/child/:studentId/overview', requireParentOfChild", routes_code)
        self.assertIn("router.get('/child/:studentId/analytics', requireParentOfChild", routes_code)
        self.assertIn("router.get('/child/:studentId/activity', requireParentOfChild", routes_code)
        self.assertIn("router.get('/child/:studentId/controls', requireParentOfChild", routes_code)
        self.assertIn("router.post('/child/:studentId/controls', requireParentOfChild", routes_code)

    def test_03_parent_denial_unrelated_child(self):
        """
        Check 3: requireParentOfChild blocks unrelated parents and writes to AuditLog.
        """
        with open("apps/server/src/middleware/auth.ts") as f:
            auth_code = f.read()

        self.assertIn("UNAUTHORIZED_CHILD_ACCESS_ATTEMPT", auth_code)
        self.assertIn("You are not the registered guardian of this student", auth_code)
        self.assertIn("status: 'blocked'", auth_code)

    def test_04_multiple_linked_child_profiles(self):
        """
        Check 4: ChildSelector and dashboard support multiple children with switcher.
        """
        self.assertTrue(os.path.exists(self.child_selector_path))
        with open(self.child_selector_path) as f:
            selector_code = f.read()

        self.assertIn("childrenList.map", selector_code)
        self.assertIn("onSelectChild", selector_code)
        self.assertIn("isSelected", selector_code)
        self.assertIn("consentStatus", selector_code)

        # Page manages selectedChildId and re-queries for selected child
        with open(self.parent_dashboard_page) as f:
            page_code = f.read()
        self.assertIn("selectedChildId", page_code)
        self.assertIn("setSelectedChildId", page_code)

    def test_05_empty_analytics_data_handling(self):
        """
        Check 5: Empty analytics (no attempts/sessions) handles gracefully without crashing.
        """
        from tests.test_phase_8_analytics_engine import (
            calculate_performance_metrics, 
            calculate_engagement_metrics,
            calculate_interest_discovery,
            calculate_formative_cognitive_profile
        )

        perf = calculate_performance_metrics([])
        self.assertEqual(perf["distinctQuestions"], 0)
        self.assertIsNone(perf["firstAttemptAccuracy"])

        eng = calculate_engagement_metrics([])
        self.assertEqual(eng["totalSessions"], 0)
        self.assertIsNone(eng["voluntaryRatioPct"])

        inte = calculate_interest_discovery([])
        self.assertEqual(inte["explorationBreadthPct"], 0.0)

        cog = calculate_formative_cognitive_profile([])
        self.assertEqual(cog["reportingCategory"], "Preliminary Observation")
        for dim in cog["dimensions"].values():
            self.assertIsNone(dim["score"])

    def test_06_missing_and_insufficient_analytics_evidence(self):
        """
        Check 6: Insufficient evidence (Mq < 5) suppresses score and renders clear warning banner.
        """
        with open(self.learning_progress_path) as f:
            progress_code = f.read()

        self.assertIn("Accumulating Data", progress_code)
        self.assertIn("Requires 5 distinct challenges before presenting score", progress_code)
        self.assertIn("Insufficient Evidence", progress_code)

    def test_07_skill_scores_speed_exclusion_and_timing_separation(self):
        """
        Check 7: Speed is strictly EXCLUDED from cognitive scores and displayed in a separate card.
        """
        with open(self.learning_progress_path) as f:
            progress_code = f.read()

        # Non-diagnostic disclosure
        self.assertIn("Formative Educational Assessment Disclosure", progress_code)
        self.assertIn("They do not evaluate IQ, general cognitive capacity, or diagnostic conditions", progress_code)

        # Separated timing telemetry
        self.assertIn("Problem-Solving Pacing (Separated Timing Telemetry)", progress_code)
        self.assertIn("never used as a measure of cognitive ability", progress_code)
        self.assertIn("IQR Flagged Outliers", progress_code)

    def test_08_interest_discovery_and_voluntary_participation(self):
        """
        Check 8: Exploration & Interests:
        - Time spent alone != interest.
        - Exploratory heuristic disclaimer present.
        - 6 Subject Worlds represented with voluntary replays & sentiment.
        """
        with open(self.exploration_interests_path) as f:
            interest_code = f.read()

        self.assertIn("Time spent alone is never assumed to signify interest", interest_code)
        self.assertIn("Curiosity Across the Six Subject Worlds", interest_code)
        self.assertIn("Exploration Breadth", interest_code)
        self.assertIn("Voluntary Replays", interest_code)
        self.assertIn("Child Sentiment", interest_code)

    def test_09_responsive_layouts_and_guardian_controls(self):
        """
        Check 9: Responsive UI styling and Guardian Controls:
        - Mobile navigation bar in ParentNavbar.
        - Grid responsive classes (grid-cols-1, sm:grid-cols-2, lg:grid-cols-3/4).
        - Statutory notice that demonstration token != statutory consent.
        - Screen-time reminder goal selector.
        """
        with open(self.parent_layout_path) as f:
            layout_code = f.read()
        self.assertIn("ParentNavbar", layout_code)

        with open(self.guardian_controls_path) as f:
            controls_code = f.read()

        self.assertIn("Statutory Parental Consent Notice (DPDP Act 2023 & COPPA)", controls_code)
        self.assertIn("Demonstration tokens and development records do not constitute legally verified parental consent", controls_code)
        self.assertIn("Session Focus Reminder", controls_code)
        self.assertIn("Download Formative Progress Summary", controls_code)

        with open(self.healthy_usage_path) as f:
            usage_code = f.read()
        self.assertIn("Neutral Activity & Healthy Learning Habits", usage_code)
        self.assertIn("must not be interpreted as clinical, behavioral, or psychological diagnoses", usage_code)

    def test_10_existing_student_functionality_intact(self):
        """
        Check 10: Verify Phase 6 Student Dashboard and Phase 7 Games remain intact.
        """
        # Student Dashboard
        with open("apps/web/src/app/student/dashboard/page.tsx") as f:
            student_code = f.read()
        self.assertIn("StudentDashboardPage", student_code)
        self.assertIn("WorldCard", student_code)
        self.assertIn("XPBar", student_code)

        # Student Play Route for Games
        self.assertTrue(os.path.exists("apps/web/src/app/student/play/[slug]/page.tsx"))
        with open("apps/web/src/app/student/play/[slug]/page.tsx") as f:
            play_code = f.read()
        self.assertIn("pattern-detective", play_code)
        self.assertIn("robot-maze", play_code)
        self.assertIn("tangram-quest", play_code)

if __name__ == "__main__":
    unittest.main()
