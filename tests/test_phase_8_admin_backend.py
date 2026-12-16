"""
BHAN MINDMATRIX — Phase 8, Milestone 7: Administrator Backend Test Suite
Combines structural/contract checks with live behavioral execution of the
actual AdminController class in Node.js.
"""

import os
import unittest
import subprocess
import json

class TestPhase8AdminBackend(unittest.TestCase):

    def setUp(self):
        self.controller_path = 'apps/server/src/controllers/adminController.ts'
        self.routes_path = 'apps/server/src/routes/adminRoutes.ts'
        self.auth_middleware_path = 'apps/server/src/middleware/auth.ts'

        with open(self.controller_path, 'r', encoding='utf-8') as f:
            self.controller_code = f.read()

        with open(self.routes_path, 'r', encoding='utf-8') as f:
            self.routes_code = f.read()

        with open(self.auth_middleware_path, 'r', encoding='utf-8') as f:
            self.auth_code = f.read()

    def _execute_node_test(self, script_code: str) -> dict:
        """Executes a JavaScript script that invokes actual controller methods."""
        full_script = f"""
        const {{ AdminController }} = require("./apps/server/dist/controllers/adminController.js");
        const {{ AuthController }} = require("./apps/server/dist/controllers/authController.js");
        const {{ User, StudentProfile, ConsentRecord, AuditLog }} = require("./apps/server/dist/models/index.js");
        const {{ TokenManager }} = require("./apps/server/dist/utils/tokenManager.js");

        async function main() {{
            {script_code}
        }}
        main().catch(err => {{
            console.error(err);
            process.exit(1);
        }});
        """
        res = subprocess.run(["node", "-e", full_script], capture_output=True, text=True, check=True)
        return json.loads(res.stdout.strip())

    # =========================================================================
    # Structural & Routing Contract Tests (Tests 1–12)
    # =========================================================================

    def test_01_admin_routes_and_rbac_guards(self):
        """Check 1: adminRoutes.ts protects all endpoints with authenticateJwt and requireRole('admin')."""
        self.assertIn("authenticateJwt", self.routes_code)
        self.assertIn("requireRole('admin')", self.routes_code)
        self.assertIn("router.use(authenticateJwt)", self.routes_code)
        self.assertIn("router.use(requireRole('admin'))", self.routes_code)

    def test_02_all_six_admin_endpoints_registered(self):
        """Check 2: All 6 required admin endpoints are registered with correct HTTP methods."""
        self.assertIn("router.get('/overview', AdminController.getOverviewVitals)", self.routes_code)
        self.assertIn("router.get('/telemetry/stats', AdminController.getTelemetryStats)", self.routes_code)
        self.assertIn("router.get('/compliance/overview', AdminController.getComplianceOverview)", self.routes_code)
        self.assertIn("router.get('/users', AdminController.listUsers)", self.routes_code)
        self.assertIn("router.put('/users/:userId/status', AdminController.updateUserStatus)", self.routes_code)
        self.assertIn("router.get('/audit-logs', AdminController.getAuditLogs)", self.routes_code)

    def test_03_non_admin_rbac_rejection_and_audit(self):
        """Check 3: requireRole rejects non-admin roles with 403 and records UNAUTHORIZED_ROLE_ACCESS_ATTEMPT in AuditLog."""
        self.assertIn("UNAUTHORIZED_ROLE_ACCESS_ATTEMPT", self.auth_code)
        self.assertIn("actorRole: req.user.role", self.auth_code)
        self.assertIn("status: 'blocked'", self.auth_code)
        self.assertIn("status(403)", self.auth_code)

    def test_04_overview_vitals_aggregations(self):
        """Check 4: getOverviewVitals computes empirical role counts, status counts, classrooms, sessions, and memory."""
        self.assertIn("getOverviewVitals", self.controller_code)
        self.assertIn("User.countDocuments()", self.controller_code)
        self.assertIn("usersByRole", self.controller_code)
        self.assertIn("usersByStatus", self.controller_code)
        self.assertIn("Class.countDocuments()", self.controller_code)
        self.assertIn("GameSession.countDocuments", self.controller_code)
        self.assertIn("Attempt.countDocuments()", self.controller_code)
        self.assertIn("dbManager.getStatus()", self.controller_code)
        self.assertIn("process.uptime()", self.controller_code)
        self.assertIn("process.memoryUsage()", self.controller_code)
        self.assertIn("unsupportedMetricsNotice", self.controller_code)

    def test_05_telemetry_stats_velocity_and_distributions(self):
        """Check 5: getTelemetryStats calculates 24h attempt velocity, hourly buckets, subject world distribution, and adaptive volume."""
        self.assertIn("getTelemetryStats", self.controller_code)
        self.assertIn("twentyFourHoursAgo", self.controller_code)
        self.assertIn("hourlyVelocity", self.controller_code)
        self.assertIn("distributionByWorld", self.controller_code)
        self.assertIn("BehaviourEvent.countDocuments()", self.controller_code)
        self.assertIn("AdaptiveDecision.countDocuments()", self.controller_code)
        self.assertIn("actionsDistribution", self.controller_code)

    def test_06_compliance_overview_metrics(self):
        """Check 6: getComplianceOverview reports consent status breakdown, statutory frameworks, and student account audit."""
        self.assertIn("getComplianceOverview", self.controller_code)
        self.assertIn("ConsentRecord.countDocuments()", self.controller_code)
        self.assertIn("frameworkDistribution", self.controller_code)
        self.assertIn("verificationMethodDistribution", self.controller_code)
        self.assertIn("studentConsentAudit", self.controller_code)
        self.assertIn("recentRevocations", self.controller_code)
        self.assertIn("DPDP Act 2023 Section 9", self.controller_code)
        self.assertIn("US COPPA", self.controller_code)

    def test_07_admin_self_suspension_prevention(self):
        """Check 7: updateUserStatus strictly prevents administrators from suspending their own accounts."""
        self.assertIn("SELF_SUSPENSION_PROHIBITED", self.controller_code)
        self.assertIn("adminUserId === userId", self.controller_code)

    def test_08_admin_status_transition_boundaries(self):
        """Check 8: updateUserStatus strictly permits only 'active' and 'suspended' transitions, blocking 'pending_consent'."""
        self.assertIn("INVALID_STATUS_TRANSITION", self.controller_code)
        self.assertIn("!['active', 'suspended'].includes(status)", self.controller_code)

    def test_09_reactivation_requires_verified_guardian_consent(self):
        """Check 9: Reactivating a student account requires an active granted ConsentRecord."""
        self.assertIn("CONSENT_REQUIRED_FOR_ACTIVATION", self.controller_code)
        self.assertIn("targetUser.role === 'student'", self.controller_code)
        self.assertIn("status: 'granted'", self.controller_code)

    def test_10_account_suspension_revokes_tokens_and_audits(self):
        """Check 10: Suspending an account calls TokenManager.revokeAllUserTokens and creates an immutable AuditLog entry."""
        self.assertIn("TokenManager.revokeAllUserTokens(targetUser._id.toString())", self.controller_code)
        self.assertIn("ADMIN_SUSPENDED_USER", self.controller_code)
        self.assertIn("ADMIN_ACTIVATED_USER", self.controller_code)

    def test_11_audit_logs_backward_compatibility_and_pagination(self):
        """Check 11: getAuditLogs supports both direct array return (backward-compatible) and paginated queries."""
        self.assertIn("getAuditLogs", self.controller_code)
        self.assertIn("mongoQuery.limit(limitNum)", self.controller_code)
        self.assertIn("pagination: {", self.controller_code)
        self.assertIn("if (page)", self.controller_code)

    def test_12_no_invented_metrics_and_unsupported_disclosures(self):
        """Check 12: Backend explicitly declares unsupported metrics rather than returning invented numbers."""
        self.assertIn("unsupportedMetricsNotice", self.controller_code)
        self.assertIn("Host-level multi-node CPU utilization", self.controller_code)
        self.assertIn("Network gateway packet bandwidth", self.controller_code)

    # =========================================================================
    # Live Behavioral Execution Tests (Tests 13–17)
    # Executing actual AdminController.updateUserStatus in Node.js
    # =========================================================================

    def test_13_behavioral_admin_self_suspension_blocked(self):
        """Behavioral 1: Admin attempting to suspend their own account is rejected with SELF_SUSPENSION_PROHIBITED."""
        node_script = """
        let capturedError = null;
        const req = {
            params: { userId: "admin_super_01" },
            user: { userId: "admin_super_01", role: "admin" },
            body: { status: "suspended", reason: "Accidental self-lockout" }
        };
        await AdminController.updateUserStatus(req, {}, (err) => { capturedError = err; });
        console.log(JSON.stringify({
            errorCode: capturedError ? capturedError.errorCode : null,
            statusCode: capturedError ? capturedError.statusCode : null,
            message: capturedError ? capturedError.message : null
        }));
        """
        result = self._execute_node_test(node_script)
        self.assertEqual(result["errorCode"], "SELF_SUSPENSION_PROHIBITED")
        self.assertEqual(result["statusCode"], 400)
        self.assertIn("cannot suspend or modify their own account", result["message"])

    def test_14_behavioral_pending_consent_transition_rejected(self):
        """Behavioral 2: Admin attempting to set status to pending_consent is rejected with INVALID_STATUS_TRANSITION."""
        node_script = """
        let capturedError = null;
        const req = {
            params: { userId: "user_target_02" },
            user: { userId: "admin_super_01", role: "admin" },
            body: { status: "pending_consent", reason: "Manual downgrade" }
        };
        await AdminController.updateUserStatus(req, {}, (err) => { capturedError = err; });
        console.log(JSON.stringify({
            errorCode: capturedError ? capturedError.errorCode : null,
            statusCode: capturedError ? capturedError.statusCode : null,
            message: capturedError ? capturedError.message : null
        }));
        """
        result = self._execute_node_test(node_script)
        self.assertEqual(result["errorCode"], "INVALID_STATUS_TRANSITION")
        self.assertEqual(result["statusCode"], 400)
        self.assertIn("pending_consent", result["message"])

    def test_15_behavioral_student_reactivation_rejected_without_consent(self):
        """Behavioral 3: Reactivating a student with missing, pending, or revoked consent is blocked with CONSENT_REQUIRED_FOR_ACTIVATION."""
        node_script = """
        let capturedError = null;
        User.findById = async (id) => ({
            _id: id,
            email: "student.underage@univ.edu",
            role: "student",
            status: "suspended",
            save: async () => {}
        });
        StudentProfile.findOne = async () => ({ _id: "profile_underage_01", userId: "student_01" });
        ConsentRecord.findOne = async () => null; // Missing or revoked consent

        const req = {
            params: { userId: "student_01" },
            user: { userId: "admin_super_01", role: "admin" },
            body: { status: "active", reason: "Attempted override without guardian" }
        };
        await AdminController.updateUserStatus(req, {}, (err) => { capturedError = err; });
        console.log(JSON.stringify({
            errorCode: capturedError ? capturedError.errorCode : null,
            statusCode: capturedError ? capturedError.statusCode : null,
            message: capturedError ? capturedError.message : null
        }));
        """
        result = self._execute_node_test(node_script)
        self.assertEqual(result["errorCode"], "CONSENT_REQUIRED_FOR_ACTIVATION")
        self.assertEqual(result["statusCode"], 400)
        self.assertIn("verified guardian consent", result["message"])

    def test_16_behavioral_user_suspension_revokes_tokens_and_audits(self):
        """Behavioral 4: Suspending a user updates status, revokes all tokens via TokenManager, and creates ADMIN_SUSPENDED_USER audit log."""
        node_script = """
        let tokensRevokedForUser = null;
        let auditLogEntry = null;
        let targetUserSavedStatus = null;

        TokenManager.revokeAllUserTokens = async (uid) => { tokensRevokedForUser = uid; };
        AuditLog.create = async (doc) => { auditLogEntry = doc; };

        User.findById = async (id) => ({
            _id: id,
            email: "teacher.misconduct@univ.edu",
            role: "teacher",
            status: "active",
            save: async function() { targetUserSavedStatus = this.status; }
        });

        let responsePayload = null;
        const res = {
            status: (code) => ({
                json: (payload) => { responsePayload = { code, ...payload }; }
            })
        };

        const req = {
            params: { userId: "user_target_to_suspend" },
            user: { userId: "admin_super_01", role: "admin" },
            body: { status: "suspended", reason: "Administrative security quarantine" },
            ip: "10.0.0.1"
        };

        await AdminController.updateUserStatus(req, res, (err) => { throw err; });

        console.log(JSON.stringify({
            savedStatus: targetUserSavedStatus,
            revokedUserId: tokensRevokedForUser,
            auditAction: auditLogEntry ? auditLogEntry.action : null,
            auditTargetResource: auditLogEntry ? auditLogEntry.targetResource : null,
            auditActorRole: auditLogEntry ? auditLogEntry.actorRole : null,
            auditStatus: auditLogEntry ? auditLogEntry.status : null,
            auditReason: auditLogEntry?.details?.reason,
            responseCode: responsePayload ? responsePayload.code : null,
            responseSuccess: responsePayload ? responsePayload.success : null,
            responseUserStatus: responsePayload?.data?.status
        }));
        """
        result = self._execute_node_test(node_script)
        self.assertEqual(result["savedStatus"], "suspended")
        self.assertEqual(result["revokedUserId"], "user_target_to_suspend")
        self.assertEqual(result["auditAction"], "ADMIN_SUSPENDED_USER")
        self.assertEqual(result["auditTargetResource"], "User:user_target_to_suspend")
        self.assertEqual(result["auditActorRole"], "admin")
        self.assertEqual(result["auditStatus"], "success")
        self.assertEqual(result["auditReason"], "Administrative security quarantine")
        self.assertEqual(result["responseCode"], 200)
        self.assertTrue(result["responseSuccess"])
        self.assertEqual(result["responseUserStatus"], "suspended")

    def test_17_behavioral_eligible_reactivation_succeeds_and_audits(self):
        """Behavioral 5: Reactivating an eligible student with granted consent succeeds, saves status, and logs ADMIN_ACTIVATED_USER."""
        node_script = """
        let auditLogEntry = null;
        let targetUserSavedStatus = null;

        AuditLog.create = async (doc) => { auditLogEntry = doc; };

        User.findById = async (id) => ({
            _id: id,
            email: "student.verified@univ.edu",
            role: "student",
            status: "suspended",
            save: async function() { targetUserSavedStatus = this.status; }
        });
        StudentProfile.findOne = async () => ({ _id: "profile_verified_01", userId: "student_verified_id" });
        ConsentRecord.findOne = async () => ({ _id: "consent_record_01", status: "granted" }); // Valid granted consent

        let responsePayload = null;
        const res = {
            status: (code) => ({
                json: (payload) => { responsePayload = { code, ...payload }; }
            })
        };

        const req = {
            params: { userId: "student_verified_id" },
            user: { userId: "admin_super_01", role: "admin" },
            body: { status: "active", reason: "Parent consent document validated" },
            ip: "10.0.0.1"
        };

        await AdminController.updateUserStatus(req, res, (err) => { throw err; });

        console.log(JSON.stringify({
            savedStatus: targetUserSavedStatus,
            auditAction: auditLogEntry ? auditLogEntry.action : null,
            auditTargetResource: auditLogEntry ? auditLogEntry.targetResource : null,
            auditStatus: auditLogEntry ? auditLogEntry.status : null,
            auditReason: auditLogEntry?.details?.reason,
            responseCode: responsePayload ? responsePayload.code : null,
            responseSuccess: responsePayload ? responsePayload.success : null,
            responseUserStatus: responsePayload?.data?.status
        }));
        """
        result = self._execute_node_test(node_script)
        self.assertEqual(result["savedStatus"], "active")
        self.assertEqual(result["auditAction"], "ADMIN_ACTIVATED_USER")
        self.assertEqual(result["auditTargetResource"], "User:student_verified_id")
        self.assertEqual(result["auditStatus"], "success")
        self.assertEqual(result["auditReason"], "Parent consent document validated")
        self.assertEqual(result["responseCode"], 200)
        self.assertTrue(result["responseSuccess"])
        self.assertEqual(result["responseUserStatus"], "active")

    def test_18_behavioral_student_reactivation_rejected_when_consent_pending(self):
        """Behavioral 6: Reactivating a student whose guardian consent is explicitly 'pending' is blocked with CONSENT_REQUIRED_FOR_ACTIVATION."""
        node_script = """
        let capturedError = null;
        User.findById = async (id) => ({
            _id: id,
            email: "student.pending@univ.edu",
            role: "student",
            status: "suspended",
            save: async () => {}
        });
        StudentProfile.findOne = async () => ({ _id: "profile_pending_01", userId: "student_pending_id" });

        // Consent record exists in DB, but its status is explicitly 'pending'
        const consentDb = [
            { _id: "consent_pending_01", studentId: "profile_pending_01", status: "pending", guardianEmail: "parent@univ.edu" }
        ];
        ConsentRecord.findOne = async (query) => {
            return consentDb.find(doc => Object.keys(query).every(k => doc[k] === query[k])) || null;
        };

        const req = {
            params: { userId: "student_pending_id" },
            user: { userId: "admin_super_01", role: "admin" },
            body: { status: "active", reason: "Premature reactivation before verification" }
        };
        await AdminController.updateUserStatus(req, {}, (err) => { capturedError = err; });
        console.log(JSON.stringify({
            errorCode: capturedError ? capturedError.errorCode : null,
            statusCode: capturedError ? capturedError.statusCode : null,
            message: capturedError ? capturedError.message : null
        }));
        """
        result = self._execute_node_test(node_script)
        self.assertEqual(result["errorCode"], "CONSENT_REQUIRED_FOR_ACTIVATION")
        self.assertEqual(result["statusCode"], 400)
        self.assertIn("verified guardian consent", result["message"])

    def test_19_behavioral_student_reactivation_rejected_when_consent_revoked(self):
        """Behavioral 7: Reactivating a student whose guardian consent is explicitly 'revoked' is blocked with CONSENT_REQUIRED_FOR_ACTIVATION."""
        node_script = """
        let capturedError = null;
        User.findById = async (id) => ({
            _id: id,
            email: "student.revoked@univ.edu",
            role: "student",
            status: "suspended",
            save: async () => {}
        });
        StudentProfile.findOne = async () => ({ _id: "profile_revoked_01", userId: "student_revoked_id" });

        // Consent record exists in DB, but its status is explicitly 'revoked'
        const consentDb = [
            { _id: "consent_revoked_01", studentId: "profile_revoked_01", status: "revoked", guardianEmail: "parent@univ.edu", revokedAt: new Date() }
        ];
        ConsentRecord.findOne = async (query) => {
            return consentDb.find(doc => Object.keys(query).every(k => doc[k] === query[k])) || null;
        };

        const req = {
            params: { userId: "student_revoked_id" },
            user: { userId: "admin_super_01", role: "admin" },
            body: { status: "active", reason: "Attempted reactivation of revoked student" }
        };
        await AdminController.updateUserStatus(req, {}, (err) => { capturedError = err; });
        console.log(JSON.stringify({
            errorCode: capturedError ? capturedError.errorCode : null,
            statusCode: capturedError ? capturedError.statusCode : null,
            message: capturedError ? capturedError.message : null
        }));
        """
        result = self._execute_node_test(node_script)
        self.assertEqual(result["errorCode"], "CONSENT_REQUIRED_FOR_ACTIVATION")
        self.assertEqual(result["statusCode"], 400)
        self.assertIn("verified guardian consent", result["message"])

    def test_20_auth_me_route_and_controller_contract(self):
        """Check 20: GET /auth/me route is mounted with authenticateJwt and AuthController.getMe."""
        auth_routes_path = "apps/server/src/routes/authRoutes.ts"
        with open(auth_routes_path, "r", encoding="utf-8") as f:
            auth_routes_code = f.read()
        self.assertIn("router.get('/me'", auth_routes_code)
        self.assertIn("authenticateJwt", auth_routes_code)
        self.assertIn("AuthController.getMe", auth_routes_code)

        auth_controller_path = "apps/server/src/controllers/authController.ts"
        with open(auth_controller_path, "r", encoding="utf-8") as f:
            auth_controller_code = f.read()
        self.assertIn("public static async getMe", auth_controller_code)

    def test_21_behavioral_auth_me_admin_identity_restoration(self):
        """Behavioral 8: AuthController.getMe successfully restores session identity for active administrator."""
        node_script = """
        User.findById = async (id) => ({
            _id: id,
            email: "admin.super@univ.edu",
            role: "admin",
            status: "active"
        });

        const req = {
            user: { userId: "admin_super_01", role: "admin", email: "admin.super@univ.edu" }
        };
        let responseStatus = null;
        let responseData = null;
        const res = {
            status: (s) => {
                responseStatus = s;
                return {
                    json: (d) => { responseData = d; }
                };
            }
        };

        await AuthController.getMe(req, res, () => {});
        console.log(JSON.stringify({
            status: responseStatus,
            success: responseData ? responseData.success : null,
            user: responseData && responseData.data ? responseData.data.user : null
        }));
        """
        result = self._execute_node_test(node_script)
        self.assertEqual(result["status"], 200)
        self.assertTrue(result["success"])
        self.assertEqual(result["user"]["role"], "admin")
        self.assertEqual(result["user"]["email"], "admin.super@univ.edu")

    def test_22_behavioral_auth_me_suspended_account_blocked(self):
        """Behavioral 9: AuthController.getMe blocks session restoration for suspended account with ACCOUNT_SUSPENDED."""
        node_script = """
        let capturedError = null;
        User.findById = async (id) => ({
            _id: id,
            email: "suspended.user@univ.edu",
            role: "student",
            status: "suspended"
        });

        const req = {
            user: { userId: "suspended_user_01", role: "student" }
        };
        await AuthController.getMe(req, {}, (err) => { capturedError = err; });
        console.log(JSON.stringify({
            errorCode: capturedError ? capturedError.errorCode : null,
            statusCode: capturedError ? capturedError.statusCode : null,
            message: capturedError ? capturedError.message : null
        }));
        """
        result = self._execute_node_test(node_script)
        self.assertEqual(result["errorCode"], "ACCOUNT_SUSPENDED")
        self.assertEqual(result["statusCode"], 403)

    def test_23_behavioral_auth_me_unauthenticated_blocked(self):
        """Behavioral 10: AuthController.getMe blocks unauthenticated request with UNAUTHORIZED."""
        node_script = """
        let capturedError = null;
        const req = {};
        await AuthController.getMe(req, {}, (err) => { capturedError = err; });
        console.log(JSON.stringify({
            errorCode: capturedError ? capturedError.errorCode : null,
            statusCode: capturedError ? capturedError.statusCode : null,
            message: capturedError ? capturedError.message : null
        }));
        """
        result = self._execute_node_test(node_script)
        self.assertEqual(result["errorCode"], "UNAUTHORIZED")
        self.assertEqual(result["statusCode"], 401)

if __name__ == '__main__':
    unittest.main()
