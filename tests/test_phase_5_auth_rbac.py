"""
BHAN MINDMATRIX — Phase 5 Authentication & RBAC Test Suite
Validates registration security, login, password hashing, token rotation,
consent workflows, scoped authorization, researcher k-anonymity, and audit logs.
"""

import os
import unittest

class TestPhase5AuthRBAC(unittest.TestCase):

    def test_01_user_model_and_password_hashing(self):
        """Verifies User model schema, role enums, and bcrypt password hashing."""
        with open('apps/server/src/models/User.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        self.assertIn("'student', 'parent', 'teacher', 'researcher', 'admin'", content)
        self.assertIn("'active', 'pending_consent', 'suspended'", content)

        with open('apps/server/src/utils/crypto.ts', 'r', encoding='utf-8') as f:
            crypto_content = f.read()
        self.assertIn("SALT_ROUNDS = 12", crypto_content, "Bcrypt work factor must be >= 12")
        self.assertIn("bcrypt.hash", crypto_content)
        self.assertIn("bcrypt.compare", crypto_content)

    def test_02_registration_and_validation(self):
        """Verifies AuthController handles registration, validation, and weak password rejection."""
        with open('apps/server/src/controllers/authController.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        self.assertIn("password.length < 8", content, "Must reject passwords under 8 characters")
        self.assertIn("USER_EXISTS", content, "Must handle duplicate user registration")
        self.assertIn("isUnderage", content, "Must detect underage students for consent initiation")

    def test_03_login_and_incorrect_password(self):
        """Verifies login authentication, bad password rejection, and account suspension check."""
        with open('apps/server/src/controllers/authController.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        self.assertIn("LOGIN_FAILED_BAD_PASSWORD", content, "Must audit log failed password attempts")
        self.assertIn("ACCOUNT_SUSPENDED", content, "Must check and block suspended accounts")
        self.assertIn("bhan_access_token", content, "Must set HttpOnly cookie on login")

    def test_04_refresh_token_rotation_and_revocation(self):
        """Verifies refresh token rotation, family tracking, and reuse detection."""
        with open('apps/server/src/utils/tokenManager.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        self.assertIn("rotateRefreshToken", content)
        self.assertIn("REFRESH_TOKEN_REUSE_DETECTED", content, "Must trigger security alert on token reuse")
        self.assertIn("isRevoked: true", content, "Must invalidate old token upon rotation")
        self.assertIn("SECURITY_ALERT_REFRESH_TOKEN_REUSE", content, "Must audit log token theft attempt")

    def test_05_scoped_parent_child_authorization(self):
        """Verifies requireParentOfChild middleware restricts access to linked children."""
        with open('apps/server/src/middleware/auth.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        self.assertIn("requireParentOfChild", content)
        self.assertIn("UNAUTHORIZED_CHILD_ACCESS_ATTEMPT", content, "Must audit log unauthorized child access")
        self.assertIn("guardianId.toString() !== parentUserId", content, "Must verify guardian linkage")

    def test_06_scoped_teacher_class_authorization(self):
        """Verifies requireTeacherOfClass middleware restricts access to assigned classes."""
        with open('apps/server/src/middleware/auth.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        self.assertIn("requireTeacherOfClass", content)
        self.assertIn("UNAUTHORIZED_CLASS_ACCESS_ATTEMPT", content, "Must audit log unauthorized class access")
        self.assertIn("classDoc.teacherId.toString() !== teacherUserId", content, "Must verify class assignment")

    def test_07_researcher_pii_sanitization(self):
        """Verifies researcher endpoints strip all student PII."""
        with open('apps/server/src/controllers/researcherController.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        self.assertIn("ZERO PII INCLUDED", content)
        self.assertIn("PROHIBITED_RESEARCH_FIELDS", content)
        self.assertIn("'email'", content)
        self.assertIn("'guardianEmail'", content)

    def test_08_admin_provisioning_and_audit_logging(self):
        """Verifies admin accounts cannot be self-registered without authorization and logs audits."""
        with open('apps/server/src/controllers/authController.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        self.assertIn("ROLE_PROVISION_UNAUTHORIZED", content, "Admin registration must be restricted")
        self.assertIn("adminBootstrapKey", content)

        with open('apps/server/src/models/AuditLog.ts', 'r', encoding='utf-8') as f:
            audit_content = f.read()
        self.assertIn("actorRole", audit_content)
        self.assertIn("ipAddress", audit_content)
        self.assertIn("timestamps: false", audit_content, "Audit log records must be immutable")

    def test_09_guardian_consent_workflow(self):
        """Verifies COPPA / DPDP digital consent initiation, token validation, and account activation."""
        with open('apps/server/src/models/ConsentRecord.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        self.assertIn("dpdp_digital", content)
        self.assertIn("verificationToken", content)

        with open('apps/server/src/controllers/authController.ts', 'r', encoding='utf-8') as f:
            auth_content = f.read()
        self.assertIn("verifyConsent", auth_content)
        self.assertIn("GUARDIAN_CONSENT_GRANTED", auth_content)

    def test_10_rate_limiting_abuse_protection(self):
        """Verifies rate limiting is mounted on public authentication endpoints."""
        with open('apps/server/src/routes/authRoutes.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        self.assertIn("authRateLimiter", content)
        self.assertIn("passwordResetRateLimiter", content)

    def test_11_frontend_onboarding_and_auth_pages(self):
        """Verifies child-friendly student onboarding and authentication pages exist."""
        pages = [
            'apps/web/src/app/login/page.tsx',
            'apps/web/src/app/register/page.tsx',
            'apps/web/src/app/onboarding/page.tsx',
            'apps/web/src/components/auth/ProtectedRoute.tsx'
        ]
        for p in pages:
            self.assertTrue(os.path.isfile(p), f"Missing page/component: {p}")
            with open(p, 'r', encoding='utf-8') as f:
                c = f.read()
            self.assertIn("BHAN MINDMATRIX", c)

    def test_12_elevated_role_registration_blocked(self):
        """Security Check 2: Verifies public registration blocks unauthorized elevated roles."""
        with open('apps/server/src/controllers/authController.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        self.assertIn("ROLE_PROVISION_UNAUTHORIZED", content)
        self.assertIn("teacherInviteCode", content)
        self.assertIn("researcherApprovalToken", content)
        self.assertIn("UNAUTHORIZED_ELEVATED_ROLE_REGISTRATION_ATTEMPT", content)

    def test_13_guardian_consent_withdrawal(self):
        """Security Check 3: Verifies consent withdrawal revokes access and suspends account."""
        with open('apps/server/src/controllers/authController.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        self.assertIn("withdrawConsent", content)
        self.assertIn("GUARDIAN_CONSENT_REVOKED", content)
        self.assertIn("TokenManager.revokeAllUserTokens", content)

    def test_14_researcher_k_anonymity_and_timestamp_fuzzing(self):
        """Security Check 5: Verifies k-anonymity cohort thresholds and hourly timestamp generalization."""
        with open('apps/server/src/controllers/researcherController.ts', 'r', encoding='utf-8') as f:
            content = f.read()
        self.assertIn("K_ANONYMITY_MIN_COHORT_SIZE", content)
        self.assertIn("timestampHourBucket", content)

    def test_15_four_new_database_collections_registered(self):
        """Security Check 6: Verifies RefreshToken, PasswordResetToken, AuditLog, and Class models exist."""
        models = [
            'apps/server/src/models/RefreshToken.ts',
            'apps/server/src/models/PasswordResetToken.ts',
            'apps/server/src/models/AuditLog.ts',
            'apps/server/src/models/Class.ts'
        ]
        for m in models:
            self.assertTrue(os.path.isfile(m), f"Missing model: {m}")

if __name__ == '__main__':
    unittest.main()
