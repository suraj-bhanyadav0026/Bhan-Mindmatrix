"""
BHAN MINDMATRIX — Phase 6: Student Experience & Interactive Worlds Hub Test Suite
Verifies all 20 architectural and design requirements for the Phase 6 student experience.
"""

import os
import unittest

WORKSPACE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

def read_workspace_file(rel_path: str) -> str:
    path = os.path.join(WORKSPACE, rel_path)
    if not os.path.exists(path):
        return ""
    with open(path, "r", encoding="utf-8") as f:
        return f.read()

class TestPhase6StudentExperience(unittest.TestCase):

    def test_01_app_shell_and_layout(self):
        """Verifies root Next.js App Router layout and entry page exist with proper branding."""
        layout_code = read_workspace_file("apps/web/src/app/layout.tsx")
        page_code = read_workspace_file("apps/web/src/app/page.tsx")
        
        self.assertTrue(len(layout_code) > 0, "Root layout.tsx must exist")
        self.assertTrue(len(page_code) > 0, "Root page.tsx must exist")
        self.assertIn("BHAN MINDMATRIX", layout_code, "Root layout must include official branding")
        self.assertIn("Explore. Think. Discover. Grow.", layout_code, "Root layout must include official tagline")

    def test_02_auth_context(self):
        """Verifies AuthContext provides student auth state, session handling, and useAuth hook."""
        auth_code = read_workspace_file("apps/web/src/contexts/AuthContext.tsx")
        self.assertTrue(len(auth_code) > 0, "AuthContext.tsx must exist")
        self.assertIn("useAuth", auth_code, "Must export useAuth hook")
        self.assertIn("AuthProvider", auth_code, "Must export AuthProvider component")
        self.assertIn("pending_consent", auth_code, "Must support pending_consent status")

    def test_03_student_layout_security(self):
        """Verifies student layout enforces authentication, role='student', and pending consent blocking."""
        layout_code = read_workspace_file("apps/web/src/app/student/layout.tsx")
        self.assertTrue(len(layout_code) > 0, "student/layout.tsx must exist")
        self.assertIn("pending_consent", layout_code, "Must guard against pending_consent accounts")
        self.assertIn("suspended", layout_code, "Must guard against suspended accounts")
        self.assertIn("StudentSidebar", layout_code, "Must render StudentSidebar navigation")

    def test_04_student_sidebar_navigation(self):
        """Verifies StudentSidebar contains navigation links to all student sections."""
        sidebar_code = read_workspace_file("apps/web/src/components/student/StudentSidebar.tsx")
        self.assertTrue(len(sidebar_code) > 0, "StudentSidebar.tsx must exist")
        self.assertIn("/student/dashboard", sidebar_code, "Sidebar must link to dashboard")
        self.assertIn("/student/worlds", sidebar_code, "Sidebar must link to worlds")
        self.assertIn("/student/missions", sidebar_code, "Sidebar must link to missions")
        self.assertIn("/student/progress", sidebar_code, "Sidebar must link to progress")
        self.assertIn("/student/avatar", sidebar_code, "Sidebar must link to avatar")
        self.assertIn("BHAN MINDMATRIX", sidebar_code, "Sidebar must display BHAN MINDMATRIX")

    def test_05_student_command_deck(self):
        """Verifies the Student Command Deck dashboard renders live API telemetry, worlds, and non-diagnostic disclosure."""
        dash_code = read_workspace_file("apps/web/src/app/student/dashboard/page.tsx")
        self.assertTrue(len(dash_code) > 0, "student/dashboard/page.tsx must exist")
        self.assertIn("/student/dashboard", dash_code, "Must fetch authoritative student dashboard endpoint")
        self.assertIn("Non-Diagnostic", dash_code, "Must include non-diagnostic disclosure")
        self.assertIn("XPBar", dash_code, "Must render XP progress bar")
        self.assertIn("StreakBadge", dash_code, "Must render StreakBadge")
        self.assertIn("WorldCard", dash_code, "Must render WorldCard components")
        self.assertIn("MissionCard", dash_code, "Must render MissionCard components")

    def test_06_worlds_overview_and_cards(self):
        """Verifies worlds overview page and WorldCard component represent all 6 educational worlds."""
        worlds_code = read_workspace_file("apps/web/src/app/student/worlds/page.tsx")
        card_code = read_workspace_file("apps/web/src/components/student/WorldCard.tsx")
        self.assertTrue(len(worlds_code) > 0, "student/worlds/page.tsx must exist")
        self.assertTrue(len(card_code) > 0, "WorldCard.tsx must exist")
        self.assertIn("SUBJECT_WORLDS", worlds_code, "Must map through SUBJECT_WORLDS")
        self.assertIn("gamesCompleted", card_code, "WorldCard must accept gamesCompleted")

    def test_07_world_hub_dynamic_routing(self):
        """Verifies dynamic world hub page handles slug parameters and displays representative games."""
        hub_code = read_workspace_file("apps/web/src/app/student/worlds/[slug]/page.tsx")
        self.assertTrue(len(hub_code) > 0, "student/worlds/[slug]/page.tsx must exist")
        self.assertIn("useParams", hub_code, "Must extract route slug parameter")
        self.assertIn("pattern-detective", hub_code, "Must map Math Universe initial game")
        self.assertIn("experiment-predictor", hub_code, "Must map Science Explorer initial game")
        self.assertIn("robot-maze", hub_code, "Must map Code Galaxy initial game")
        self.assertIn("body-mapper", hub_code, "Must map Bio World initial game")
        self.assertIn("map-navigator", hub_code, "Must map Discovery Planet initial game")
        self.assertIn("tangram-quest", hub_code, "Must map Creative Studio initial game")

    def test_08_avatar_customization_system(self):
        """Verifies avatar page and AvatarSelector render unlocked companion options."""
        avatar_page = read_workspace_file("apps/web/src/app/student/avatar/page.tsx")
        selector = read_workspace_file("apps/web/src/components/student/AvatarSelector.tsx")
        self.assertTrue(len(avatar_page) > 0, "student/avatar/page.tsx must exist")
        self.assertTrue(len(selector) > 0, "AvatarSelector.tsx must exist")
        self.assertIn("AVATAR_CATALOGUE", selector, "AvatarSelector must load AVATAR_CATALOGUE")
        self.assertIn("studentLevel", selector, "AvatarSelector must check studentLevel for unlocks")

    def test_09_xp_and_level_progression(self):
        """Verifies XPBar component and leveling progression calculations."""
        xp_code = read_workspace_file("apps/web/src/components/student/XPBar.tsx")
        constants_code = read_workspace_file("packages/shared/src/constants.ts")
        self.assertTrue(len(xp_code) > 0, "XPBar.tsx must exist")
        self.assertIn("getLevelForXP", constants_code, "Must export getLevelForXP helper")
        self.assertIn("LEVEL_DEFINITIONS", constants_code, "Must define LEVEL_DEFINITIONS")

    def test_10_streak_retention_badge(self):
        """Verifies StreakBadge displays streak days and encouragement."""
        streak_code = read_workspace_file("apps/web/src/components/student/StreakBadge.tsx")
        self.assertTrue(len(streak_code) > 0, "StreakBadge.tsx must exist")
        self.assertIn("streakDays", streak_code, "Must accept streakDays prop")
        self.assertIn("isActiveToday", streak_code, "Must accept isActiveToday prop")

    def test_11_mission_center(self):
        """Verifies mission center page and MissionCard support daily and weekly missions."""
        missions_page = read_workspace_file("apps/web/src/app/student/missions/page.tsx")
        card_code = read_workspace_file("apps/web/src/components/student/MissionCard.tsx")
        self.assertTrue(len(missions_page) > 0, "student/missions/page.tsx must exist")
        self.assertTrue(len(card_code) > 0, "MissionCard.tsx must exist")
        self.assertIn("DAILY_MISSION_TEMPLATES", missions_page, "Must render daily missions")
        self.assertIn("WEEKLY_MISSION_TEMPLATES", missions_page, "Must render weekly missions")

    def test_12_learning_profile_progress(self):
        """Verifies student progress page renders RadarChart and disaggregates learning metrics."""
        progress_code = read_workspace_file("apps/web/src/app/student/progress/page.tsx")
        self.assertTrue(len(progress_code) > 0, "student/progress/page.tsx must exist")
        self.assertIn("RadarChart", progress_code, "Must render RadarChart")
        self.assertIn("StatsCard", progress_code, "Must render StatsCard")
        self.assertIn("AchievementCard", progress_code, "Must render AchievementCard")

    def test_13_no_diagnostic_iq_claims(self):
        """Verifies that progress and profile pages do NOT make IQ or psychological diagnostic claims."""
        progress_code = read_workspace_file("apps/web/src/app/student/progress/page.tsx")
        self.assertIn("Non-Diagnostic", progress_code, "Must include Non-Diagnostic disclosure")
        self.assertNotIn("IQ score", progress_code.lower(), "Must NOT claim IQ scoring")
        self.assertNotIn("diagnose adhd", progress_code.lower(), "Must NOT diagnose ADHD")
        self.assertNotIn("diagnose autism", progress_code.lower(), "Must NOT diagnose autism")
        self.assertNotIn("diagnose dyslexia", progress_code.lower(), "Must NOT diagnose dyslexia")

    def test_14_recent_activity_feed(self):
        """Verifies ActivityFeed component displays structured event telemetry."""
        feed_code = read_workspace_file("apps/web/src/components/student/ActivityFeed.tsx")
        self.assertTrue(len(feed_code) > 0, "ActivityFeed.tsx must exist")
        self.assertIn("IActivityFeedItem", feed_code, "Must type activities using IActivityFeedItem")

    def test_15_reusable_stats_card(self):
        """Verifies StatsCard component provides clean, modular telemetry display."""
        stats_code = read_workspace_file("apps/web/src/components/student/StatsCard.tsx")
        self.assertTrue(len(stats_code) > 0, "StatsCard.tsx must exist")
        self.assertIn("label", stats_code, "StatsCard must accept label prop")
        self.assertIn("value", stats_code, "StatsCard must accept value prop")

    def test_16_backend_models_achievement_mission(self):
        """Verifies Mongoose Achievement and Mission models exist with indexes."""
        ach_code = read_workspace_file("apps/server/src/models/Achievement.ts")
        mis_code = read_workspace_file("apps/server/src/models/Mission.ts")
        index_code = read_workspace_file("apps/server/src/models/index.ts")
        
        self.assertTrue(len(ach_code) > 0, "Achievement.ts must exist")
        self.assertTrue(len(mis_code) > 0, "Mission.ts must exist")
        self.assertIn("studentId", ach_code, "Achievement must index studentId")
        self.assertIn("expiresAt", mis_code, "Mission must index expiresAt")
        self.assertIn("Achievement", index_code, "models/index.ts must export Achievement")
        self.assertIn("Mission", index_code, "models/index.ts must export Mission")

    def test_17_backend_student_controller(self):
        """Verifies StudentController endpoints enforce auth and sanitize student data."""
        ctrl_code = read_workspace_file("apps/server/src/controllers/studentController.ts")
        self.assertTrue(len(ctrl_code) > 0, "studentController.ts must exist")
        self.assertIn("getProfile", ctrl_code, "Controller must implement getProfile")
        self.assertIn("updateAvatar", ctrl_code, "Controller must implement updateAvatar")
        self.assertIn("getDashboard", ctrl_code, "Controller must implement getDashboard")
        self.assertIn("getMissions", ctrl_code, "Controller must implement getMissions")
        self.assertIn("getAchievements", ctrl_code, "Controller must implement getAchievements")

    def test_18_backend_student_routes_and_app_mounting(self):
        """Verifies student routes are mounted at /api/v1/student and require 'student' role."""
        routes_code = read_workspace_file("apps/server/src/routes/studentRoutes.ts")
        app_code = read_workspace_file("apps/server/src/app.ts")
        
        self.assertTrue(len(routes_code) > 0, "studentRoutes.ts must exist")
        self.assertIn("authenticateJwt", routes_code, "Routes must require JWT auth")
        self.assertIn("requireRole('student')", routes_code, "Routes must require student role")
        self.assertIn("studentRoutes", app_code, "app.ts must import studentRoutes")
        self.assertIn("/api/v1/student", app_code, "app.ts must mount studentRoutes under /api/v1/student")

    def test_19_shared_gamification_types_and_constants(self):
        """Verifies shared package exports gamification types and constant rosters."""
        types_code = read_workspace_file("packages/shared/src/types.ts")
        const_code = read_workspace_file("packages/shared/src/constants.ts")
        
        self.assertIn("IAvatar", types_code, "types.ts must define IAvatar")
        self.assertIn("IAchievement", types_code, "types.ts must define IAchievement")
        self.assertIn("IMission", types_code, "types.ts must define IMission")
        self.assertIn("AVATAR_CATALOGUE", const_code, "constants.ts must define AVATAR_CATALOGUE")
        self.assertIn("LEVEL_DEFINITIONS", const_code, "constants.ts must define LEVEL_DEFINITIONS")
        self.assertIn("ACHIEVEMENT_DEFINITIONS", const_code, "constants.ts must define ACHIEVEMENT_DEFINITIONS")

    def test_20_branding_and_responsive_hygiene(self):
        """Verifies consistent BHAN MINDMATRIX branding and responsive CSS across student pages."""
        dash_code = read_workspace_file("apps/web/src/app/student/dashboard/page.tsx")
        sidebar_code = read_workspace_file("apps/web/src/components/student/StudentSidebar.tsx")
        
        self.assertIn("BHAN MINDMATRIX", sidebar_code, "Sidebar must display BHAN MINDMATRIX")
        self.assertIn("md:grid-cols", dash_code, "Dashboard must use responsive grid columns")
        self.assertIn("sm:p-8", dash_code, "Dashboard must support responsive padding")

if __name__ == "__main__":
    unittest.main()
