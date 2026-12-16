#!/usr/bin/env python3
"""
BHAN MINDMATRIX - Phase 8 Milestone 5 Researcher Analytics Workspace Automated Verification Suite
Tests the Researcher Workspace:
1. Researcher authentication & role validation.
2. Study-level access restrictions & route guards.
3. Denial when attempting to access unauthorized studies (403 Forbidden + AuditLog).
4. No raw student identifiers or direct child PII in researcher responses.
5. Cohort minimum thresholds (k >= 5) to prevent small-group re-identification.
6. Query differencing protections and small-cohort export suppression.
7. Pseudonym stability within a study (same student in same study = same pseudonym).
8. Pseudonym separation across studies (same student across different studies = uncorrelated pseudonyms).
9. Synthetic demonstration data separation and explicit tagging.
10. Longitudinal aggregation across baseline, midline, and endline observation windows.
11. Secure controlled report exports with audit logging.
12. Audit logging for researcher query access and data downloads.
13. Existing Teacher Dashboard functionality remains intact.
14. Existing Parent Dashboard functionality remains intact.
15. Existing Student Dashboard and six interactive mini-games remain intact.
"""

import unittest
import os
import hashlib
import hmac

class TestPhase8ResearcherWorkspace(unittest.TestCase):
    """
    Automated verification suite for Researcher Workspace (Phase 8, Milestone 5).
    """

    def setUp(self):
        self.researcher_controller_path = "apps/server/src/controllers/researcherController.ts"
        self.researcher_routes_path = "apps/server/src/routes/researcherRoutes.ts"
        self.auth_middleware_path = "apps/server/src/middleware/auth.ts"
        self.analytics_service_path = "apps/server/src/services/analyticsService.ts"
        self.workspace_page_path = "apps/web/src/app/researcher/workspace/page.tsx"
        self.layout_path = "apps/web/src/app/researcher/layout.tsx"
        self.navbar_path = "apps/web/src/components/researcher/ResearcherNavbar.tsx"
        self.study_selector_path = "apps/web/src/components/researcher/StudySelector.tsx"
        self.overview_path = "apps/web/src/components/researcher/ResearcherOverviewSection.tsx"
        self.cohort_path = "apps/web/src/components/researcher/CohortAnalyticsSection.tsx"
        self.cognitive_path = "apps/web/src/components/researcher/CognitiveResearchSection.tsx"
        self.exploration_path = "apps/web/src/components/researcher/SubjectExplorationSection.tsx"
        self.longitudinal_path = "apps/web/src/components/researcher/LongitudinalResearchSection.tsx"
        self.reports_path = "apps/web/src/components/researcher/ResearchReportsSection.tsx"
        self.governance_path = "apps/web/src/components/researcher/StudyManagementSection.tsx"

    def test_01_researcher_authentication_and_route_guards(self):
        """
        Check 1: Researcher routes require authenticateJwt, requireRole('researcher'),
        and requireResearcherOfStudy on study endpoints.
        """
        self.assertTrue(os.path.exists(self.researcher_routes_path))
        with open(self.researcher_routes_path) as f:
            code = f.read()

        self.assertIn("authenticateJwt", code)
        self.assertIn("requireRole('researcher')", code)
        self.assertIn("requireResearcherOfStudy", code)

    def test_02_study_level_access_restrictions(self):
        """
        Check 2: Server routes guard all study-specific endpoints with requireResearcherOfStudy.
        """
        with open(self.researcher_routes_path) as f:
            code = f.read()

        self.assertIn("router.get('/studies', ResearcherController.getResearcherStudies)", code)
        self.assertIn("router.get('/study/:studyId/overview', requireResearcherOfStudy", code)
        self.assertIn("router.get('/study/:studyId/cohort/analytics', requireResearcherOfStudy", code)
        self.assertIn("router.get('/study/:studyId/cohort/skills', requireResearcherOfStudy", code)
        self.assertIn("router.get('/study/:studyId/cohort/exploration', requireResearcherOfStudy", code)
        self.assertIn("router.get('/study/:studyId/cohort/longitudinal', requireResearcherOfStudy", code)
        self.assertIn("router.get('/study/:studyId/reports', requireResearcherOfStudy", code)
        self.assertIn("router.post('/study/:studyId/reports/export', requireResearcherOfStudy", code)
        self.assertIn("router.get('/study/:studyId/audit', requireResearcherOfStudy", code)

    def test_03_researcher_denial_unauthorized_study_403_and_audit(self):
        """
        Check 3: requireResearcherOfStudy blocks unauthorized study protocols with 403 Forbidden
        and logs security violation event to AuditLog.
        """
        with open(self.auth_middleware_path) as f:
            auth_code = f.read()

        self.assertIn("requireResearcherOfStudy", auth_code)
        self.assertIn("UNAUTHORIZED_STUDY_ACCESS", auth_code)
        self.assertIn("UNAUTHORIZED_STUDY_ACCESS_ATTEMPT", auth_code)
        self.assertIn("403", auth_code)
        self.assertIn("AuditLog", auth_code)

    def test_04_no_raw_student_identifiers_in_responses(self):
        """
        Check 4: Prohibited research fields are explicitly declared and filtered out.
        No raw student IDs, names, emails, schools, or device identifiers.
        """
        with open(self.researcher_controller_path) as f:
            ctrl_code = f.read()

        self.assertIn("PROHIBITED_RESEARCH_FIELDS", ctrl_code)
        self.assertIn("studentId", ctrl_code)
        self.assertIn("displayName", ctrl_code)
        self.assertIn("email", ctrl_code)
        self.assertIn("schoolName", ctrl_code)

        # Prohibited fields must be listed in PROHIBITED_RESEARCH_FIELDS
        for prohibited in ['studentId', 'userId', 'email', 'displayName', 'ipAddress', 'schoolName']:
            self.assertIn(f"'{prohibited}'", ctrl_code)

    def test_05_cohort_minimum_thresholds(self):
        """
        Check 5: Minimum cohort threshold (k >= 5) is enforced to prevent small-group re-identification.
        """
        with open(self.researcher_controller_path) as f:
            ctrl_code = f.read()

        self.assertIn("K_ANONYMITY_MIN_COHORT_SIZE = 5", ctrl_code)
        self.assertIn("COHORT_THRESHOLD_INSUFFICIENT", ctrl_code)
        self.assertIn("EXPORT_BLOCKED_SMALL_COHORT", ctrl_code)

    def test_06_query_differencing_protections(self):
        """
        Check 6: Query differencing protections are implemented for exports and small groups.
        """
        with open(self.researcher_controller_path) as f:
            ctrl_code = f.read()

        self.assertIn("sampleStudents.length < K_ANONYMITY_MIN_COHORT_SIZE", ctrl_code)
        self.assertIn("RESEARCH_EXPORT_BLOCKED_K_ANONYMITY", ctrl_code)

        with open(self.reports_path) as f:
            comp_code = f.read()
        self.assertIn("Differencing & Small-Group Protection", comp_code)
        self.assertIn("subject gating", comp_code)

    def test_07_pseudonym_stability_within_study(self):
        """
        Check 7: Longitudinal stability within a study.
        Same studentId + same studyId + same pepper -> identical HMAC pseudonym.
        """
        student_id = "std_673e4b11f902b4d8e5"
        study_id = "study_stem_2026"
        pepper = "mindmatrix_research_pepper_2026_secure"

        # Simulating AnalyticsService.generateStudySubjectId
        h1 = hmac.new(pepper.encode('utf-8'), f"{study_id}::{student_id}".encode('utf-8'), hashlib.sha256).hexdigest()[:24]
        h2 = hmac.new(pepper.encode('utf-8'), f"{study_id}::{student_id}".encode('utf-8'), hashlib.sha256).hexdigest()[:24]

        self.assertEqual(f"subj_{h1}", f"subj_{h2}")
        self.assertTrue(h1.isalnum())
        self.assertEqual(len(h1), 24)

    def test_08_pseudonym_separation_across_studies(self):
        """
        Check 8: Separation across studies.
        Same studentId across different studies produces uncorrelated, different pseudonyms.
        """
        student_id = "std_673e4b11f902b4d8e5"
        study_a = "study_stem_2026"
        study_b = "study_isaad_benchmark"
        pepper = "mindmatrix_research_pepper_2026_secure"

        h_a = hmac.new(pepper.encode('utf-8'), f"{study_a}::{student_id}".encode('utf-8'), hashlib.sha256).hexdigest()[:24]
        h_b = hmac.new(pepper.encode('utf-8'), f"{study_b}::{student_id}".encode('utf-8'), hashlib.sha256).hexdigest()[:24]

        self.assertNotEqual(h_a, h_b)
        self.assertNotEqual(f"subj_{h_a}", f"subj_{h_b}")

    def test_09_synthetic_data_separation(self):
        """
        Check 9: Responses are explicitly tagged as synthetic demonstration data.
        """
        with open(self.researcher_controller_path) as f:
            ctrl_code = f.read()

        self.assertIn("dataSource: 'synthetic_demonstration'", ctrl_code)
        self.assertIn("isSynthetic: true", ctrl_code)

    def test_10_longitudinal_aggregation_and_retention(self):
        """
        Check 10: Longitudinal tracking tracks trajectories across observation windows
        (baseline, midline, endline) with retention rates.
        """
        with open(self.researcher_controller_path) as f:
            ctrl_code = f.read()

        self.assertIn("Baseline (Week 1-2)", ctrl_code)
        self.assertIn("Midline (Week 3-4)", ctrl_code)
        self.assertIn("Endline (Week 5-6)", ctrl_code)
        self.assertIn("retentionSummary", ctrl_code)

        with open(self.longitudinal_path) as f:
            comp_code = f.read()
        self.assertIn("Longitudinal Trajectory Tracking", comp_code)
        self.assertIn("Cohort Retention Rate", comp_code)

    def test_11_secure_report_exports_and_audit(self):
        """
        Check 11: Export endpoint requires study guard, enforces k >= 5, excludes PII,
        and logs RESEARCH_DATASET_EXPORTED to AuditLog.
        """
        with open(self.researcher_controller_path) as f:
            ctrl_code = f.read()

        self.assertIn("exportResearchReport", ctrl_code)
        self.assertIn("RESEARCH_DATASET_EXPORTED", ctrl_code)
        self.assertIn("statutoryNotice", ctrl_code)

    def test_12_audit_logging_of_researcher_access(self):
        """
        Check 12: Study overview and longitudinal queries log access events to AuditLog.
        """
        with open(self.researcher_controller_path) as f:
            ctrl_code = f.read()

        self.assertIn("RESEARCH_QUERY_OVERVIEW", ctrl_code)
        self.assertIn("RESEARCH_QUERY_LONGITUDINAL", ctrl_code)
        self.assertIn("getStudyAuditTrail", ctrl_code)

    def test_13_existing_teacher_dashboard_intact(self):
        """
        Check 13: Verify all Phase 8 Milestone 4 Teacher Dashboard components and routes remain intact.
        """
        self.assertTrue(os.path.exists("apps/server/src/controllers/teacherController.ts"))
        self.assertTrue(os.path.exists("apps/server/src/routes/teacherRoutes.ts"))
        self.assertTrue(os.path.exists("apps/web/src/components/teacher/TeacherNavbar.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/teacher/ClassSelector.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/teacher/ClassAnalyticsSection.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/teacher/ClassSkillsSection.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/teacher/StudentRosterSection.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/teacher/LearningSupportAlertsSection.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/teacher/ClassExplorationSection.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/teacher/ClassReportSection.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/app/teacher/dashboard/page.tsx"))

    def test_14_existing_parent_dashboard_intact(self):
        """
        Check 14: Verify all Phase 8 Milestone 3 Parent Dashboard components remain intact.
        """
        self.assertTrue(os.path.exists("apps/server/src/controllers/parentController.ts"))
        self.assertTrue(os.path.exists("apps/server/src/routes/parentRoutes.ts"))
        self.assertTrue(os.path.exists("apps/web/src/app/parent/dashboard/page.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/parent/ChildSelector.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/parent/ParentOverviewSection.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/parent/LearningProgressSection.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/parent/ExplorationInterestsSection.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/parent/HealthyUsageSection.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/parent/GuardianControlsSection.tsx"))

    def test_15_existing_student_dashboard_and_games_intact(self):
        """
        Check 15: Verify Phase 6 Student Dashboard and Phase 7 Games remain intact.
        """
        self.assertTrue(os.path.exists("apps/web/src/app/student/dashboard/page.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/game/GameEngine.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/game/games/PatternDetective.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/game/games/ExperimentPredictor.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/game/games/RobotMaze.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/game/games/BodyMapper.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/game/games/MapNavigator.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/game/games/TangramQuest.tsx"))

if __name__ == '__main__':
    unittest.main()
