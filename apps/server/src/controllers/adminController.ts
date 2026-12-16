import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import {
  User,
  AuditLog,
  StudentProfile,
  ConsentRecord,
  Attempt,
  GameSession,
  AdaptiveDecision,
  Class,
  BehaviourEvent
} from '../models';
import { AppError } from '../middleware/errorHandler';
import { TokenManager } from '../utils/tokenManager';
import { dbManager } from '../config/database';

export class AdminController {
  /**
   * GET /api/v1/admin/overview
   * Returns system-wide vitals, user distributions, session counts, and operational health
   */
  public static async getOverviewVitals(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const totalUsers = await User.countDocuments();

      // Aggregate users by role
      const roleAggregation = await User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]);
      const usersByRole: Record<string, number> = {
        student: 0,
        parent: 0,
        teacher: 0,
        researcher: 0,
        admin: 0
      };
      roleAggregation.forEach(r => {
        if (r._id && usersByRole.hasOwnProperty(r._id)) {
          usersByRole[r._id] = r.count;
        }
      });

      // Aggregate users by status
      const statusAggregation = await User.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);
      const usersByStatus: Record<string, number> = {
        active: 0,
        pending_consent: 0,
        suspended: 0
      };
      statusAggregation.forEach(s => {
        if (s._id && usersByStatus.hasOwnProperty(s._id)) {
          usersByStatus[s._id] = s.count;
        }
      });

      const totalClasses = await Class.countDocuments();
      const activeSessions = await GameSession.countDocuments({ status: 'in_progress' });
      const completedSessions = await GameSession.countDocuments({ status: 'completed' });
      const abandonedSessions = await GameSession.countDocuments({ status: 'abandoned' });
      const totalSessions = await GameSession.countDocuments();
      const totalAttempts = await Attempt.countDocuments();

      // Process and Database Vitals
      const dbStatus = dbManager.getStatus();
      const uptimeSeconds = process.uptime();
      const memUsage = process.memoryUsage();

      res.status(200).json({
        success: true,
        data: {
          users: {
            total: totalUsers,
            byRole: usersByRole,
            byStatus: usersByStatus
          },
          classrooms: {
            total: totalClasses
          },
          sessions: {
            total: totalSessions,
            active: activeSessions,
            completed: completedSessions,
            abandoned: abandonedSessions
          },
          telemetry: {
            totalAttempts
          },
          systemHealth: {
            status: dbStatus.isConnected ? 'healthy' : 'degraded',
            databaseConnected: dbStatus.isConnected,
            uptimeSeconds,
            memoryFootprintBytes: {
              rss: memUsage.rss,
              heapUsed: memUsage.heapUsed,
              heapTotal: memUsage.heapTotal
            }
          },
          unsupportedMetricsNotice: [
            'Host-level multi-node CPU utilization is not reported without OS agent integration.',
            'Network gateway packet bandwidth is not tracked in database telemetry.',
            'Question-level drop-off funnel steps are not recorded in session models.'
          ]
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/admin/telemetry/stats
   * Returns empirical attempt ingestion rates, hourly velocity, and adaptive engine volume
   */
  public static async getTelemetryStats(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const now = new Date();
      const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      const totalAttempts = await Attempt.countDocuments();
      const attemptsLast24h = await Attempt.countDocuments({ timestamp: { $gte: twentyFourHoursAgo } });

      // Hourly attempt ingestion velocity for past 24 hours
      const hourlyVelocity = await Attempt.aggregate([
        { $match: { timestamp: { $gte: twentyFourHoursAgo } } },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%dT%H:00:00Z', date: '$timestamp' }
            },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]);

      // Attempts distribution across 6 Subject Worlds
      const attemptsByWorld = await Attempt.aggregate([
        { $match: { subjectWorld: { $exists: true, $ne: null } } },
        { $group: { _id: '$subjectWorld', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]);

      // Micro-interaction events volume
      const totalBehaviourEvents = await BehaviourEvent.countDocuments();
      const eventsLast24h = await BehaviourEvent.countDocuments({ serverTimestamp: { $gte: twentyFourHoursAgo } });

      // Adaptive Decision Engine metrics
      const totalAdaptiveDecisions = await AdaptiveDecision.countDocuments();
      const adaptiveDecisionsLast24h = await AdaptiveDecision.countDocuments({ timestamp: { $gte: twentyFourHoursAgo } });
      const actionsBreakdown = await AdaptiveDecision.aggregate([
        { $group: { _id: '$actionTaken', count: { $sum: 1 } } }
      ]);

      res.status(200).json({
        success: true,
        data: {
          attempts: {
            totalLifetime: totalAttempts,
            last24Hours: attemptsLast24h,
            hourlyVelocity,
            distributionByWorld: attemptsByWorld
          },
          microInteractions: {
            totalLifetime: totalBehaviourEvents,
            last24Hours: eventsLast24h
          },
          adaptiveEngine: {
            totalDecisions: totalAdaptiveDecisions,
            last24Hours: adaptiveDecisionsLast24h,
            actionsDistribution: actionsBreakdown
          },
          unsupportedMetricsNotice: [
            'Real-time HTTP gateway response latency is not logged per socket connection.',
            'TCP socket bandwidth is unmetered at the application layer.'
          ]
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/admin/compliance/overview
   * Returns DPDP Act 2023 & COPPA guardian consent audit and statutory distributions
   */
  public static async getComplianceOverview(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const totalConsentRecords = await ConsentRecord.countDocuments();

      const statusAggregation = await ConsentRecord.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);
      const consentByStatus: Record<string, number> = {
        granted: 0,
        pending: 0,
        revoked: 0
      };
      statusAggregation.forEach(s => {
        if (s._id && consentByStatus.hasOwnProperty(s._id)) {
          consentByStatus[s._id] = s.count;
        }
      });

      const frameworkDistribution = await ConsentRecord.aggregate([
        { $group: { _id: '$consentType', count: { $sum: 1 } } }
      ]);

      const verificationMethodDistribution = await ConsentRecord.aggregate([
        { $group: { _id: '$verificationMethod', count: { $sum: 1 } } }
      ]);

      // Student demographic breakdown
      const studentTotal = await User.countDocuments({ role: 'student' });
      const studentActive = await User.countDocuments({ role: 'student', status: 'active' });
      const studentPending = await User.countDocuments({ role: 'student', status: 'pending_consent' });
      const studentSuspended = await User.countDocuments({ role: 'student', status: 'suspended' });

      // Recent 10 consent revocation events
      const recentRevocations = await ConsentRecord.find({ status: 'revoked' })
        .select('studentId guardianEmail revokedAt termsVersion consentType')
        .sort({ revokedAt: -1 })
        .limit(10);

      res.status(200).json({
        success: true,
        data: {
          consentSummary: {
            total: totalConsentRecords,
            granted: consentByStatus.granted,
            pending: consentByStatus.pending,
            revoked: consentByStatus.revoked
          },
          frameworkDistribution,
          verificationMethodDistribution,
          studentConsentAudit: {
            totalStudents: studentTotal,
            active: studentActive,
            pendingConsent: studentPending,
            suspended: studentSuspended
          },
          recentRevocations,
          statutoryFrameworks: [
            'DPDP Act 2023 Section 9 (Processing of Personal Data of Children)',
            'US COPPA (16 CFR Part 312)'
          ]
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * PUT /api/v1/admin/users/:userId/status
   * Administrative account status governance (suspend / reactivate)
   * Enforces:
   * 1. Self-suspension prohibition for administrators
   * 2. Only 'active' or 'suspended' transitions allowed (pending_consent is consent-driven)
   * 3. Suspension revokes all active session tokens and logs audit entry
   * 4. Reactivation of students requires verified granted guardian consent
   */
  public static async updateUserStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId } = req.params;
      const { status, reason } = req.body;
      const adminUserId = req.user?.userId;

      // Rule 1: Prevent self-suspension
      if (adminUserId && adminUserId === userId) {
        throw new AppError('Administrators cannot suspend or modify their own account status.', 400, 'SELF_SUSPENSION_PROHIBITED');
      }

      // Rule 2: Allowed statuses
      if (!status || !['active', 'suspended'].includes(status)) {
        throw new AppError(
          "Invalid status. Administrators may only set status to 'active' or 'suspended'. Status 'pending_consent' is strictly governed by the consent workflow.",
          400,
          'INVALID_STATUS_TRANSITION'
        );
      }

      const targetUser = await User.findById(userId);
      if (!targetUser) {
        throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
      }

      const priorStatus = targetUser.status;

      // Rule 4: Reactivation condition: student requires active granted consent
      if (status === 'active' && priorStatus !== 'active') {
        if (targetUser.role === 'student') {
          const profile = await StudentProfile.findOne({ userId: targetUser._id });
          if (profile) {
            const activeConsent = await ConsentRecord.findOne({
              studentId: profile._id,
              status: 'granted'
            });

            if (!activeConsent) {
              throw new AppError(
                'Cannot activate student account without verified guardian consent. Existing consent is pending, revoked, or missing.',
                400,
                'CONSENT_REQUIRED_FOR_ACTIVATION'
              );
            }
          }
        }
      }

      // Apply status change
      targetUser.status = status;
      await targetUser.save();

      // Rule 3: Revoke tokens on suspension
      if (status === 'suspended') {
        await TokenManager.revokeAllUserTokens(targetUser._id.toString());
      }

      // Create immutable audit log
      await AuditLog.create({
        actorId: req.user?.userId as any,
        actorRole: 'admin',
        action: status === 'suspended' ? 'ADMIN_SUSPENDED_USER' : 'ADMIN_ACTIVATED_USER',
        targetResource: `User:${targetUser._id}`,
        resourceId: targetUser._id.toString(),
        ipAddress: req.ip || '127.0.0.1',
        status: 'success',
        details: {
          priorStatus,
          newStatus: status,
          targetUserRole: targetUser.role,
          targetUserEmail: targetUser.email,
          reason: reason || 'Administrative action'
        }
      });

      res.status(200).json({
        success: true,
        message: `User status successfully updated to '${status}'.`,
        data: {
          userId: targetUser._id,
          email: targetUser.email,
          role: targetUser.role,
          status: targetUser.status,
          updatedAt: targetUser.updatedAt
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/admin/users
   * List all users with pagination, optional role/status filter, and audit logging
   */
  public static async listUsers(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page = 1, limit = 20, role, status } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      const filter: Record<string, any> = {};
      if (role) filter.role = String(role);
      if (status) filter.status = String(status);

      const users = await User.find(filter)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit));

      const total = await User.countDocuments(filter);

      await AuditLog.create({
        actorId: req.user?.userId as any,
        actorRole: 'admin',
        action: 'ADMIN_LISTED_USERS',
        targetResource: 'UserCollection',
        ipAddress: req.ip || '127.0.0.1',
        status: 'success',
        details: { filter, page: Number(page), limit: Number(limit) }
      });

      res.status(200).json({
        success: true,
        data: {
          users,
          pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/admin/audit-logs
   * Query immutable security audit logs with backward-compatible pagination & filters
   */
  public static async getAuditLogs(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page, limit = 100, action, actorRole, status } = req.query;

      const filter: Record<string, any> = {};
      if (action) filter.action = String(action);
      if (actorRole) filter.actorRole = String(actorRole);
      if (status) filter.status = String(status);

      const limitNum = Number(limit) || 100;
      const mongoQuery = AuditLog.find(filter).sort({ timestamp: -1 });

      if (page) {
        const pageNum = Number(page) || 1;
        const skip = (pageNum - 1) * limitNum;
        const logs = await mongoQuery.skip(skip).limit(limitNum);
        const total = await AuditLog.countDocuments(filter);

        res.status(200).json({
          success: true,
          data: logs,
          pagination: {
            total,
            page: pageNum,
            limit: limitNum,
            pages: Math.ceil(total / limitNum)
          }
        });
      } else {
        // Direct backward-compatible array payload
        const logs = await mongoQuery.limit(limitNum);
        res.status(200).json({
          success: true,
          data: logs
        });
      }
    } catch (err) {
      next(err);
    }
  }
}
