import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import {
  Achievement,
  Attempt,
  GameSession,
  StudentProfile
} from '../models';
import { AppError } from '../middleware/errorHandler';
import {
  ACHIEVEMENT_DEFINITIONS,
  AVATAR_CATALOGUE,
  GAME_CATALOGUE,
  getLevelForXP,
  getXPProgressToNextLevel,
  LEVEL_DEFINITIONS,
  SUBJECT_WORLDS,
  WorldSlug
} from '@bhan-mindmatrix/shared';
import { AnalyticsService } from '../services/analyticsService';
import { resolveWorldForGame, StudentProgressionService } from '../services/studentProgressionService';

const PLAYABLE_GAME_SLUGS = new Set([
  'pattern-detective',
  'experiment-predictor',
  'robot-maze',
  'body-mapper',
  'map-navigator',
  'tangram-quest'
]);

export class StudentController {
  /**
   * GET /api/v1/student/profile
   * Returns authenticated student profile
   */
  public static async getProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { profile } = await StudentProgressionService.resolveStudentContext(req.user!.userId);
      res.status(200).json({
        success: true,
        data: profile
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * PUT /api/v1/student/profile/avatar
   * Validates avatarId against AVATAR_CATALOGUE and level unlock rules before saving
   */
  public static async updateAvatar(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { profile } = await StudentProgressionService.resolveStudentContext(req.user!.userId);
      const { avatarId } = req.body;

      const validAvatar = AVATAR_CATALOGUE.find(a => a.id === avatarId);
      if (!validAvatar) {
        throw new AppError('Invalid avatar selection', 400, 'INVALID_AVATAR');
      }

      if (
        validAvatar.unlockCondition === 'level' &&
        (validAvatar.requiredLevel || 1) > profile.level
      ) {
        throw new AppError(
          `Avatar unlocks at Level ${validAvatar.requiredLevel}.`,
          403,
          'AVATAR_LOCKED'
        );
      }

      const updated = await StudentProfile.findByIdAndUpdate(
        profile._id,
        { $set: { avatarId } },
        { new: true }
      );

      res.status(200).json({
        success: true,
        data: updated
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/student/dashboard
   * Returns aggregated authoritative student dashboard overview
   */
  public static async getDashboard(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, profileId, profile } = await StudentProgressionService.resolveStudentContext(
        req.user!.userId
      );

      const [allSessions, attempts, unlockedAchievements] = await Promise.all([
        GameSession.find({ studentId: profileId }).sort({ startedAt: -1 }),
        Attempt.find({ studentId: profileId }).sort({ timestamp: -1 }),
        Achievement.find({
          studentId: StudentProgressionService.buildStudentRefMatch(userId, profileId)
        }).sort({ unlockedAt: -1 })
      ]);

      const completedSessions = allSessions.filter(s => s.status === 'completed');
      const { streakDays, isActiveToday } = StudentProgressionService.computeStreakMetrics(completedSessions);
      const missions = await StudentProgressionService.syncAndFetchMissions(
        userId,
        profileId,
        completedSessions
      );

      const levelInfo = getLevelForXP(profile.xpTotal);
      const nextLevelIdx = LEVEL_DEFINITIONS.findIndex(l => l.level === levelInfo.level) + 1;
      const nextLevelInfo =
        nextLevelIdx < LEVEL_DEFINITIONS.length
          ? LEVEL_DEFINITIONS[nextLevelIdx]
          : LEVEL_DEFINITIONS[LEVEL_DEFINITIONS.length - 1];
      const xpProgress = getXPProgressToNextLevel(profile.xpTotal);
      const worlds = StudentProgressionService.buildWorldSummaries(allSessions, attempts);
      const worldsExplored = worlds.filter(w => w.sessionsTotal > 0).length;
      const avatarMeta = AVATAR_CATALOGUE.find(a => a.id === profile.avatarId) || AVATAR_CATALOGUE[0];

      res.status(200).json({
        success: true,
        data: {
          profile,
          avatar: avatarMeta,
          levelInfo,
          nextLevelInfo,
          xpProgress,
          stats: {
            gamesCompleted: completedSessions.length,
            totalSessions: allSessions.length,
            worldsExplored,
            streakDays,
            isActiveToday
          },
          worlds,
          activeMissions: [...missions.daily, ...missions.weekly],
          recentAchievements: unlockedAchievements.map(ua => {
            const def = ACHIEVEMENT_DEFINITIONS.find(a => a.id === ua.achievementId);
            return {
              achievementId: ua.achievementId,
              name: def?.name || ua.achievementId,
              description: def?.description || '',
              emoji: def?.emoji || '🏆',
              xpAwarded: ua.xpAwarded,
              xpCreditedToBalance: false,
              unlockedAt: ua.unlockedAt
            };
          }),
          xpAccounting: StudentProgressionService.XP_ACCOUNTING_POLICY,
          recentActivity: StudentProgressionService.buildActivityFeed(
            completedSessions,
            unlockedAchievements
          ),
          nonDiagnosticDisclaimer: AnalyticsService.NON_DIAGNOSTIC_DISCLOSURE
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/student/progress
   * Returns formative cognitive analytics (M_q >= 5 gated), pacing, achievements, and non-diagnostic disclosures
   */
  public static async getProgress(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, profileId, profile } = await StudentProgressionService.resolveStudentContext(
        req.user!.userId
      );

      const [allSessions, attempts, unlockedAchievements] = await Promise.all([
        GameSession.find({ studentId: profileId }).sort({ startedAt: -1 }),
        Attempt.find({ studentId: profileId }).sort({ timestamp: 1 }),
        Achievement.find({
          studentId: StudentProgressionService.buildStudentRefMatch(userId, profileId)
        })
      ]);

      const performance = AnalyticsService.calculatePerformanceMetrics(attempts);
      const engagement = AnalyticsService.calculateEngagementMetrics(allSessions);
      const timingSummary = AnalyticsService.calculateTimingSummary(attempts);
      const cognitiveProfile = AnalyticsService.calculateFormativeCognitiveProfile(attempts);
      const interestDiscovery = AnalyticsService.calculateInterestDiscovery(allSessions);
      const { radar, sufficientDimensionsCount, hasSufficientData } =
        StudentProgressionService.buildCognitiveRadar(cognitiveProfile);

      const unlockedById = new Map(unlockedAchievements.map(a => [a.achievementId, a]));
      const achievements = ACHIEVEMENT_DEFINITIONS.map(def => {
        const record = unlockedById.get(def.id);
        return {
          ...def,
          isUnlocked: Boolean(record),
          unlockedAt: record?.unlockedAt || null,
          xpAwarded: record?.xpAwarded || 0,
          xpCreditedToBalance: false
        };
      });

      const worldsExplored = new Set(
        allSessions.map(s => resolveWorldForGame(s.gameSlug)).filter(Boolean)
      ).size;
      const totalHintsOpened = attempts.reduce((sum, a) => sum + (a.hintsUsedCount || 0), 0);

      res.status(200).json({
        success: true,
        data: {
          profile,
          summary: {
            worldsExplored,
            totalWorlds: Object.keys(SUBJECT_WORLDS).length,
            totalSessions: allSessions.length,
            completedSessions: allSessions.filter(s => s.status === 'completed').length,
            distinctQuestions: performance.distinctQuestions,
            totalAttempts: performance.totalAttempts,
            hintsPerAttempt:
              performance.totalAttempts > 0
                ? Number((totalHintsOpened / performance.totalAttempts).toFixed(2))
                : null
          },
          performance,
          engagement,
          timingSummary,
          cognitiveProfile,
          radar,
          hasSufficientData,
          sufficientDimensionsCount,
          interestDiscovery,
          achievements,
          xpAccounting: StudentProgressionService.XP_ACCOUNTING_POLICY,
          nonDiagnosticDisclaimer: AnalyticsService.NON_DIAGNOSTIC_DISCLOSURE
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/student/missions
   * Returns active and completed daily/weekly missions synchronized against verified sessions
   */
  public static async getMissions(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, profileId } = await StudentProgressionService.resolveStudentContext(req.user!.userId);
      const completedSessions = await GameSession.find({
        studentId: profileId,
        status: 'completed'
      }).sort({ completedAt: -1 });

      const missions = await StudentProgressionService.syncAndFetchMissions(
        userId,
        profileId,
        completedSessions
      );

      res.status(200).json({
        success: true,
        data: {
          ...missions,
          xpAccounting: StudentProgressionService.XP_ACCOUNTING_POLICY
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/student/achievements
   * Returns unlocked and full catalog achievements for requesting student
   */
  public static async getAchievements(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, profileId } = await StudentProgressionService.resolveStudentContext(req.user!.userId);
      const unlocked = await Achievement.find({
        studentId: StudentProgressionService.buildStudentRefMatch(userId, profileId)
      }).sort({ unlockedAt: -1 });

      res.status(200).json({
        success: true,
        data: unlocked.map(ua => {
          const def = ACHIEVEMENT_DEFINITIONS.find(a => a.id === ua.achievementId);
          return {
            id: ua._id,
            achievementId: ua.achievementId,
            name: def?.name || ua.achievementId,
            description: def?.description || '',
            emoji: def?.emoji || '🏆',
            category: def?.category || 'exploration',
            xpAwarded: ua.xpAwarded,
            xpCreditedToBalance: false,
            unlockedAt: ua.unlockedAt
          };
        }),
        xpAccounting: StudentProgressionService.XP_ACCOUNTING_POLICY
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/student/worlds
   * Returns live completion summary across all 6 Subject Worlds
   */
  public static async getWorlds(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { profileId } = await StudentProgressionService.resolveStudentContext(req.user!.userId);
      const [allSessions, attempts] = await Promise.all([
        GameSession.find({ studentId: profileId }).sort({ startedAt: -1 }),
        Attempt.find({ studentId: profileId })
      ]);

      const worlds = StudentProgressionService.buildWorldSummaries(allSessions, attempts);

      res.status(200).json({
        success: true,
        data: { worlds }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/v1/student/worlds/:worldSlug
   * Returns detailed world progression and per-module activity counts
   */
  public static async getWorldDetail(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const worldSlug = req.params.worldSlug as WorldSlug;
      const world = SUBJECT_WORLDS[worldSlug];
      if (!world) {
        throw new AppError('Subject world not found.', 404, 'WORLD_NOT_FOUND');
      }

      const { profileId } = await StudentProgressionService.resolveStudentContext(req.user!.userId);
      const worldGameSlugs = GAME_CATALOGUE.filter(g => g.world === worldSlug).map(g => g.slug);
      const [worldSessions, worldAttempts] = await Promise.all([
        GameSession.find({ studentId: profileId, gameSlug: { $in: worldGameSlugs } }).sort({ startedAt: -1 }),
        Attempt.find({ studentId: profileId, $or: [{ subjectWorld: worldSlug }, { gameSlug: { $in: worldGameSlugs } }] })
      ]);

      const summary = StudentProgressionService.buildWorldSummaries(worldSessions, worldAttempts)
        .find(w => w.slug === worldSlug);

      const games = GAME_CATALOGUE.filter(g => g.world === worldSlug).map(g => {
        const gameSessions = worldSessions.filter(s => s.gameSlug === g.slug);
        const completed = gameSessions.filter(s => s.status === 'completed');
        const solvedQuestions = new Set(
          worldAttempts
            .filter(a => a.gameSlug === g.slug && a.isCorrect)
            .map(a => String(a.questionId))
        );
        const highestTier = gameSessions.reduce(
          (max, s) => Math.max(max, s.endingTier ?? s.currentTier ?? 1),
          1
        );

        return {
          ...g,
          isPlayable: PLAYABLE_GAME_SLUGS.has(g.slug),
          sessionsTotal: gameSessions.length,
          sessionsCompleted: completed.length,
          distinctQuestionsSolved: solvedQuestions.size,
          bestTier: gameSessions.length > 0 ? highestTier : null,
          lastPlayedAt: gameSessions[0] ? (gameSessions[0].completedAt || gameSessions[0].startedAt) : null
        };
      });

      res.status(200).json({
        success: true,
        data: {
          world: summary || { ...world, gamesCompleted: 0, sessionsCompleted: 0, sessionsTotal: 0 },
          games
        }
      });
    } catch (err) {
      next(err);
    }
  }
}
