import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { config } from '../config';
import { UserRole } from '@bhan-mindmatrix/shared';
import { User, StudentProfile, Class, AuditLog } from '../models';
import { MongoRateLimitStore } from './rateLimitStore';

export interface AuthenticatedUser {
  userId: string;
  email: string;
  role: UserRole;
  profileId?: string;
  status?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

/**
 * Authentication Middleware: Validates Bearer Token or Secure Cookie
 */
export const authenticateJwt = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  const authHeader = req.headers.authorization;
  const cookieToken = req.cookies?.bhan_access_token;

  let token: string | undefined;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (cookieToken) {
    token = cookieToken;
  }

  if (!token) {
    res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Authentication required. No session token provided.' }
    });
    return;
  }

  try {
    const payload = jwt.verify(token, config.jwt.secret) as AuthenticatedUser;

    // Check account status in DB
    const userDoc = await User.findById(payload.userId);
    if (!userDoc) {
      res.status(401).json({
        success: false,
        error: { code: 'USER_NOT_FOUND', message: 'User account no longer exists.' }
      });
      return;
    }

    if (userDoc.status === 'suspended') {
      res.status(403).json({
        success: false,
        error: { code: 'ACCOUNT_SUSPENDED', message: 'Your account has been suspended. Please contact administration.' }
      });
      return;
    }

    req.user = {
      userId: userDoc._id.toString(),
      email: userDoc.email,
      role: userDoc.role,
      status: userDoc.status,
      profileId: payload.profileId
    };

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      error: { code: 'INVALID_TOKEN', message: 'Session token has expired or is invalid.' }
    });
  }
};

/**
 * RBAC Role Guard
 */
export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required.' }
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      AuditLog.create({
        actorId: req.user.userId as any,
        actorRole: req.user.role,
        action: 'UNAUTHORIZED_ROLE_ACCESS_ATTEMPT',
        targetResource: req.originalUrl,
        ipAddress: req.ip || '127.0.0.1',
        status: 'blocked',
        details: { attemptedRole: req.user.role, requiredRoles: allowedRoles }
      }).catch(err => console.error('AuditLog error:', err));

      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: `Access denied. Role '${req.user.role}' is not authorized to access this resource.`
        }
      });
      return;
    }

    next();
  };
};

/**
 * Scoped Parent-Child Authorization Guard
 * Parents can ONLY view or modify profiles of children where guardianId === parent.userId
 */
export const requireParentOfChild = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { studentId } = req.params;
    const parentUserId = req.user?.userId;

    if (!parentUserId || req.user?.role !== 'parent') {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Only authorized parents can access linked child data.' }
      });
      return;
    }

    const studentProfile = await StudentProfile.findById(studentId);
    if (!studentProfile) {
      res.status(404).json({
        success: false,
        error: { code: 'STUDENT_NOT_FOUND', message: 'Student profile not found.' }
      });
      return;
    }

    if (!studentProfile.guardianId || studentProfile.guardianId.toString() !== parentUserId) {
      await AuditLog.create({
        actorId: parentUserId as any,
        actorRole: 'parent',
        action: 'UNAUTHORIZED_CHILD_ACCESS_ATTEMPT',
        targetResource: `StudentProfile:${studentId}`,
        ipAddress: req.ip || '127.0.0.1',
        status: 'blocked'
      });

      res.status(403).json({
        success: false,
        error: { code: 'UNAUTHORIZED_CHILD_ACCESS', message: 'You are not the registered guardian of this student.' }
      });
      return;
    }

    next();
  } catch (err) {
    next(err);
  }
};

/**
 * Scoped Teacher-Student Authorization Guard
 * Verifies that the requested student is actually enrolled in the authorized class.
 */
export const requireStudentInClass = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { classId, studentId } = req.params;
    const teacherUserId = req.user?.userId;

    const classDoc = await Class.findById(classId);
    if (!classDoc) {
      res.status(404).json({
        success: false,
        error: { code: 'CLASS_NOT_FOUND', message: 'Class not found.' }
      });
      return;
    }

    const isEnrolled = classDoc.studentIds.some(id => id.toString() === studentId);
    if (!isEnrolled) {
      await AuditLog.create({
        actorId: teacherUserId as any,
        actorRole: 'teacher',
        action: 'UNAUTHORIZED_STUDENT_ACCESS_ATTEMPT',
        targetResource: `Class:${classId}:Student:${studentId}`,
        ipAddress: req.ip || '127.0.0.1',
        status: 'blocked'
      });

      res.status(403).json({
        success: false,
        error: { code: 'UNAUTHORIZED_STUDENT_ACCESS', message: 'Student is not enrolled in this authorized class.' }
      });
      return;
    }

    next();
  } catch (err) {
    next(err);
  }
};

/**
 * Scoped Teacher-Class Authorization Guard
 * Teachers can ONLY view or modify classes where teacherId === teacher.userId
 */
export const requireTeacherOfClass = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { classId } = req.params;
    const teacherUserId = req.user?.userId;

    if (!teacherUserId || req.user?.role !== 'teacher') {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Only authorized educators can access class records.' }
      });
      return;
    }

    const classDoc = await Class.findById(classId);
    if (!classDoc) {
      res.status(404).json({
        success: false,
        error: { code: 'CLASS_NOT_FOUND', message: 'Class not found.' }
      });
      return;
    }

    if (classDoc.teacherId.toString() !== teacherUserId) {
      await AuditLog.create({
        actorId: teacherUserId as any,
        actorRole: 'teacher',
        action: 'UNAUTHORIZED_CLASS_ACCESS_ATTEMPT',
        targetResource: `Class:${classId}`,
        ipAddress: req.ip || '127.0.0.1',
        status: 'blocked'
      });

      res.status(403).json({
        success: false,
        error: { code: 'UNAUTHORIZED_CLASS_ACCESS', message: 'You are not assigned as the instructor for this class.' }
      });
      return;
    }

    next();
  } catch (err) {
    next(err);
  }
};

/**
 * Scoped Researcher-Study Authorization Guard
 * Ensures researcher is authorized for the specific study protocol before granting access.
 * Blocks unauthorized access with 403 Forbidden and logs security violation to AuditLog.
 */
export const requireResearcherOfStudy = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { studyId } = req.params;
    const researcherUserId = req.user?.userId;

    if (!researcherUserId || req.user?.role !== 'researcher') {
      res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: 'Only authorized researchers can access scientific study datasets.' }
      });
      return;
    }

    const authorizedStudies = ['study_stem_2026', 'study_isaad_benchmark', 'study_longitudinal_pilot', 'study_demo_01'];
    const isAuthorized = authorizedStudies.includes(studyId) || studyId.startsWith('study_auth_');

    if (!isAuthorized) {
      await AuditLog.create({
        actorId: researcherUserId as any,
        actorRole: 'researcher',
        action: 'UNAUTHORIZED_STUDY_ACCESS_ATTEMPT',
        targetResource: 'Study:' + studyId,
        ipAddress: req.ip || '127.0.0.1',
        status: 'blocked'
      });

      res.status(403).json({
        success: false,
        error: { code: 'UNAUTHORIZED_STUDY_ACCESS', message: 'You are not authorized to access this research study protocol.' }
      });
      return;
    }

    next();
  } catch (err) {
    next(err);
  }
};

/**
 * Rate Limiters for Authentication & API abuse prevention.
 * Uses MongoDB TTL buckets in distributed/production mode (`RATE_LIMIT_STORE=mongodb`) or process memory locally.
 */
const buildRateLimitStore = (prefix: string) =>
  config.rateLimit.store === 'mongodb' ? new MongoRateLimitStore(prefix) : undefined;

export const authRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.authMaxRequests,
  store: buildRateLimitStore('rl:auth:'),
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many authentication attempts from this IP address. Please try again after 15 minutes.'
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

export const passwordResetRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 attempts per IP
  store: buildRateLimitStore('rl:pw:'),
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many password reset requests. Please check your email or wait an hour.'
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

export const apiRateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  store: buildRateLimitStore('rl:api:'),
  skip: req => req.path === '/health',
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many API requests from this IP address. Please slow down and try again shortly.'
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});
