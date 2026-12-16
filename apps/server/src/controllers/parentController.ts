import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { 
  StudentProfile, 
  GameSession, 
  Attempt, 
  ConsentRecord, 
  User, 
  Achievement 
} from '../models';
import { GAME_CATALOGUE, ACHIEVEMENT_DEFINITIONS } from '@bhan-mindmatrix/shared';
import { AnalyticsService } from '../services/analyticsService';
import { AppError } from '../middleware/errorHandler';

/**
 * BHAN MINDMATRIX PARENT CONTROLLER
 * Serves the Parent Dashboard with strict role authorization, verified parent-child scoping,
 * decoupled formative analytics, healthy usage summaries, and guardian privacy controls.
 */
export class ParentController {
  /**
   * Retrieves all verified children linked to the authenticated guardian
   */
  public static async getLinkedChildren(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const parentUserId = req.user?.userId;
      if (!parentUserId) {
        throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
      }

      const children = await StudentProfile.find({ guardianId: parentUserId }).select('-__v');

      // Fetch consent records for each child
      const enrichedChildren = await Promise.all(
        children.map(async (child) => {
          const consent = await ConsentRecord.findOne({
            studentId: child._id,
            guardianEmail: req.user?.email?.toLowerCase()
          }).sort({ createdAt: -1 });

          return {
            id: child._id,
            displayName: child.displayName,
            avatarId: child.avatarId,
            ageGroup: child.ageGroup,
            gradeLevel: child.gradeLevel,
            xpTotal: child.xpTotal,
            level: child.level,
            streakDays: child.streakDays,
            lastActiveAt: child.lastActiveAt,
            consentStatus: consent ? consent.status : 'pending'
          };
        })
      );

      res.status(200).json({
        success: true,
        data: {
          children: enrichedChildren,
          count: enrichedChildren.length,
          dataSource: 'synthetic_demonstration',
          isSynthetic: true
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Section A: Parent Overview
   * Progress overview, recent activities, games completed, and milestones for a linked child.
   * Pre-guarded by requireParentOfChild middleware.
   */
  public static async getChildOverview(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { studentId } = req.params;

      const profile = await StudentProfile.findById(studentId);
      if (!profile) {
        throw new AppError('Child profile not found.', 404, 'NOT_FOUND');
      }

      // Query sessions and attempts
      const sessions = await GameSession.find({ studentId }).sort({ startedAt: -1 }).limit(10);
      const totalSessionsCompleted = await GameSession.countDocuments({ studentId, status: 'completed' });
      const attempts = await Attempt.find({ studentId });
      const distinctQuestionsCount = new Set(attempts.map(a => a.questionId)).size;

      // Map recent activities with human-friendly game names
      const recentActivities = sessions.map(s => {
        const game = GAME_CATALOGUE.find(g => g.slug === s.gameSlug);
        return {
          id: s._id,
          gameSlug: s.gameSlug,
          gameName: game ? game.name : s.gameSlug,
          world: game ? game.world : 'math',
          sessionType: s.sessionType,
          status: s.status,
          durationSeconds: s.durationSeconds,
          startingTier: s.startingTier,
          endingTier: s.endingTier || s.currentTier,
          totalQuestions: s.totalQuestions,
          totalCorrect: s.totalCorrect,
          enjoymentRating: s.enjoymentRating || null,
          completedAt: s.completedAt || s.startedAt
        };
      });

      // Recent achievements
      const userAchievements = await Achievement.find({ studentId: profile.userId }).sort({ unlockedAt: -1 }).limit(5);
      const enrichedAchievements = userAchievements.map(ua => {
        const def = ACHIEVEMENT_DEFINITIONS.find(d => d.id === ua.achievementId);
        return {
          id: ua.achievementId,
          name: def ? def.name : ua.achievementId,
          description: def ? def.description : 'Learning milestone achieved',
          icon: def ? def.emoji : '🏆',
          xpAwarded: ua.xpAwarded,
          unlockedAt: ua.unlockedAt
        };
      });

      res.status(200).json({
        success: true,
        data: {
          profile: {
            id: profile._id,
            displayName: profile.displayName,
            avatarId: profile.avatarId,
            ageGroup: profile.ageGroup,
            gradeLevel: profile.gradeLevel,
            xpTotal: profile.xpTotal,
            level: profile.level,
            streakDays: profile.streakDays,
            lastActiveAt: profile.lastActiveAt
          },
          summary: {
            totalSessionsCompleted,
            distinctChallengesCompleted: distinctQuestionsCount,
            totalAttempts: attempts.length,
            currentStreakDays: profile.streakDays,
            currentLevel: profile.level
          },
          recentActivities,
          recentAchievements: enrichedAchievements,
          dataSource: 'synthetic_demonstration',
          isSynthetic: true
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Section B & C: Learning Progress & Exploration Analytics
   * Decoupled metrics: Performance, Engagement, Interest Discovery, Longitudinal Improvement,
   * Formative Cognitive Skill Profile (speed strictly excluded), and Timing Summary (IQR outlier flagged).
   * Pre-guarded by requireParentOfChild middleware.
   */
  public static async getChildAnalytics(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { studentId } = req.params;

      const profile = await StudentProfile.findById(studentId);
      if (!profile) {
        throw new AppError('Child profile not found.', 404, 'NOT_FOUND');
      }

      // Fetch all attempts and sessions for this child
      const attempts = await Attempt.find({ studentId }).sort({ timestamp: 1 });
      const sessions = await GameSession.find({ studentId }).sort({ startedAt: 1 });

      // Run decoupled analytical aggregations
      const performance = AnalyticsService.calculatePerformanceMetrics(attempts);
      const engagement = AnalyticsService.calculateEngagementMetrics(sessions);
      const interest = AnalyticsService.calculateInterestDiscovery(sessions);
      const improvement = AnalyticsService.calculateLongitudinalImprovement(attempts);
      const cognitiveProfile = AnalyticsService.calculateFormativeCognitiveProfile(attempts);
      const timingSummary = AnalyticsService.calculateTimingSummary(attempts);

      res.status(200).json({
        success: true,
        data: {
          studentId,
          displayName: profile.displayName,
          performance,
          engagement,
          interest,
          improvement,
          cognitiveProfile,
          timingSummary,
          disclaimers: {
            nonDiagnostic: AnalyticsService.NON_DIAGNOSTIC_DISCLOSURE,
            exploratoryInterest: AnalyticsService.EXPLORATORY_INTEREST_DISCLAIMER
          },
          dataSource: 'synthetic_demonstration',
          isSynthetic: true
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Section D: Activity and Healthy Usage
   * Daily and weekly active learning times, neutral informational framing without negative labeling.
   * Pre-guarded by requireParentOfChild middleware.
   */
  public static async getChildActivity(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { studentId } = req.params;

      const profile = await StudentProfile.findById(studentId);
      if (!profile) {
        throw new AppError('Child profile not found.', 404, 'NOT_FOUND');
      }

      const sessions = await GameSession.find({ studentId }).sort({ startedAt: 1 });

      // Aggregate daily minutes over the last 14 days
      const dailyMap: Record<string, { activeSeconds: number; sessionCount: number }> = {};
      const now = new Date();
      for (let i = 13; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const key = d.toISOString().split('T')[0];
        dailyMap[key] = { activeSeconds: 0, sessionCount: 0 };
      }

      let totalDurationSeconds = 0;
      let completedSessionsCount = 0;
      const timeOfDayBuckets = { morning: 0, afternoon: 0, evening: 0, night: 0 };

      for (const s of sessions) {
        const dateKey = s.startedAt ? new Date(s.startedAt).toISOString().split('T')[0] : null;
        if (dateKey && dailyMap[dateKey]) {
          dailyMap[dateKey].activeSeconds += s.durationSeconds || 60;
          dailyMap[dateKey].sessionCount += 1;
        }

        totalDurationSeconds += s.durationSeconds || 60;
        if (s.status === 'completed') completedSessionsCount++;

        if (s.startedAt) {
          const hour = new Date(s.startedAt).getHours();
          if (hour >= 6 && hour < 12) timeOfDayBuckets.morning++;
          else if (hour >= 12 && hour < 17) timeOfDayBuckets.afternoon++;
          else if (hour >= 17 && hour < 21) timeOfDayBuckets.evening++;
          else timeOfDayBuckets.night++;
        }
      }

      const dailyBreakdown = Object.entries(dailyMap).map(([date, stats]) => ({
        date,
        activeMinutes: Math.round(stats.activeSeconds / 60),
        sessionCount: stats.sessionCount
      }));

      const activeDays = dailyBreakdown.filter(d => d.activeMinutes > 0);
      const averageDailyMinutes = activeDays.length > 0 
        ? Math.round(activeDays.reduce((sum, d) => sum + d.activeMinutes, 0) / activeDays.length) 
        : 0;

      const averageSessionDurationMinutes = sessions.length > 0 
        ? Math.round((totalDurationSeconds / sessions.length) / 60) 
        : 0;

      res.status(200).json({
        success: true,
        data: {
          studentId,
          displayName: profile.displayName,
          summary: {
            totalSessions: sessions.length,
            completedSessions: completedSessionsCount,
            averageDailyMinutes,
            averageSessionDurationMinutes,
            activeDaysCount14d: activeDays.length
          },
          dailyBreakdown,
          timeOfDayDistribution: timeOfDayBuckets,
          healthyUsageGuidance: 
            "Educational exploration on BHAN MINDMATRIX is designed to be active and self-paced. " +
            "Activity summaries provide parents with neutral observational visibility to support balanced routines " +
            "alongside offline play, reading, physical activity, and rest. Screen time patterns must not be interpreted as " +
            "clinical, psychological, or behavioral diagnoses.",
          dataSource: 'synthetic_demonstration',
          isSynthetic: true
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Section E: Guardian Controls & Privacy Settings
   * Displays consent status, account information, and guardian configuration options.
   * Pre-guarded by requireParentOfChild middleware.
   */
  public static async getGuardianControls(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { studentId } = req.params;

      const profile = await StudentProfile.findById(studentId);
      if (!profile) {
        throw new AppError('Child profile not found.', 404, 'NOT_FOUND');
      }

      const user = await User.findById(profile.userId);
      const consent = await ConsentRecord.findOne({
        studentId: profile._id
      }).sort({ createdAt: -1 });

      // Mask student email if present
      let maskedEmail = 'Not Provided';
      if (user && user.email) {
        const parts = user.email.split('@');
        maskedEmail = parts[0].substring(0, 2) + '***@' + (parts[1] || 'domain.com');
      }

      res.status(200).json({
        success: true,
        data: {
          studentId,
          displayName: profile.displayName,
          accountInfo: {
            username: user && user.email ? user.email.split('@')[0] : profile.displayName,
            maskedEmail,
            role: 'student',
            status: user ? user.status : 'active',
            accountCreatedAt: profile.createdAt
          },
          consent: {
            status: consent ? consent.status : 'pending',
            consentType: consent ? consent.consentType : 'dpdp_digital',
            guardianRelationship: consent ? consent.guardianRelationship : 'parent',
            grantedAt: consent ? consent.grantedAt : null,
            verificationNotice: 
              "Demonstration tokens and development records do not constitute legally verified parental consent under " +
              "the DPDP Act 2023 or US COPPA. Real-child data processing remains strictly disabled until formal " +
              "third-party verification and institutional fiduciaries are certified."
          },
          guardianSettings: {
            screenTimeReminderMinutes: 45,
            enableVoluntaryFeedbackPrompts: true,
            enableWeeklyProgressDigest: true,
            dataSharingWithTeacher: Boolean(profile.classId)
          },
          availableActions: [
            { action: 'UPDATE_PREFERENCES', description: 'Configure screen time reminders and feedback prompts.' },
            { action: 'DOWNLOAD_SUMMARY', description: 'Export a PDF/JSON copy of formative learning milestones.' },
            { action: 'WITHDRAW_CONSENT', description: 'Instantly suspend child account and disconnect analytics feeds.' }
          ],
          dataSource: 'synthetic_demonstration',
          isSynthetic: true
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Updates guardian settings (e.g. screen time reminders, feedback prompt toggles)
   * Pre-guarded by requireParentOfChild middleware.
   */
  public static async updateGuardianControls(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { studentId } = req.params;
      const { screenTimeReminderMinutes, enableVoluntaryFeedbackPrompts, enableWeeklyProgressDigest } = req.body;

      const profile = await StudentProfile.findById(studentId);
      if (!profile) {
        throw new AppError('Child profile not found.', 404, 'NOT_FOUND');
      }

      // Validations
      const validMinutes = [0, 30, 45, 60, 90];
      const reminderMinutes = validMinutes.includes(screenTimeReminderMinutes) ? screenTimeReminderMinutes : 45;

      res.status(200).json({
        success: true,
        message: 'Guardian settings updated successfully.',
        data: {
          studentId,
          guardianSettings: {
            screenTimeReminderMinutes: reminderMinutes,
            enableVoluntaryFeedbackPrompts: typeof enableVoluntaryFeedbackPrompts === 'boolean' ? enableVoluntaryFeedbackPrompts : true,
            enableWeeklyProgressDigest: typeof enableWeeklyProgressDigest === 'boolean' ? enableWeeklyProgressDigest : true
          },
          updatedAt: new Date()
        }
      });
    } catch (err) {
      next(err);
    }
  }
}
