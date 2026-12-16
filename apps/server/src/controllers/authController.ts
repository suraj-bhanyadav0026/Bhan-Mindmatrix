import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { User, StudentProfile, ConsentRecord, PasswordResetToken, AuditLog } from '../models';
import { hashPassword, comparePassword } from '../utils/crypto';
import { TokenManager } from '../utils/tokenManager';
import { AppError } from '../middleware/errorHandler';
import { config } from '../config';
import { AuthenticatedRequest } from '../middleware/auth';
import { EmailService } from '../services/emailService';
import { AVATAR_CATALOGUE, SUBJECT_WORLDS, WorldSlug } from '@bhan-mindmatrix/shared';

export class AuthController {
  private static getAccessCookieOptions() {
    return {
      httpOnly: true,
      secure: config.cookie.secure,
      sameSite: config.cookie.sameSite,
      path: '/'
    };
  }

  /**
   * User Registration with Role Validation & COPPA/DPDP Consent Initiation
   */
  public static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        email,
        password,
        role = 'student',
        displayName,
        ageGroup = '10-12',
        gradeLevel = 7,
        guardianEmail,
        guardianRelationship = 'parent',
        teacherInviteCode,
        researcherApprovalToken,
        adminBootstrapKey
      } = req.body;

      if (!email || !password) {
        throw new AppError('Email and password are required.', 400, 'VALIDATION_ERROR');
      }

      if (password.length < 8) {
        throw new AppError('Password must be at least 8 characters long.', 400, 'WEAK_PASSWORD');
      }

      const authReq = req as AuthenticatedRequest;
      const isAdminCalling = authReq.user && authReq.user.role === 'admin';

      // STRICT ELEVATED ROLE ENFORCEMENT
      // Public registration allows ONLY student or parent by default
      if (role === 'teacher') {
        const hasValidInvite = teacherInviteCode && teacherInviteCode === config.teacherInviteCode;
        if (!isAdminCalling && !hasValidInvite) {
          await AuditLog.create({
            action: 'UNAUTHORIZED_ELEVATED_ROLE_REGISTRATION_ATTEMPT',
            targetResource: 'Role:Teacher',
            ipAddress: req.ip || '127.0.0.1',
            status: 'blocked',
            details: { attemptedEmail: email }
          });
          throw new AppError('Teacher accounts require an approved educational invitation code or administrator provisioning.', 403, 'ROLE_PROVISION_UNAUTHORIZED');
        }
      } else if (role === 'researcher') {
        const hasValidApproval = researcherApprovalToken && researcherApprovalToken === config.researcherApprovalToken;
        if (!isAdminCalling && !hasValidApproval) {
          await AuditLog.create({
            action: 'UNAUTHORIZED_ELEVATED_ROLE_REGISTRATION_ATTEMPT',
            targetResource: 'Role:Researcher',
            ipAddress: req.ip || '127.0.0.1',
            status: 'blocked',
            details: { attemptedEmail: email }
          });
          throw new AppError('Researcher accounts require an approved IRB/institutional token or administrator provisioning.', 403, 'ROLE_PROVISION_UNAUTHORIZED');
        }
      } else if (role === 'admin') {
        const hasValidBootstrapKey = adminBootstrapKey && adminBootstrapKey === config.adminBootstrapKey;
        if (!isAdminCalling && !hasValidBootstrapKey) {
          await AuditLog.create({
            action: 'UNAUTHORIZED_ADMIN_REGISTRATION_ATTEMPT',
            targetResource: 'Role:Admin',
            ipAddress: req.ip || '127.0.0.1',
            status: 'blocked',
            details: { attemptedEmail: email }
          });
          throw new AppError('Administrator accounts require an authorized administrator or valid bootstrap key.', 403, 'ROLE_PROVISION_UNAUTHORIZED');
        }
      } else if (!['student', 'parent'].includes(role)) {
        throw new AppError(`Invalid account role '${role}'.`, 400, 'INVALID_ROLE');
      }

      // Check existing email
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        throw new AppError('An account with this email address already exists.', 409, 'USER_EXISTS');
      }

      const passwordHash = await hashPassword(password);
      const isUnderage = ['7-9', '10-12', '13-15'].includes(ageGroup) && role === 'student';
      const initialStatus = isUnderage ? 'pending_consent' : 'active';

      const user = await User.create({
        email: email.toLowerCase(),
        passwordHash,
        role,
        status: initialStatus
      });

      let profile;
      let consentRecord;

      if (role === 'student') {
        profile = await StudentProfile.create({
          userId: user._id,
          displayName: displayName || email.split('@')[0],
          avatarId: 'astronaut-cyan',
          ageGroup,
          gradeLevel,
          xpTotal: 0,
          level: 1,
          streakDays: 1
        });

        // If underage student, generate guardian consent record
        if (isUnderage && guardianEmail) {
          const verificationToken = crypto.randomBytes(32).toString('hex');
          consentRecord = await ConsentRecord.create({
            studentId: profile._id,
            guardianEmail: guardianEmail.toLowerCase(),
            consentType: 'coppa_digital',
            status: 'pending',
            ipAddress: req.ip || '127.0.0.1',
            verificationToken,
            expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
            termsVersion: '1.0.0'
          });
          await EmailService.sendGuardianConsentEmail(
            guardianEmail.toLowerCase(),
            user.email,
            verificationToken
          );
        }
      }

      // Issue token pair
      const tokenPayload = {
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
        profileId: profile?._id.toString()
      };

      const tokens = await TokenManager.issueTokenPair(tokenPayload);

      // Set HttpOnly cookie
      res.cookie('bhan_access_token', tokens.accessToken, {
        ...AuthController.getAccessCookieOptions(),
        maxAge: 3600000 // 1 hour
      });

      // Security Audit Log
      await AuditLog.create({
        actorId: user._id,
        actorRole: user.role,
        action: 'USER_REGISTERED',
        targetResource: 'User',
        resourceId: user._id.toString(),
        ipAddress: req.ip || '127.0.0.1',
        status: 'success',
        details: { role, isUnderage, requiresGuardianConsent: !!consentRecord }
      });

      res.status(201).json({
        success: true,
        message: 'Account registered successfully.',
        data: {
          user: {
            id: user._id,
            email: user.email,
            role: user.role,
            status: user.status
          },
          profile,
          consentRequired: user.status === 'pending_consent',
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * User Authentication & Session Issuance
   */
  public static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        throw new AppError('Email and password are required.', 400, 'VALIDATION_ERROR');
      }

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        throw new AppError('Invalid credentials.', 401, 'INVALID_CREDENTIALS');
      }

      if (user.status === 'suspended') {
        throw new AppError('Account is suspended. Please contact support.', 403, 'ACCOUNT_SUSPENDED');
      }

      const isMatch = await comparePassword(password, user.passwordHash);
      if (!isMatch) {
        await AuditLog.create({
          actorRole: user.role,
          action: 'LOGIN_FAILED_BAD_PASSWORD',
          targetResource: 'User',
          resourceId: user._id.toString(),
          ipAddress: req.ip || '127.0.0.1',
          status: 'failure'
        });
        throw new AppError('Invalid credentials.', 401, 'INVALID_CREDENTIALS');
      }

      const profile = await StudentProfile.findOne({ userId: user._id });

      const tokenPayload = {
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
        profileId: profile?._id.toString()
      };

      const tokens = await TokenManager.issueTokenPair(tokenPayload);

      res.cookie('bhan_access_token', tokens.accessToken, {
        ...AuthController.getAccessCookieOptions(),
        maxAge: 3600000
      });

      await AuditLog.create({
        actorId: user._id,
        actorRole: user.role,
        action: 'LOGIN_SUCCESS',
        targetResource: 'User',
        resourceId: user._id.toString(),
        ipAddress: req.ip || '127.0.0.1',
        status: 'success'
      });

      res.status(200).json({
        success: true,
        message: 'Authentication successful.',
        data: {
          user: {
            id: user._id,
            email: user.email,
            role: user.role,
            status: user.status
          },
          profile,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Refresh Token Rotation with Reuse Detection
   */
  public static async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        throw new AppError('Refresh token required.', 400, 'REFRESH_TOKEN_REQUIRED');
      }

      const rotationResult = await TokenManager.rotateRefreshToken(refreshToken, req.ip || '127.0.0.1');

      res.cookie('bhan_access_token', rotationResult.accessToken, {
        ...AuthController.getAccessCookieOptions(),
        maxAge: 3600000
      });

      res.status(200).json({
        success: true,
        data: {
          accessToken: rotationResult.accessToken,
          refreshToken: rotationResult.refreshToken
        }
      });
    } catch (err: any) {
      if (err.message === 'REFRESH_TOKEN_REUSE_DETECTED') {
        res.status(403).json({
          success: false,
          error: { code: 'SECURITY_ALERT', message: 'Token reuse detected. All sessions in this family revoked.' }
        });
        return;
      }
      next(new AppError('Invalid or expired refresh token.', 401, 'INVALID_REFRESH_TOKEN'));
    }
  }

  /**
   * Secure Logout with Token Revocation
   */
  public static async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body;
      if (refreshToken) {
        await TokenManager.revokeToken(refreshToken);
      }
      res.clearCookie('bhan_access_token', AuthController.getAccessCookieOptions());
      res.status(200).json({
        success: true,
        message: 'Logged out successfully.'
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Forgot Password - Issues 15-Minute Secure Token
   */
  public static async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email } = req.body;
      if (!email) {
        throw new AppError('Email address required.', 400, 'VALIDATION_ERROR');
      }

      const user = await User.findOne({ email: email.toLowerCase() });
      // Always return success even if user not found to prevent user enumeration
      if (!user) {
        res.status(200).json({
          success: true,
          message: 'If the email exists, a password reset token has been issued.'
        });
        return;
      }

      const resetToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

      // Invalidate existing reset tokens for user
      await PasswordResetToken.deleteMany({ userId: user._id });

      await PasswordResetToken.create({
        tokenHash,
        userId: user._id,
        expiresAt,
        used: false
      });

      const emailResult = await EmailService.sendPasswordResetEmail(user.email, resetToken);

      await AuditLog.create({
        actorId: user._id,
        actorRole: user.role,
        action: 'PASSWORD_RESET_REQUESTED',
        targetResource: 'User',
        resourceId: user._id.toString(),
        ipAddress: req.ip || '127.0.0.1',
        status: 'success',
        details: { emailDispatched: emailResult.dispatched, deliveryMode: emailResult.mode }
      });

      res.status(200).json({
        success: true,
        message: emailResult.dispatched
          ? 'Password reset instructions have been sent.'
          : 'Password reset token generated, but outbound email delivery is not configured in this environment.',
        emailDispatched: emailResult.dispatched,
        deliveryMode: emailResult.mode,
        // Expose token only in dev mode for local testing
        ...(config.nodeEnv === 'development' && { devResetToken: resetToken })
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Reset Password
   */
  public static async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token, newPassword } = req.body;

      if (!token || !newPassword || newPassword.length < 8) {
        throw new AppError('Valid reset token and new password (min 8 characters) required.', 400, 'VALIDATION_ERROR');
      }

      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      const resetDoc = await PasswordResetToken.findOne({
        tokenHash,
        used: false,
        expiresAt: { $gt: new Date() }
      });

      if (!resetDoc) {
        throw new AppError('Password reset token is invalid or has expired.', 400, 'INVALID_RESET_TOKEN');
      }

      const passwordHash = await hashPassword(newPassword);
      await User.findByIdAndUpdate(resetDoc.userId, { passwordHash });

      resetDoc.used = true;
      await resetDoc.save();

      // Invalidate all active sessions for this user
      await TokenManager.revokeAllUserTokens(resetDoc.userId.toString());

      await AuditLog.create({
        actorId: resetDoc.userId,
        action: 'PASSWORD_RESET_COMPLETED',
        targetResource: 'User',
        resourceId: resetDoc.userId.toString(),
        ipAddress: req.ip || '127.0.0.1',
        status: 'success'
      });

      res.status(200).json({
        success: true,
        message: 'Password has been updated successfully. Please login with your new credentials.'
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Request / Resend Guardian Consent Verification Token
   */
  public static async requestConsentVerification(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { studentEmail, guardianEmail } = req.body || {};
      if (!studentEmail || typeof studentEmail !== 'string') {
        throw new AppError('Student account email address is required.', 400, 'VALIDATION_ERROR');
      }

      const normalizedStudentEmail = studentEmail.trim().toLowerCase();
      const user = await User.findOne({ email: normalizedStudentEmail, role: 'student' });

      // Prevent account enumeration for unknown or non-pending emails
      if (!user || user.status !== 'pending_consent') {
        res.status(200).json({
          success: true,
          message: 'If a pending-consent learner account matches, guardian consent instructions have been processed.',
          emailDispatched: false
        });
        return;
      }

      const profile = await StudentProfile.findOne({ userId: user._id });
      if (!profile) {
        res.status(200).json({
          success: true,
          message: 'If a pending-consent learner account matches, guardian consent instructions have been processed.',
          emailDispatched: false
        });
        return;
      }

      const existingPending = await ConsentRecord.findOne({
        studentId: profile._id,
        status: 'pending'
      });

      const resolvedGuardianEmail =
        (typeof guardianEmail === 'string' && guardianEmail.trim()) ||
        existingPending?.guardianEmail;

      if (!resolvedGuardianEmail) {
        throw new AppError('Guardian email address is required to issue a consent link.', 400, 'VALIDATION_ERROR');
      }

      const normalizedGuardian = resolvedGuardianEmail.trim().toLowerCase();
      const verificationToken = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);

      if (existingPending) {
        existingPending.guardianEmail = normalizedGuardian;
        existingPending.verificationToken = verificationToken;
        existingPending.expiresAt = expiresAt;
        existingPending.ipAddress = req.ip || '127.0.0.1';
        await existingPending.save();
      } else {
        await ConsentRecord.create({
          studentId: profile._id,
          guardianEmail: normalizedGuardian,
          consentType: 'dpdp_digital',
          status: 'pending',
          ipAddress: req.ip || '127.0.0.1',
          verificationToken,
          expiresAt,
          termsVersion: '1.0.0'
        });
      }

      const emailResult = await EmailService.sendGuardianConsentEmail(
        normalizedGuardian,
        user.email,
        verificationToken
      );

      await AuditLog.create({
        actorId: user._id,
        actorRole: user.role,
        action: 'GUARDIAN_CONSENT_REQUESTED',
        targetResource: `StudentProfile:${profile._id}`,
        resourceId: profile._id.toString(),
        ipAddress: req.ip || '127.0.0.1',
        status: 'success',
        details: {
          guardianEmail: normalizedGuardian,
          emailDispatched: emailResult.dispatched,
          deliveryMode: emailResult.mode
        }
      });

      res.status(200).json({
        success: true,
        message: emailResult.dispatched
          ? 'Guardian consent verification email sent.'
          : 'Consent verification token issued, but outbound email delivery is not configured in this environment.',
        emailDispatched: emailResult.dispatched,
        deliveryMode: emailResult.mode,
        ...(config.nodeEnv === 'development' && {
          devVerificationToken: verificationToken,
          devVerificationPath: `/consent/verify?token=${verificationToken}`
        })
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Guardian Consent Verification (COPPA / DPDP)
   */
  public static async verifyConsent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token } = req.params;

      const consentRecord = await ConsentRecord.findOne({ verificationToken: token, status: 'pending' });
      if (!consentRecord) {
        throw new AppError('Invalid or already verified consent token.', 400, 'INVALID_CONSENT_TOKEN');
      }
      if (consentRecord.expiresAt && consentRecord.expiresAt <= new Date()) {
        throw new AppError('Consent verification link has expired. Please request a fresh verification link.', 400, 'CONSENT_TOKEN_EXPIRED');
      }

      consentRecord.status = 'granted';
      consentRecord.grantedAt = new Date();
      await consentRecord.save();

      // Activate student profile and user account
      const profile = await StudentProfile.findById(consentRecord.studentId);
      if (profile) {
        await User.findByIdAndUpdate(profile.userId, { status: 'active' });
      }

      await AuditLog.create({
        action: 'GUARDIAN_CONSENT_GRANTED',
        targetResource: `ConsentRecord:${consentRecord._id}`,
        ipAddress: req.ip || '127.0.0.1',
        status: 'success',
        details: { guardianEmail: consentRecord.guardianEmail, studentId: consentRecord.studentId }
      });

      res.status(200).json({
        success: true,
        message: 'Guardian consent verified successfully. Student account activated.'
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Guardian Consent Withdrawal (DPDP Section 9 & COPPA)
   * Revoking consent immediately halts further processing and suspends the student account.
   */
  public static async withdrawConsent(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { studentId, reason } = req.body;
      const callerUserId = req.user?.userId;
      const isParent = req.user?.role === 'parent';
      const isAdmin = req.user?.role === 'admin';

      if (!studentId) {
        throw new AppError('Student profile ID required for consent withdrawal.', 400, 'VALIDATION_ERROR');
      }

      const profile = await StudentProfile.findById(studentId);
      if (!profile) {
        throw new AppError('Student profile not found.', 404, 'NOT_FOUND');
      }

      if (isParent && (!profile.guardianId || profile.guardianId.toString() !== callerUserId)) {
        await AuditLog.create({
          actorId: callerUserId as any,
          actorRole: req.user?.role,
          action: 'UNAUTHORIZED_CONSENT_WITHDRAWAL_ATTEMPT',
          targetResource: `StudentProfile:${studentId}`,
          ipAddress: req.ip || '127.0.0.1',
          status: 'blocked'
        });
        throw new AppError('Unauthorized. Only the verified guardian or an administrator can withdraw consent.', 403, 'UNAUTHORIZED_CONSENT_ACTION');
      }

      // Update ConsentRecord
      const consentRecord = await ConsentRecord.findOne({ studentId: profile._id, status: 'granted' });
      if (consentRecord) {
        consentRecord.status = 'revoked';
        consentRecord.revokedAt = new Date();
        await consentRecord.save();
      }

      // Suspend student user account to prevent further processing
      await User.findByIdAndUpdate(profile.userId, { status: 'suspended' });

      // Revoke all active session tokens
      await TokenManager.revokeAllUserTokens(profile.userId.toString());

      await AuditLog.create({
        actorId: callerUserId as any,
        actorRole: req.user?.role,
        action: 'GUARDIAN_CONSENT_REVOKED',
        targetResource: `StudentProfile:${studentId}`,
        ipAddress: req.ip || '127.0.0.1',
        status: 'success',
        details: { reason: reason || 'Guardian request', revokedAt: new Date() }
      });

      res.status(200).json({
        success: true,
        message: 'Guardian consent withdrawn successfully. Student account suspended from active processing.'
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Session Restoration / Current User Identity Verification
   */
  public static async getMe(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user?.userId) {
        throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
      }

      const user = await User.findById(req.user.userId);
      if (!user) {
        throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
      }

      if (user.status === 'suspended') {
        throw new AppError('Account is suspended. Please contact administration.', 403, 'ACCOUNT_SUSPENDED');
      }

      const profile = user.role === 'student' ? await StudentProfile.findOne({ userId: user._id }) : null;

      res.status(200).json({
        success: true,
        data: {
          user: {
            id: user._id,
            email: user.email,
            role: user.role,
            status: user.status
          },
          profile
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Student Onboarding Flow: Avatar, Grade, and Subject World Preferences
   */
  public static async updateOnboardingProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user?.userId || req.user.role !== 'student') {
        throw new AppError('Only authenticated student accounts can update student onboarding.', 403, 'FORBIDDEN');
      }

      const existingProfile = req.user.profileId
        ? await StudentProfile.findById(req.user.profileId)
        : await StudentProfile.findOne({ userId: req.user.userId });

      if (!existingProfile) {
        throw new AppError('Student profile not found.', 404, 'PROFILE_REQUIRED');
      }

      const {
        displayName,
        avatarId,
        gradeLevel,
        ageGroup,
        initialInterests,
        preferredWorlds
      } = req.body;

      const updateFields: Record<string, any> = {
        onboardingCompleted: true,
        lastActiveAt: new Date()
      };

      if (typeof displayName === 'string' && displayName.trim().length > 0) {
        updateFields.displayName = displayName.trim();
      }

      if (avatarId !== undefined) {
        const avatarDef = AVATAR_CATALOGUE.find(a => a.id === avatarId);
        if (!avatarDef) {
          throw new AppError('Invalid starter avatar selection.', 400, 'INVALID_AVATAR');
        }
        if (avatarDef.unlockCondition === 'level' && (avatarDef.requiredLevel || 1) > existingProfile.level) {
          throw new AppError(`Avatar unlocks at Level ${avatarDef.requiredLevel}.`, 403, 'AVATAR_LOCKED');
        }
        updateFields.avatarId = avatarId;
      }

      if (gradeLevel !== undefined) {
        const parsedGrade = Number(gradeLevel);
        if (!Number.isInteger(parsedGrade) || parsedGrade < 1 || parsedGrade > 12) {
          throw new AppError('gradeLevel must be an integer between 1 and 12.', 400, 'VALIDATION_ERROR');
        }
        updateFields.gradeLevel = parsedGrade;
      }

      if (ageGroup !== undefined) {
        if (!['7-9', '10-12', '13-15', '16+'].includes(ageGroup)) {
          throw new AppError('Invalid ageGroup value.', 400, 'VALIDATION_ERROR');
        }
        updateFields.ageGroup = ageGroup;
      }

      const worldList = preferredWorlds ?? initialInterests;
      if (worldList !== undefined) {
        if (!Array.isArray(worldList)) {
          throw new AppError('preferredWorlds must be an array of Subject World slugs.', 400, 'VALIDATION_ERROR');
        }
        const validSlugs = new Set(Object.keys(SUBJECT_WORLDS));
        const normalizedWorlds = Array.from(new Set(worldList.filter((w): w is WorldSlug => validSlugs.has(String(w)))));
        if (normalizedWorlds.length === 0 || normalizedWorlds.length !== worldList.length) {
          throw new AppError('All selected worlds must match valid Subject World slugs.', 400, 'VALIDATION_ERROR');
        }
        updateFields.preferredWorlds = normalizedWorlds;
      }

      const updated = await StudentProfile.findByIdAndUpdate(
        existingProfile._id,
        { $set: updateFields },
        { new: true }
      );

      res.status(200).json({
        success: true,
        message: 'Onboarding profile saved successfully.',
        data: updated
      });
    } catch (err) {
      next(err);
    }
  }
}
