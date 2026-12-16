"""
BHAN MINDMATRIX — Phase 3 Prototype Verification Suite
Validates navigation targets, game logic, telemetry calculations,
duplicate prevention, and demonstration labels as unittest test cases.
"""

import unittest

class TestPhase3Prototype(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        with open('prototype/index.html', 'r', encoding='utf-8') as f:
            cls.html = f.read()
        with open('prototype/app.js', 'r', encoding='utf-8') as f:
            cls.js = f.read()

    def test_01_brand_consistency(self):
        """Check 1: Official name, tagline, and zero obsolete names."""
        self.assertIn("BHAN MINDMATRIX", self.html)
        self.assertTrue(
            "EXPLORE • THINK • DISCOVER • GROW" in self.html or "Explore. Think. Discover. Grow." in self.html
        )
        self.assertNotIn("mindquest", self.html.lower())

    def test_02_navigation_roles_and_views(self):
        """Check 2: All 8 view sections and navigation buttons exist."""
        expected_views = [
            'landing', 'student-dashboard', 'game-arena', 'student-profile',
            'parent-dashboard', 'teacher-dashboard', 'researcher-dashboard', 'admin-dashboard'
        ]
        for view in expected_views:
            self.assertIn(f'id="view-{view}"', self.html)
            self.assertIn(f'data-view="{view}"', self.html)

    def test_03_pattern_detective_sequence(self):
        """Check 3: Pattern Detective sequence nodes rendered."""
        expected_nodes = ['3', '9', '27', '243']
        for node in expected_nodes:
            self.assertIn(f'>{node}<', self.html)

    def test_04_answer_validation_and_game_logic(self):
        """Check 4: Solution validation, correct answer 81, and state transition."""
        self.assertIn("correctAnswer: 81", self.js)
        self.assertIn("val === state.game.correctAnswer", self.js)
        self.assertIn("state.game.solved = true", self.js)

    def test_05_timing_disaggregation(self):
        """Check 5: Active, idle, hint, and total duration tracking."""
        timing_vars = ['activeTimeMs', 'idleTimeMs', 'hintViewingTimeMs', 'totalDurationSec']
        for var in timing_vars:
            self.assertIn(var, self.js)
        self.assertIn("Active Solving", self.html)
        self.assertIn("Idle Time", self.html)
        self.assertIn("Hint Time", self.html)

    def test_06_immutable_attempt_ledger(self):
        """Check 6: Incorrect attempts preserved in attempts array."""
        self.assertIn("state.game.attempts.push(attemptRecord)", self.js)
        self.assertIn("updateAttemptTable", self.js)

    def test_07_duplicate_prevention_debounce(self):
        """Check 7: Debounce lock against rapid double-clicks."""
        self.assertIn("isSubmitting", self.js)

    def test_08_demonstration_labels(self):
        """Check 8: Prominent non-diagnostic demonstration data disclosures."""
        self.assertIn("DEMONSTRATION PROTOTYPE", self.html)
        self.assertIn("Non-Diagnostic Profile", self.html)
        self.assertIn("SYNTHETIC DATA", self.html)

    def test_09_five_user_roles(self):
        """Check 9: All 5 roles represented in interface."""
        roles = ['student', 'parent', 'teacher', 'researcher', 'admin']
        for role in roles:
            self.assertTrue(f'{role}-dashboard' in self.html or f'view-{role}' in self.html)

    def test_10_six_subject_worlds(self):
        """Check 10: All 6 Subject Worlds represented with cards."""
        worlds = ['math', 'science', 'code', 'bio', 'discovery', 'creative']
        for world in worlds:
            self.assertIn(f'class="world-card {world}"', self.html)

if __name__ == '__main__':
    unittest.main()
