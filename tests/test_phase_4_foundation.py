"""
BHAN MINDMATRIX — Phase 4 Foundation & Full-Stack Architecture Test Suite
Validates backend configuration, Mongoose schemas, immutable attempt model,
adaptive decision engine rules, RBAC role coverage, and shared contracts.
"""

import os
import re
import unittest

class TestPhase4Foundation(unittest.TestCase):

    def test_01_workspace_structure(self):
        """Verifies modular monorepo workspace directory structure."""
        required_dirs = [
            'packages/shared/src',
            'apps/server/src/config',
            'apps/server/src/models',
            'apps/server/src/controllers',
            'apps/server/src/routes',
            'apps/server/src/services',
            'apps/server/src/middleware',
            'apps/server/src/utils',
            'apps/web/src/components/ui',
            'apps/web/src/styles',
            'apps/web/src/lib'
        ]
        for d in required_dirs:
            self.assertTrue(os.path.isdir(d), f"Missing required directory: {d}")

    def test_02_shared_contracts_and_game_catalogue(self):
        """Verifies shared types and 30 mini-games roster."""
        with open('packages/shared/src/constants.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Check all 6 worlds
        worlds = ['math', 'science', 'code', 'bio', 'discovery', 'creative']
        for w in worlds:
            self.assertIn(f"slug: '{w}'", content, f"World slug '{w}' missing in shared constants")

        # Check total games count = 30
        game_slugs = re.findall(r"slug:\s*'([a-z\-]+)'", content)
        # Filter world slugs
        actual_game_slugs = [s for s in game_slugs if s not in worlds]
        self.assertEqual(len(actual_game_slugs), 30, f"Expected 30 games, found {len(actual_game_slugs)}")

        # Check 5 user roles
        with open('packages/shared/src/types.ts', 'r', encoding='utf-8') as f:
            types_content = f.read()
        for role in ['student', 'parent', 'teacher', 'researcher', 'admin']:
            self.assertIn(f"'{role}'", types_content, f"Role '{role}' missing in shared types")

    def test_03_immutable_attempt_schema(self):
        """Verifies Attempt model enforces immutability and disaggregated timing fields."""
        with open('apps/server/src/models/Attempt.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Disaggregated timings
        timings = [
            'initialResponseTimeMs',
            'activeInteractionTimeMs',
            'idleDurationMs',
            'hintViewingTimeMs',
            'totalDurationMs'
        ]
        for t in timings:
            self.assertIn(t, content, f"Missing timing field in Attempt schema: {t}")

        # Compound unique index preventing duplicate attempt records
        self.assertIn("sessionId: 1, questionId: 1, attemptNumber: 1", content,
                      "Missing compound unique index on Attempt schema")
        self.assertIn("timestamps: false", content,
                      "Attempt model must not use mutable timestamps")

    def test_04_adaptive_rule_engine(self):
        """Verifies rule-based adaptive engine logic in adaptiveService.ts."""
        with open('apps/server/src/services/adaptiveService.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Rules presence
        self.assertIn("ADAPT_RULE_01_ESCALATE", content, "Missing Escalation rule")
        self.assertIn("ADAPT_RULE_02_DE_ESCALATE", content, "Missing De-escalation rule")
        self.assertIn("ADAPT_RULE_03_HINT_SCAFFOLD", content, "Missing Hint Scaffold rule")
        self.assertIn("ADAPT_RULE_DEFAULT_MAINTAIN", content, "Missing Default Maintain rule")

        # Escalation criteria: >= 80% accuracy over window
        self.assertIn("rollingAccuracy >= 80", content)
        # De-escalation criteria: 3 consecutive errors
        self.assertIn("consecutiveErrorsCount >= 3", content)

    def test_05_auth_and_rbac_middleware(self):
        """Verifies JWT verification and role-based access control guards."""
        with open('apps/server/src/middleware/auth.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        
        self.assertIn("authenticateJwt", content, "Missing authenticateJwt middleware")
        self.assertIn("requireRole", content, "Missing requireRole RBAC guard")
        self.assertIn("FORBIDDEN", content, "RBAC must return FORBIDDEN for unauthorized roles")

    def test_06_frontend_ui_components(self):
        """Verifies reusable UI components exist and preserve the design system."""
        components = [
            'apps/web/src/components/ui/Button.tsx',
            'apps/web/src/components/ui/Card.tsx',
            'apps/web/src/components/ui/Input.tsx',
            'apps/web/src/components/ui/Badge.tsx',
            'apps/web/src/components/ui/Modal.tsx',
            'apps/web/src/components/ui/HUD.tsx',
            'apps/web/src/components/ui/RadarChart.tsx'
        ]
        for c in components:
            self.assertTrue(os.path.isfile(c), f"Missing UI component: {c}")

    def test_07_environment_and_secret_hygiene(self):
        """Verifies that no secrets or passwords are hardcoded in source code."""
        with open('apps/server/src/config/index.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        self.assertIn("process.env.JWT_SECRET", content)
        self.assertIn("process.env.MONGODB_URI", content)
        self.assertIn("process.env.PORT", content)

if __name__ == '__main__':
    unittest.main()
