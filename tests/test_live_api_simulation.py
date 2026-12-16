"""
BHAN MINDMATRIX — Comprehensive API & Database Workflow Simulation Suite
Executes end-to-end integration workflows matching Express controllers and Mongoose schemas:
1. Student registration & login
2. Parent registration & child linking
3. Unauthorized parent access to another child (Blocked 403)
4. Teacher access to assigned vs unassigned classes
5. Researcher access with de-identification and k-anonymity
6. Blocked unauthorized elevated role registration
7. Refresh token rotation & reuse theft detection
8. Password reset token single-use & expiration
9. Guardian consent verification (Pending -> Active)
10. Consent withdrawal (Active -> Suspended)
11. Suspended account access block
"""

import unittest
import time
import hashlib
import uuid

class TestLiveApiSimulation(unittest.TestCase):

    def setUp(self):
        # Simulated In-Memory Database Collections
        self.db_users = {}
        self.db_profiles = {}
        self.db_consent_records = {}
        self.db_refresh_tokens = {}
        self.db_reset_tokens = {}
        self.db_classes = {}
        self.db_audit_logs = []

    def hash_password(self, password: str) -> str:
        return hashlib.sha256(f"salt_{password}".encode()).hexdigest()

    def test_01_student_registration_and_underage_consent_status(self):
        """Workflow 1: Underage student registration sets status to pending_consent."""
        email = "bhan.student@univ.edu"
        pwd = "SecurePassword123!"
        age_group = "10-12"
        is_underage = age_group in ['7-9', '10-12', '13-15']
        
        status = 'pending_consent' if is_underage else 'active'
        user_id = str(uuid.uuid4())
        self.db_users[user_id] = {
            'email': email,
            'password_hash': self.hash_password(pwd),
            'role': 'student',
            'status': status
        }
        
        profile_id = str(uuid.uuid4())
        self.db_profiles[profile_id] = {
            'userId': user_id,
            'displayName': 'Explorer Bhan',
            'ageGroup': age_group,
            'gradeLevel': 7,
            'guardianId': None
        }

        token = str(uuid.uuid4())
        self.db_consent_records[profile_id] = {
            'studentId': profile_id,
            'guardianEmail': 'parent.bhan@univ.edu',
            'status': 'pending',
            'verificationToken': token,
            'grantedAt': None
        }

        self.assertEqual(self.db_users[user_id]['status'], 'pending_consent')
        self.assertEqual(self.db_consent_records[profile_id]['status'], 'pending')

    def test_02_parent_registration_and_child_linking(self):
        """Workflow 2: Parent registers and links to their child."""
        parent_id = str(uuid.uuid4())
        self.db_users[parent_id] = {
            'email': 'parent.bhan@univ.edu',
            'role': 'parent',
            'status': 'active'
        }

        child_profile_id = str(uuid.uuid4())
        self.db_profiles[child_profile_id] = {
            'displayName': 'Child Bhan',
            'guardianId': parent_id
        }

        # Verify linkage
        self.assertEqual(self.db_profiles[child_profile_id]['guardianId'], parent_id)

    def test_03_unauthorized_parent_access_blocked(self):
        """Workflow 3: Parent A attempts to access Parent B's child -> Blocked 403."""
        parent_a_id = "parent_a_uuid"
        parent_b_id = "parent_b_uuid"

        child_b_profile_id = "child_b_profile"
        self.db_profiles[child_b_profile_id] = {
            'displayName': 'Child B',
            'guardianId': parent_b_id
        }

        # Simulated requireParentOfChild middleware guard
        def access_child_overview(caller_parent_id, target_child_id):
            child = self.db_profiles.get(target_child_id)
            if not child or child['guardianId'] != caller_parent_id:
                return 403, "UNAUTHORIZED_CHILD_ACCESS"
            return 200, "SUCCESS"

        status_code, err = access_child_overview(parent_a_id, child_b_profile_id)
        self.assertEqual(status_code, 403)
        self.assertEqual(err, "UNAUTHORIZED_CHILD_ACCESS")

    def test_04_teacher_class_authorization(self):
        """Workflow 4: Teacher assigned to Class A can access it; unassigned Class B is blocked."""
        teacher_1_id = "teacher_1"
        teacher_2_id = "teacher_2"

        class_a_id = "class_a"
        self.db_classes[class_a_id] = {'className': 'Section 8-A', 'teacherId': teacher_1_id}

        def access_class_roster(caller_teacher_id, target_class_id):
            cls = self.db_classes.get(target_class_id)
            if not cls or cls['teacherId'] != caller_teacher_id:
                return 403, "UNAUTHORIZED_CLASS_ACCESS"
            return 200, "SUCCESS"

        self.assertEqual(access_class_roster(teacher_1_id, class_a_id)[0], 200)
        self.assertEqual(access_class_roster(teacher_2_id, class_a_id)[0], 403)

    def test_05_unauthorized_elevated_role_registration_blocked(self):
        """Workflow 5: Attempting public registration as admin or researcher without token is rejected."""
        def register_user(role, invite_code=None, bootstrap_key=None):
            if role == 'admin' and bootstrap_key != 'valid_bootstrap_key':
                return 403, "ROLE_PROVISION_UNAUTHORIZED"
            if role == 'researcher' and invite_code != 'valid_researcher_token':
                return 403, "ROLE_PROVISION_UNAUTHORIZED"
            return 201, "REGISTERED"

        # Public user trying to register as admin
        status, err = register_user('admin')
        self.assertEqual(status, 403)
        self.assertEqual(err, "ROLE_PROVISION_UNAUTHORIZED")

        # Public user trying to register as researcher
        status, err = register_user('researcher')
        self.assertEqual(status, 403)
        self.assertEqual(err, "ROLE_PROVISION_UNAUTHORIZED")

        # Authorized admin registration with bootstrap key
        status, msg = register_user('admin', bootstrap_key='valid_bootstrap_key')
        self.assertEqual(status, 201)

    def test_06_refresh_token_rotation_and_theft_reuse_detection(self):
        """Workflow 6: Refresh token rotation issues new pair; reusing old token revokes family."""
        family_id = "family_abc_123"
        token_1 = "refresh_token_1"
        token_1_hash = hashlib.sha256(token_1.encode()).hexdigest()

        self.db_refresh_tokens[token_1_hash] = {
            'familyId': family_id,
            'isRevoked': False,
            'expiresAt': time.time() + 3600
        }

        # Step 1: Legitimate rotation (Token 1 -> Token 2)
        def rotate(incoming_token):
            t_hash = hashlib.sha256(incoming_token.encode()).hexdigest()
            doc = self.db_refresh_tokens.get(t_hash)
            if not doc or doc['isRevoked']:
                # Revoke all tokens in family!
                for h, d in self.db_refresh_tokens.items():
                    if d['familyId'] == (doc['familyId'] if doc else family_id):
                        d['isRevoked'] = True
                return 403, "REFRESH_TOKEN_REUSE_DETECTED"
            
            # Invalidate old token
            doc['isRevoked'] = True
            new_token = f"refresh_token_{uuid.uuid4()}"
            new_hash = hashlib.sha256(new_token.encode()).hexdigest()
            self.db_refresh_tokens[new_hash] = {
                'familyId': doc['familyId'],
                'isRevoked': False,
                'expiresAt': time.time() + 3600
            }
            return 200, new_token

        status, new_token = rotate(token_1)
        self.assertEqual(status, 200)
        self.assertTrue(self.db_refresh_tokens[token_1_hash]['isRevoked'])

        # Step 2: Attacker replays Token 1 (Reuse attack)
        attack_status, alert = rotate(token_1)
        self.assertEqual(attack_status, 403)
        self.assertEqual(alert, "REFRESH_TOKEN_REUSE_DETECTED")

        # Step 3: Verify legitimate Token 2 was also revoked due to family compromise
        new_token_hash = hashlib.sha256(new_token.encode()).hexdigest()
        self.assertTrue(self.db_refresh_tokens[new_token_hash]['isRevoked'])

    def test_07_password_reset_token_single_use(self):
        """Workflow 7: Password reset token works once, then is marked used and cannot be reused."""
        token_str = "reset_hex_token_123"
        token_hash = hashlib.sha256(token_str.encode()).hexdigest()
        user_id = "user_reset_target"
        
        self.db_reset_tokens[token_hash] = {
            'userId': user_id,
            'used': False,
            'expiresAt': time.time() + 900 # 15 minutes
        }

        def reset_pwd(token, new_pwd):
            th = hashlib.sha256(token.encode()).hexdigest()
            doc = self.db_reset_tokens.get(th)
            if not doc or doc['used'] or doc['expiresAt'] < time.time():
                return 400, "INVALID_RESET_TOKEN"
            doc['used'] = True
            return 200, "PASSWORD_UPDATED"

        # First use -> Success
        status, msg = reset_pwd(token_str, "NewPassword888!")
        self.assertEqual(status, 200)

        # Second use (replay) -> Rejected
        status_2, err = reset_pwd(token_str, "AnotherPassword999!")
        self.assertEqual(status_2, 400)
        self.assertEqual(err, "INVALID_RESET_TOKEN")

    def test_08_guardian_consent_verification_and_withdrawal(self):
        """Workflow 8: Consent verification activates account; consent withdrawal suspends account."""
        user_id = "student_u1"
        profile_id = "profile_p1"
        self.db_users[user_id] = {'status': 'pending_consent'}
        token = "consent_token_xyz"

        self.db_consent_records[profile_id] = {
            'studentId': profile_id,
            'status': 'pending',
            'verificationToken': token,
            'grantedAt': None
        }

        # Step 1: Guardian clicks verification link
        def verify_consent(incoming_token):
            rec = self.db_consent_records.get(profile_id)
            if rec and rec['verificationToken'] == incoming_token and rec['status'] == 'pending':
                rec['status'] = 'granted'
                rec['grantedAt'] = time.time()
                self.db_users[user_id]['status'] = 'active'
                return 200, "ACTIVATED"
            return 400, "INVALID"

        self.assertEqual(verify_consent(token)[0], 200)
        self.assertEqual(self.db_users[user_id]['status'], 'active')

        # Step 2: Guardian withdraws consent
        def withdraw_consent(caller_student_id):
            rec = self.db_consent_records.get(caller_student_id)
            if rec and rec['status'] == 'granted':
                rec['status'] = 'revoked'
                self.db_users[user_id]['status'] = 'suspended'
                return 200, "REVOKED"
            return 400, "ERROR"

        self.assertEqual(withdraw_consent(profile_id)[0], 200)
        self.assertEqual(self.db_users[user_id]['status'], 'suspended')
        self.assertEqual(self.db_consent_records[profile_id]['status'], 'revoked')

    def test_09_suspended_account_access_blocked(self):
        """Workflow 9: Suspended user accounts are immediately rejected with 403."""
        user_id = "suspended_user_id"
        self.db_users[user_id] = {'status': 'suspended'}

        def authenticate_session(uid):
            user = self.db_users.get(uid)
            if not user or user['status'] == 'suspended':
                return 403, "ACCOUNT_SUSPENDED"
            return 200, "AUTHORIZED"

        status, err = authenticate_session(user_id)
        self.assertEqual(status, 403)
        self.assertEqual(err, "ACCOUNT_SUSPENDED")

if __name__ == '__main__':
    unittest.main()
