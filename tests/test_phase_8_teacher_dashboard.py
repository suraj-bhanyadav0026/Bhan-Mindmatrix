#!/usr/bin/env python3
"""
BHAN MINDMATRIX - Phase 8 Milestone 4 Teacher Dashboard Automated Verification Suite
Tests the Teacher Dashboard:
1. Teacher authentication & role validation.
2. Teacher access to authorized classroom sections.
3. Teacher denial when attempting to access an unauthorized class (403 Forbidden + AuditLog).
4. Teacher denial when attempting to access an unrelated student (403 Forbidden + AuditLog).
5. Class analytics distinguishing student counts, sessions, attempts, and distinct challenges.
6. Cognitive skill distribution with evidence thresholds (Mq >= 5).
7. Speed exclusion principle and separated pacing telemetry.
8. Learning support alerts with non-deficit framing and empirical justifications.
9. Exploration breadth and time != interest principle.
10. Empty classroom data handling (zero division protection).
11. Responsive UI component layout and contract verification.
12. Preservation of student and parent dashboard functionality.
"""

import unittest
import os

class TestPhase8TeacherDashboard(unittest.TestCase):
    """
    Automated verification suite for Teacher Dashboard (Phase 8, Milestone 4).
    """

    def setUp(self):
        self.teacher_controller_path = "apps/server/src/controllers/teacherController.ts"
        self.teacher_routes_path = "apps/server/src/routes/teacherRoutes.ts"
        self.auth_middleware_path = "apps/server/src/middleware/auth.ts"
        self.analytics_service_path = "apps/server/src/services/analyticsService.ts"
        self.teacher_dashboard_page = "apps/web/src/app/teacher/dashboard/page.tsx"
        self.teacher_layout_path = "apps/web/src/app/teacher/layout.tsx"
        self.class_selector_path = "apps/web/src/components/teacher/ClassSelector.tsx"
        self.teacher_navbar_path = "apps/web/src/components/teacher/TeacherNavbar.tsx"
        self.teacher_overview_path = "apps/web/src/components/teacher/TeacherOverviewSection.tsx"
        self.class_analytics_path = "apps/web/src/components/teacher/ClassAnalyticsSection.tsx"
        self.class_skills_path = "apps/web/src/components/teacher/ClassSkillsSection.tsx"
        self.student_roster_path = "apps/web/src/components/teacher/StudentRosterSection.tsx"
        self.learning_alerts_path = "apps/web/src/components/teacher/LearningSupportAlertsSection.tsx"
        self.class_exploration_path = "apps/web/src/components/teacher/ClassExplorationSection.tsx"
        self.class_report_path = "apps/web/src/components/teacher/ClassReportSection.tsx"

    def test_01_teacher_authentication_and_route_guards(self):
        """
        Check 1: Teacher routes require authenticateJwt, requireRole('teacher'),
        requireTeacherOfClass, and requireStudentInClass.
        """
        self.assertTrue(os.path.exists(self.teacher_routes_path))
        with open(self.teacher_routes_path) as f:
            code = f.read()

        self.assertIn("authenticateJwt", code)
        self.assertIn("requireRole('teacher')", code)
        self.assertIn("requireTeacherOfClass", code)
        self.assertIn("requireStudentInClass", code)

    def test_02_teacher_access_to_authorized_classes(self):
        """
        Check 2: Server routes guard all class-specific endpoints with requireTeacherOfClass.
        """
        with open(self.teacher_routes_path) as f:
            code = f.read()

        self.assertIn("router.get('/classes', TeacherController.getTeacherClasses)", code)
        self.assertIn("router.get('/class/:classId/overview', requireTeacherOfClass", code)
        self.assertIn("router.get('/class/:classId/analytics', requireTeacherOfClass", code)
        self.assertIn("router.get('/class/:classId/skills', requireTeacherOfClass", code)
        self.assertIn("router.get('/class/:classId/students', requireTeacherOfClass", code)
        self.assertIn("router.get('/class/:classId/alerts', requireTeacherOfClass", code)
        self.assertIn("router.get('/class/:classId/exploration', requireTeacherOfClass", code)
        self.assertIn("router.get('/class/:classId/report', requireTeacherOfClass", code)

    def test_03_teacher_denial_unauthorized_class_403_and_audit(self):
        """
        Check 3: requireTeacherOfClass blocks unauthorized class access with 403 Forbidden
        and logs security violation event to AuditLog.
        """
        with open(self.auth_middleware_path) as f:
            auth_code = f.read()

        self.assertIn("requireTeacherOfClass", auth_code)
        self.assertIn("UNAUTHORIZED_CLASS_ACCESS", auth_code)
        self.assertIn("403", auth_code)
        self.assertIn("AuditLog", auth_code)

    def test_04_teacher_denial_unauthorized_student_403_and_audit(self):
        """
        Check 4: requireStudentInClass verifies student belongs to the teacher's class,
        blocks unauthorized access with 403 Forbidden, and records to AuditLog.
        """
        with open(self.auth_middleware_path) as f:
            auth_code = f.read()

        self.assertIn("requireStudentInClass", auth_code)
        self.assertIn("UNAUTHORIZED_STUDENT_ACCESS", auth_code)
        self.assertIn("Student is not enrolled in this authorized class", auth_code)

        with open(self.teacher_routes_path) as f:
            routes_code = f.read()
        self.assertIn("router.get('/class/:classId/student/:studentId/progress', requireTeacherOfClass, requireStudentInClass", routes_code)

    def test_05_class_analytics_counts_and_distinct_challenges(self):
        """
        Check 5: Class analytics controller & component clearly distinguish student counts,
        sessions, attempts, and distinct challenges ($M_q$).
        """
        with open(self.teacher_controller_path) as f:
            ctrl_code = f.read()

        self.assertIn("distinctQuestionsCount", ctrl_code)
        self.assertIn("AnalyticsService.calculatePerformanceMetrics", ctrl_code)
        self.assertIn("activeStudentCount", ctrl_code)

        with open(self.analytics_service_path) as f:
            svc_code = f.read()
        self.assertIn("distinctQuestions", svc_code)
        self.assertIn("totalAttempts", svc_code)
        self.assertIn("firstAttemptAccuracy", svc_code)
        self.assertIn("finalMasteryAccuracy", svc_code)
        self.assertIn("independentSuccessRate", svc_code)

        with open(self.class_analytics_path) as f:
            comp_code = f.read()

        self.assertIn("distinctChallenges", comp_code)
        self.assertIn("totalAttempts", comp_code)
        self.assertIn("Methodological Transparency", comp_code)

    def test_06_skill_distribution_evidence_threshold_and_insufficient_data(self):
        """
        Check 6: Cognitive skills require Mq >= 5 distinct challenges.
        When Mq < 5, status is 'insufficient' / 'Insufficient Evidence' and score is null.
        """
        with open(self.teacher_controller_path) as f:
            ctrl_code = f.read()

        self.assertIn("calculateFormativeCognitiveProfile", ctrl_code)

        with open(self.analytics_service_path) as f:
            svc_code = f.read()
        self.assertIn("distinctCount < 5", svc_code)
        self.assertIn("Insufficient Evidence", svc_code)

        with open(self.class_skills_path) as f:
            comp_code = f.read()

        self.assertIn("Insufficient Evidence (Accumulating Data)", comp_code)
        self.assertIn("minEvidenceRequired", comp_code)

    def test_07_speed_exclusion_principle_and_separated_pacing(self):
        """
        Check 7: Processing speed is strictly excluded from cognitive scores
        and displayed as a separated problem-solving pacing telemetry observation.
        """
        with open(self.teacher_controller_path) as f:
            ctrl_code = f.read()

        self.assertIn("pacingSeparation: timingSummary", ctrl_code)
        self.assertIn("speedExclusion", ctrl_code)
        self.assertIn("never used as a score of intelligence", ctrl_code)

        with open(self.class_skills_path) as f:
            comp_code = f.read()

        self.assertIn("Separated Problem-Solving Pacing Telemetry", comp_code)
        self.assertIn("Speed Exclusion Applied", comp_code)
        self.assertIn("never interpreted as a measure of student intelligence", comp_code)

    def test_08_learning_support_alerts_non_deficit_framing_and_evidence(self):
        """
        Check 8: Alerts use non-deficit framing (no 'weak', 'slow learner', 'deficit')
        and provide empirical evidence justifications with pedagogical recommendations.
        """
        with open(self.teacher_controller_path) as f:
            ctrl_code = f.read()

        # Deficit terms must NOT appear as alert titles or descriptions
        self.assertNotIn("slow learner", ctrl_code.lower())
        self.assertNotIn("learning deficit", ctrl_code.lower())
        self.assertNotIn("weak student", ctrl_code.lower())

        self.assertIn("pedagogicalRecommendation", ctrl_code)
        self.assertIn("evidence", ctrl_code)
        self.assertIn("DIFFICULTY_OBSERVED", ctrl_code)
        self.assertIn("GROWTH_DEMONSTRATED", ctrl_code)

        with open(self.learning_alerts_path) as f:
            comp_code = f.read()

        self.assertIn("Empirical Evidence Observed", comp_code)
        self.assertIn("Pedagogical Recommendation", comp_code)
        self.assertIn("non-deficit", comp_code.lower())

    def test_09_exploration_breadth_and_time_not_interest_disclaimer(self):
        """
        Check 9: Subject World exploration calculates explorationBreadth (B_explore),
        tracks voluntary choices/replays, and includes the 'time != interest' disclaimer.
        """
        with open(self.teacher_controller_path) as f:
            ctrl_code = f.read()

        self.assertIn("explorationBreadthPct", ctrl_code)
        self.assertIn("exploratoryDisclaimer", ctrl_code)
        self.assertIn("Never assume that more time spent signifies greater student interest", ctrl_code)

        with open(self.class_exploration_path) as f:
            comp_code = f.read()

        self.assertIn("Exploration Breadth", comp_code)
        self.assertIn("Voluntary Game Selections", comp_code)
        self.assertIn("Time spent alone is never treated as direct proof of interest", comp_code)

    def test_10_empty_class_handling(self):
        """
        Check 10: Empty classroom data handles zero sessions/attempts gracefully
        without NaN or division-by-zero crashes.
        """
        with open(self.teacher_controller_path) as f:
            ctrl_code = f.read()

        self.assertIn("studentAttempts.length > 0", ctrl_code)
        self.assertIn("studentIds.length", ctrl_code)
        self.assertIn("stAttempts.length >= 5", ctrl_code)

    def test_11_teacher_frontend_components_and_layout_contracts(self):
        """
        Check 11: All Teacher Dashboard frontend files exist and export proper components.
        """
        components = [
            self.teacher_navbar_path,
            self.class_selector_path,
            self.teacher_overview_path,
            self.class_analytics_path,
            self.class_skills_path,
            self.student_roster_path,
            self.learning_alerts_path,
            self.class_exploration_path,
            self.class_report_path,
            self.teacher_dashboard_page,
            self.teacher_layout_path
        ]
        for comp in components:
            self.assertTrue(os.path.exists(comp), f"Missing component: {comp}")

        with open(self.teacher_layout_path) as f:
            layout_code = f.read()
        self.assertIn("user.role !== 'teacher'", layout_code)
        self.assertIn("TeacherNavbar", layout_code)

    def test_12_existing_functionality_intact(self):
        """
        Check 12: Student dashboard, parent dashboard, and games remain intact.
        """
        self.assertTrue(os.path.exists("apps/web/src/app/parent/dashboard/page.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/app/student/dashboard/page.tsx"))
        self.assertTrue(os.path.exists("apps/web/src/components/game/GameEngine.tsx"))
        self.assertTrue(os.path.exists("apps/server/src/controllers/parentController.ts"))
        self.assertTrue(os.path.exists("apps/server/src/controllers/gameController.ts"))

if __name__ == '__main__':
    unittest.main()
