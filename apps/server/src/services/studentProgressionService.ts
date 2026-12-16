import mongoose from 'mongoose';
import {
  ACHIEVEMENT_DEFINITIONS,
  DAILY_MISSION_TEMPLATES,
  GAME_CATALOGUE,
  ICognitiveProfileRadar,
  IMission,
  IActivityFeedItem,
  SUBJECT_WORLDS,
  WEEKLY_MISSION_TEMPLATES,
  WorldSlug
} from '@bhan-mindmatrix/shared';
import {
  Achievement,
  Attempt,
  GameSession,
  Mission,
  StudentProfile,
  IStudentProfileDocument
} from '../models';
import { AnalyticsService, FormativeCognitiveProfile } from './analyticsService';
import { AppError } from '../middleware/errorHandler';

const WORLD_EMOJI_MAP: Record<WorldSlug, string> = {
  math: '🔢',
  science: '🔬',
  code: '💻',
  bio: '🌿',
  discovery: '🗺️',
  creative: '🎨'
};

const WORLD_FEATURED_GAME_MAP: Record<WorldSlug, string> = {
  math: 'Pattern Detective',
  science: 'Experiment Predictor',
  code: 'Robot Maze',
  bio: 'Body Mapper',
  discovery: 'Map Navigator',
  creative: 'Tangram Quest'
};

const GAME_WORLD_LOOKUP: Record<string, WorldSlug> = GAME_CATALOGUE.reduce(
  (acc, game) => {
    acc[game.slug] = game.world as WorldSlug;
    return acc;
  },
  {} as Record<string, WorldSlug>
);

export function resolveWorldForGame(gameSlug: string): WorldSlug | undefined {
  return GAME_WORLD_LOOKUP[gameSlug];
}

export interface StudentIdentityContext {
  userId: mongoose.Types.ObjectId;
  profileId: mongoose.Types.ObjectId;
  profile: IStudentProfileDocument;
}

export interface EnrichedMissionView {
  id: string;
  missionTemplateId: string;
  title: string;
  description: string;
  emoji: string;
  frequency: 'daily' | 'weekly';
  status: 'active' | 'completed' | 'expired';
  progress: number;
  target: number;
  xpReward: number;
  /** Recorded milestone metadata on the Mission ledger; not separately credited into StudentProfile.xpTotal. */
  xpAwarded: number;
  xpCreditedToBalance: false;
  expiresAt: Date;
  completedAt?: Date;
}

function getUtcDayBounds(reference = new Date()): { dayStart: Date; dayEnd: Date } {
  const dayStart = new Date(Date.UTC(reference.getUTCFullYear(), reference.getUTCMonth(), reference.getUTCDate(), 0, 0, 0, 0));
  const dayEnd = new Date(Date.UTC(reference.getUTCFullYear(), reference.getUTCMonth(), reference.getUTCDate(), 23, 59, 59, 999));
  return { dayStart, dayEnd };
}

function getWeeklyBounds(reference = new Date()): { weekStart: Date; weekEnd: Date } {
  const weekStart = new Date(reference.getTime() - 7 * 24 * 60 * 60 * 1000);
  const weekEnd = new Date(reference.getTime() + 7 * 24 * 60 * 60 * 1000);
  return { weekStart, weekEnd };
}

function toUtcDateKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export class StudentProgressionService {
  /**
   * Authoritative policy clarifying Mission/Achievement reward metadata vs StudentProfile.xpTotal.
   */
  public static readonly XP_ACCOUNTING_POLICY = {
    creditedToProfileXp: false,
    authoritativeSource: 'gameplay_attempts_and_session_completion',
    note:
      'Mission and achievement xpReward/xpAwarded values record milestone metadata only; StudentProfile.xpTotal is credited exclusively by verified gameplay attempts (+50/+25 XP) and session completion bonuses (+25 XP).'
  } as const;

  /**
   * Resolves canonical User._id <-> StudentProfile._id pair cleanly for a student user.
   */
  public static async resolveStudentContext(userId: string): Promise<StudentIdentityContext> {
    const profile = await StudentProfile.findOne({ userId });
    if (!profile) {
      throw new AppError('Student profile not found', 404, 'PROFILE_NOT_FOUND');
    }
    return {
      userId: profile.userId,
      profileId: profile._id as mongoose.Types.ObjectId,
      profile
    };
  }

  /**
   * Matches either User._id (canonical Mission/Achievement ref) or StudentProfile._id non-destructively.
   */
  public static buildStudentRefMatch(userId: mongoose.Types.ObjectId, profileId: mongoose.Types.ObjectId) {
    return { $in: [userId, profileId] };
  }

  /**
   * Computes current daily streak & whether the student has completed/active play today (UTC).
   */
  public static computeStreakMetrics(completedSessions: any[]): { streakDays: number; isActiveToday: boolean } {
    if (!completedSessions.length) {
      return { streakDays: 0, isActiveToday: false };
    }

    const activeDays = new Set<string>();
    for (const s of completedSessions) {
      const stamp = s.completedAt || s.startedAt || s.createdAt;
      if (stamp) {
        activeDays.add(toUtcDateKey(new Date(stamp)));
      }
    }

    const now = new Date();
    const todayKey = toUtcDateKey(now);
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const yesterdayKey = toUtcDateKey(yesterday);
    const isActiveToday = activeDays.has(todayKey);

    if (!isActiveToday && !activeDays.has(yesterdayKey)) {
      return { streakDays: 0, isActiveToday: false };
    }

    let cursor = new Date(isActiveToday ? now : yesterday);
    let streakDays = 0;
    while (activeDays.has(toUtcDateKey(cursor))) {
      streakDays += 1;
      cursor = new Date(cursor.getTime() - 24 * 60 * 60 * 1000);
    }

    return { streakDays, isActiveToday };
  }

  private static computeMissionProgress(
    template: IMission,
    windowSessions: any[],
    allCompletedSessions: any[]
  ): number {
    const cond = template.condition;
    if (!cond) return 0;

    switch (cond.type) {
      case 'complete_game': {
        const filtered = cond.worldSlug
          ? windowSessions.filter(s => resolveWorldForGame(s.gameSlug) === cond.worldSlug)
          : windowSessions;
        return filtered.length;
      }
      case 'explore_world': {
        return new Set(windowSessions.map(s => resolveWorldForGame(s.gameSlug)).filter(Boolean)).size;
      }
      case 'complete_different_games': {
        return new Set(windowSessions.map(s => s.gameSlug).filter(Boolean)).size;
      }
      case 'practice_skill': {
        // Count sessions in window replaying a gameSlug completed in an earlier session
        const countsBySlug: Record<string, number> = {};
        for (const s of allCompletedSessions) {
          countsBySlug[s.gameSlug] = (countsBySlug[s.gameSlug] || 0) + 1;
        }
        return windowSessions.filter(s => (countsBySlug[s.gameSlug] || 0) >= 2).length;
      }
      case 'return_to_world': {
        const sorted = [...allCompletedSessions].sort(
          (a, b) => new Date(a.completedAt || a.startedAt).getTime() - new Date(b.completedAt || b.startedAt).getTime()
        );
        const lastSeenWorld: Record<string, number> = {};
        let returnsCount = 0;
        const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
        for (const s of sorted) {
          const ts = new Date(s.completedAt || s.startedAt).getTime();
          const world = resolveWorldForGame(s.gameSlug);
          if (!world) continue;
          const prevTs = lastSeenWorld[world];
          if (prevTs && ts - prevTs >= THREE_DAYS_MS) {
            returnsCount += 1;
          }
          lastSeenWorld[world] = ts;
        }
        return returnsCount;
      }
      default:
        return 0;
    }
  }

  /**
   * Ensures active daily & weekly Mission documents exist and synchronizes their progress against completed sessions.
   */
  public static async syncAndFetchMissions(
    userId: mongoose.Types.ObjectId,
    profileId: mongoose.Types.ObjectId,
    completedSessions: any[]
  ): Promise<{ daily: EnrichedMissionView[]; weekly: EnrichedMissionView[] }> {
    const now = new Date();
    const { dayStart, dayEnd } = getUtcDayBounds(now);
    const { weekStart, weekEnd } = getWeeklyBounds(now);
    const refMatch = StudentProgressionService.buildStudentRefMatch(userId, profileId);

    const existingActive = await Mission.find({
      studentId: refMatch,
      expiresAt: { $gt: now }
    });

    const allTemplates: Array<{ template: IMission; expiresAt: Date; windowStart: Date }> = [
      ...DAILY_MISSION_TEMPLATES.map(template => ({ template, expiresAt: dayEnd, windowStart: dayStart })),
      ...WEEKLY_MISSION_TEMPLATES.map(template => ({ template, expiresAt: weekEnd, windowStart: weekStart }))
    ];

    const byTemplateId = new Map<string, any>();
    for (const m of existingActive) {
      if (!byTemplateId.has(m.missionTemplateId)) {
        byTemplateId.set(m.missionTemplateId, m);
      }
    }

    const docsToCreate: any[] = [];
    for (const { template, expiresAt, windowStart } of allTemplates) {
      const windowSessions = completedSessions.filter(s => {
        const ts = new Date(s.completedAt || s.startedAt || s.createdAt);
        return ts >= windowStart;
      });
      const rawProgress = StudentProgressionService.computeMissionProgress(template, windowSessions, completedSessions);
      const target = template.condition.threshold;
      const clampedProgress = Math.min(rawProgress, target);
      const reached = clampedProgress >= target;

      const existing = byTemplateId.get(template.id);
      if (!existing) {
        docsToCreate.push({
          studentId: userId,
          missionTemplateId: template.id,
          frequency: template.frequency,
          status: reached ? 'completed' : 'active',
          progress: clampedProgress,
          target,
          assignedAt: now,
          ...(reached ? { completedAt: now, xpAwarded: template.xpReward } : { xpAwarded: 0 }),
          expiresAt
        });
      } else {
        const nextStatus = existing.status === 'completed' || reached ? 'completed' : 'active';
        const nextProgress = Math.max(existing.progress || 0, clampedProgress);
        if (nextStatus !== existing.status || nextProgress !== existing.progress) {
          existing.status = nextStatus;
          existing.progress = nextProgress;
          if (nextStatus === 'completed' && !existing.completedAt) {
            existing.completedAt = now;
            existing.xpAwarded = template.xpReward;
          }
          await existing.save();
        }
      }
    }

    if (docsToCreate.length > 0) {
      const created = await Mission.insertMany(docsToCreate);
      for (const doc of created) {
        byTemplateId.set(doc.missionTemplateId, doc);
      }
    }

    const toView = (template: IMission): EnrichedMissionView => {
      const doc = byTemplateId.get(template.id);
      return {
        id: doc ? String(doc._id) : template.id,
        missionTemplateId: template.id,
        title: template.title,
        description: template.description,
        emoji: template.emoji,
        frequency: template.frequency,
        status: doc?.status || 'active',
        progress: doc?.progress ?? 0,
        target: doc?.target ?? template.condition.threshold,
        xpReward: template.xpReward,
        xpAwarded: doc?.xpAwarded ?? 0,
        xpCreditedToBalance: false,
        expiresAt: doc?.expiresAt ?? now,
        completedAt: doc?.completedAt
      };
    };

    return {
      daily: DAILY_MISSION_TEMPLATES.map(toView),
      weekly: WEEKLY_MISSION_TEMPLATES.map(toView)
    };
  }

  /**
   * Evaluates and idempotently awards ACHIEVEMENT_DEFINITIONS matching student history.
   */
  public static async syncAchievements(
    profile: IStudentProfileDocument,
    completedSessions: any[],
    streakDays: number
  ): Promise<string[]> {
    const refMatch = StudentProgressionService.buildStudentRefMatch(
      profile.userId,
      profile._id as mongoose.Types.ObjectId
    );
    const existing = await Achievement.find({ studentId: refMatch });
    const unlockedSet = new Set(existing.map(a => a.achievementId));

    const worldCounts: Record<string, number> = {};
    let perfectCount = 0;
    for (const s of completedSessions) {
      const world = resolveWorldForGame(s.gameSlug);
      if (world) {
        worldCounts[world] = (worldCounts[world] || 0) + 1;
      }
      if (s.totalQuestions > 0 && s.totalCorrect >= s.totalQuestions) {
        perfectCount += 1;
      }
    }
    const distinctWorldsCount = Object.keys(worldCounts).length;

    const newlyUnlocked: string[] = [];
    for (const def of ACHIEVEMENT_DEFINITIONS) {
      if (unlockedSet.has(def.id)) continue;

      let qualified = false;
      const c = def.condition;
      if (c.type === 'first_game') qualified = completedSessions.length >= c.threshold;
      else if (c.type === 'games_completed') {
        const count = c.worldSlug ? (worldCounts[c.worldSlug] || 0) : completedSessions.length;
        qualified = count >= c.threshold;
      } else if (c.type === 'streak_days') qualified = streakDays >= c.threshold;
      else if (c.type === 'worlds_explored') qualified = distinctWorldsCount >= c.threshold;
      else if (c.type === 'perfect_score') qualified = perfectCount >= c.threshold;
      else if (c.type === 'xp_earned') qualified = profile.xpTotal >= c.threshold;

      if (qualified) {
        try {
          await Achievement.create({
            studentId: profile.userId,
            achievementId: def.id,
            unlockedAt: new Date(),
            xpAwarded: def.xpReward
          });
          newlyUnlocked.push(def.id);
          unlockedSet.add(def.id);
        } catch (err: any) {
          if (err?.code !== 11000) throw err;
        }
      }
    }

    return newlyUnlocked;
  }

  /**
   * Synchronizes streakDays, Mission progress, and Achievement unlocks when a GameSession completes.
   */
  public static async syncProgressionOnSessionComplete(profileId: string): Promise<{
    streakDays: number;
    newlyUnlockedAchievements: string[];
  }> {
    const profile = await StudentProfile.findById(profileId);
    if (!profile) {
      return { streakDays: 0, newlyUnlockedAchievements: [] };
    }

    const completedSessions = await GameSession.find({
      studentId: profile._id,
      status: 'completed'
    }).sort({ completedAt: -1 });

    const { streakDays } = StudentProgressionService.computeStreakMetrics(completedSessions);
    if (profile.streakDays !== streakDays) {
      profile.streakDays = streakDays;
      await profile.save();
    }

    await StudentProgressionService.syncAndFetchMissions(
      profile.userId,
      profile._id as mongoose.Types.ObjectId,
      completedSessions
    );
    const newlyUnlockedAchievements = await StudentProgressionService.syncAchievements(
      profile,
      completedSessions,
      streakDays
    );

    return { streakDays, newlyUnlockedAchievements };
  }

  /**
   * Summarizes completion counts and engagement per Subject World for Worlds Hub UI.
   */
  public static buildWorldSummaries(allSessions: any[], attempts: any[]) {
    const attemptsByGame: Record<string, Set<string>> = {};
    for (const a of attempts) {
      if (a.isCorrect && a.gameSlug && a.questionId) {
        if (!attemptsByGame[a.gameSlug]) attemptsByGame[a.gameSlug] = new Set();
        attemptsByGame[a.gameSlug].add(String(a.questionId));
      }
    }

    return Object.values(SUBJECT_WORLDS).map(world => {
      const worldSessions = allSessions.filter(s => resolveWorldForGame(s.gameSlug) === world.slug);
      const completedWorldSessions = worldSessions.filter(s => s.status === 'completed');
      const completedGameSlugs = Array.from(new Set(completedWorldSessions.map(s => s.gameSlug)));
      const lastPlayedSession = [...worldSessions].sort(
        (a, b) => new Date(b.startedAt || b.createdAt).getTime() - new Date(a.startedAt || a.createdAt).getTime()
      )[0];

      return {
        slug: world.slug,
        name: world.name,
        description: world.description,
        themeColor: world.themeColor,
        emoji: WORLD_EMOJI_MAP[world.slug],
        featuredGame: WORLD_FEATURED_GAME_MAP[world.slug],
        totalGames: world.totalGames,
        gamesCompleted: completedGameSlugs.length,
        completedGameSlugs,
        sessionsTotal: worldSessions.length,
        sessionsCompleted: completedWorldSessions.length,
        distinctQuestionsSolved: GAME_CATALOGUE
          .filter(g => g.world === world.slug)
          .reduce((acc, g) => acc + (attemptsByGame[g.slug]?.size || 0), 0),
        lastPlayedAt: lastPlayedSession ? (lastPlayedSession.completedAt || lastPlayedSession.startedAt) : null
      };
    });
  }

  /**
   * Maps formative dimension scores (>= M_q = 5) into normalized radar coordinates without fabricating scores below M_q.
   */
  public static buildCognitiveRadar(
    cognitiveProfile: FormativeCognitiveProfile
  ): {
    radar: ICognitiveProfileRadar;
    sufficientDimensionsCount: number;
    hasSufficientData: boolean;
  } {
    const toNorm = (key: string): number => {
      const dim = cognitiveProfile.dimensions[key];
      if (!dim || dim.score === null) return 0;
      return Number((dim.score / 100).toFixed(2));
    };

    const sufficientDimensionsCount = Object.values(cognitiveProfile.dimensions).filter(
      d => d.score !== null
    ).length;

    const radar: ICognitiveProfileRadar = {
      patternRecognition: toNorm('Pattern Recognition'),
      numericalReasoning: toNorm('Working Memory'),
      logicalDeduction: toNorm('Hypothesis Testing'),
      spatialRotation: toNorm('Spatial Reasoning'),
      algorithmicLogic: toNorm('Algorithmic Thinking'),
      classification: toNorm('Attentional Focus'),
      processingSpeed: 0, // Speed strictly excluded from cognitive ability indicators
      cognitiveFlexibility: toNorm('Metacognitive Regulation')
    };

    return {
      radar,
      sufficientDimensionsCount,
      hasSufficientData: sufficientDimensionsCount > 0
    };
  }

  /**
   * Builds recent student telemetry feed items from completed sessions and unlocked achievements.
   */
  public static buildActivityFeed(
    completedSessions: any[],
    unlockedAchievements: Array<{ achievementId: string; unlockedAt: Date }>
  ): IActivityFeedItem[] {
    const items: IActivityFeedItem[] = [];

    for (const s of completedSessions.slice(0, 8)) {
      const gameMeta = GAME_CATALOGUE.find(g => g.slug === s.gameSlug);
      const worldKey = resolveWorldForGame(s.gameSlug) || 'math';
      const worldMeta = SUBJECT_WORLDS[worldKey];
      items.push({
        id: `session-${s._id}`,
        type: 'game_completed',
        title: `${gameMeta?.name || s.gameSlug} Completed`,
        description: `Tier ${s.endingTier ?? s.currentTier ?? 1} in ${worldMeta?.name || worldKey} (${s.totalCorrect}/${s.totalQuestions} correct)`,
        emoji: WORLD_EMOJI_MAP[worldKey] || '🎮',
        timestamp: s.completedAt || s.startedAt || s.createdAt
      });
    }

    for (const ua of unlockedAchievements.slice(0, 5)) {
      const def = ACHIEVEMENT_DEFINITIONS.find(a => a.id === ua.achievementId);
      if (def) {
        items.push({
          id: `ach-${ua.achievementId}`,
          type: 'achievement_unlocked',
          title: `Badge Unlocked: ${def.name}`,
          description: def.description,
          emoji: def.emoji,
          timestamp: ua.unlockedAt
        });
      }
    }

    return items
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 8);
  }
}
