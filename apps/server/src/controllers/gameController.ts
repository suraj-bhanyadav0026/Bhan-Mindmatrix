import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { AuthenticatedRequest } from '../middleware/auth';
import {
  GameSession,
  Question,
  Attempt,
  AdaptiveDecision,
  StudentProfile,
  BehaviourEvent
} from '../models';
import {
  GAME_CATALOGUE,
  SUBJECT_WORLDS,
  INITIAL_GAMES_QUESTION_SEEDS,
  DifficultyTier,
  IQuestion,
  getLevelForXP
} from '@bhan-mindmatrix/shared';
import { AdaptiveService } from '../services/adaptiveService';
import { StudentProgressionService } from '../services/studentProgressionService';
import { AppError } from '../middleware/errorHandler';
import { config } from '../config';

export class GameController {
  /**
   * Verifies session ID validity, existence, student ownership, and optional active state.
   */
  private static async verifySessionAccess(
    sessionId: string,
    studentId: string | undefined,
    options: { requireInProgress?: boolean } = {}
  ) {
    if (!studentId) {
      throw new AppError('Student profile not associated with this account.', 400, 'PROFILE_REQUIRED');
    }

    if (!mongoose.Types.ObjectId.isValid(sessionId)) {
      throw new AppError('Invalid game session identifier.', 400, 'INVALID_SESSION_ID');
    }

    const session = await GameSession.findById(sessionId);
    if (!session) {
      throw new AppError('Game session not found.', 404, 'SESSION_NOT_FOUND');
    }

    if (session.studentId.toString() !== studentId.toString()) {
      throw new AppError('You are not authorized to access or modify this game session.', 403, 'FORBIDDEN_SESSION_OWNERSHIP');
    }

    if (options.requireInProgress && session.status === 'completed') {
      throw new AppError('Cannot modify a completed session.', 400, 'SESSION_ALREADY_COMPLETED');
    }

    return session;
  }

  /**
   * Validates input types and grades a submitted answer authoritatively against stored Question.solution.
   */
  private static evaluateSubmission(gameSlug: string, submittedValue: any, solution: any): boolean {
    if (submittedValue === undefined || submittedValue === null) {
      throw new AppError('submittedValue is required.', 400, 'INVALID_SUBMISSION_TYPE');
    }

    // 1. Numeric sequence games (pattern-detective or numeric solution)
    if (gameSlug === 'pattern-detective' || typeof solution === 'number') {
      if (
        typeof submittedValue === 'boolean' ||
        Array.isArray(submittedValue) ||
        typeof submittedValue === 'object' ||
        (typeof submittedValue === 'string' && submittedValue.trim() === '')
      ) {
        throw new AppError('Numeric answer expected.', 400, 'INVALID_SUBMISSION_TYPE');
      }
      const parsed = typeof submittedValue === 'number' ? submittedValue : Number(submittedValue);
      if (!Number.isFinite(parsed)) {
        throw new AppError('Submitted numeric answer must be finite.', 400, 'INVALID_SUBMISSION_TYPE');
      }
      return parsed === Number(solution);
    }

    // 2. Ordered command array games (robot-maze or array solution)
    if (gameSlug === 'robot-maze' || Array.isArray(solution)) {
      if (!Array.isArray(submittedValue) || submittedValue.length === 0) {
        throw new AppError('Non-empty command array expected.', 400, 'INVALID_SUBMISSION_TYPE');
      }
      for (const cmd of submittedValue) {
        if (typeof cmd !== 'string' || cmd.trim().length === 0) {
          throw new AppError('Command array must contain valid string commands.', 400, 'INVALID_SUBMISSION_TYPE');
        }
      }
      if (!Array.isArray(solution) || submittedValue.length !== solution.length) {
        return false;
      }
      return submittedValue.every((val, idx) => val === solution[idx]);
    }

    // 3. Rotation-based Tangram orientation validation (Decision 2)
    if (gameSlug === 'tangram-quest') {
      if (typeof submittedValue !== 'object' || Array.isArray(submittedValue)) {
        throw new AppError('Orientation map object expected for Tangram Quest.', 400, 'INVALID_SUBMISSION_TYPE');
      }
      if (!solution || typeof solution !== 'object' || Array.isArray(solution)) {
        throw new AppError('Stored question solution has invalid structure.', 500, 'INTERNAL_ERROR');
      }
      const requiredKeys = Object.keys(solution);
      const submittedKeys = Object.keys(submittedValue);
      if (submittedKeys.length !== requiredKeys.length) {
        throw new AppError('Submitted orientation keys do not match required puzzle pieces.', 400, 'INVALID_SUBMISSION_TYPE');
      }
      for (const pieceId of requiredKeys) {
        if (!Object.prototype.hasOwnProperty.call(submittedValue, pieceId)) {
          throw new AppError(`Missing orientation for piece '${pieceId}'.`, 400, 'INVALID_SUBMISSION_TYPE');
        }
        const entry = submittedValue[pieceId];
        const rawAngle =
          entry && typeof entry === 'object' && !Array.isArray(entry)
            ? entry.rotation
            : entry;
        if (typeof rawAngle !== 'number' || !Number.isFinite(rawAngle)) {
          throw new AppError(`Invalid rotation angle for piece '${pieceId}'.`, 400, 'INVALID_SUBMISSION_TYPE');
        }
        const solEntry = solution[pieceId];
        const expectedAngle =
          solEntry && typeof solEntry === 'object' && !Array.isArray(solEntry)
            ? Number(solEntry.rotation)
            : Number(solEntry);
        const normSubmitted = ((rawAngle % 360) + 360) % 360;
        const normExpected = ((expectedAngle % 360) + 360) % 360;
        if (normSubmitted !== normExpected) {
          return false;
        }
      }
      return true;
    }

    // 4. Key-value mapping games (body-mapper or object solution)
    if (gameSlug === 'body-mapper' || (typeof solution === 'object' && solution !== null)) {
      if (typeof submittedValue !== 'object' || Array.isArray(submittedValue)) {
        throw new AppError('Object mapping expected for this challenge.', 400, 'INVALID_SUBMISSION_TYPE');
      }
      const requiredKeys = Object.keys(solution);
      const submittedKeys = Object.keys(submittedValue);
      if (submittedKeys.length !== requiredKeys.length) {
        throw new AppError('Submitted mapping does not match all required targets.', 400, 'INVALID_SUBMISSION_TYPE');
      }
      for (const key of requiredKeys) {
        if (
          !Object.prototype.hasOwnProperty.call(submittedValue, key) ||
          typeof submittedValue[key] !== 'string' ||
          submittedValue[key].trim().length === 0
        ) {
          throw new AppError(`Invalid mapping value for '${key}'.`, 400, 'INVALID_SUBMISSION_TYPE');
        }
        if (submittedValue[key] !== solution[key]) {
          return false;
        }
      }
      return true;
    }

    // 5. Scalar string selection (experiment-predictor, map-navigator)
    if (typeof submittedValue !== 'string' || submittedValue.trim().length === 0) {
      throw new AppError('Non-empty string option ID expected.', 400, 'INVALID_SUBMISSION_TYPE');
    }
    return submittedValue.trim() === String(solution);
  }

  /**
   * Atomically updates XP, recalculates level via LEVEL_DEFINITIONS, and stamps lastActiveAt.
   */
  private static async syncStudentProgression(studentId: string, xpDelta: number): Promise<void> {
    const updatedProfile =
      xpDelta > 0
        ? await StudentProfile.findByIdAndUpdate(
            studentId,
            { $inc: { xpTotal: xpDelta }, $set: { lastActiveAt: new Date() } },
            { new: true }
          )
        : await StudentProfile.findByIdAndUpdate(
            studentId,
            { $set: { lastActiveAt: new Date() } },
            { new: true }
          );

    if (updatedProfile) {
      const targetLevel = getLevelForXP(updatedProfile.xpTotal).level;
      if (updatedProfile.level !== targetLevel) {
        await StudentProfile.findByIdAndUpdate(studentId, { $set: { level: targetLevel } });
      }
    }
  }

  /**
   * Returns complete catalogue of 30 games across 6 worlds
   */
  public static async getCatalogue(req: AuthenticatedRequest, res: Response): Promise<void> {
    res.status(200).json({
      success: true,
      data: {
        worlds: SUBJECT_WORLDS,
        games: GAME_CATALOGUE
      }
    });
  }

  /**
   * Strips authoritative solution, explanation, and answer-revealing metadata before returning questions.
   */
  private static sanitizeQuestionForClient(question: any): Omit<IQuestion, 'solution' | 'explanation'> {
    const raw = typeof question?.toObject === 'function'
      ? question.toObject({ virtuals: true })
      : { ...question };

    delete raw.solution;
    delete raw.explanation;

    if (raw.content && typeof raw.content === 'object') {
      const sanitizedContent: Record<string, any> = { ...raw.content };
      if (Array.isArray(sanitizedContent.parts)) {
        sanitizedContent.parts = sanitizedContent.parts.map((part: any) => {
          if (!part || typeof part !== 'object') return part;
          const { targetRegion: _targetRegion, ...safePart } = part;
          return safePart;
        });
      }
      raw.content = sanitizedContent;
    }

    return raw;
  }

  /**
   * Returns sanitized questions for a specified game without exposing solutions or explanations.
   */
  public static async getQuestions(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { gameSlug } = req.params;
      const tierQuery = req.query.tier ? parseInt(req.query.tier as string, 10) : undefined;

      // Query database questions excluding solution & explanation
      const dbQuestions = await Question.find({ gameSlug })
        .select('-solution -explanation')
        .sort({ difficultyTier: 1 });

      let questions: Array<Omit<IQuestion, 'solution' | 'explanation'>> = dbQuestions.map(q =>
        GameController.sanitizeQuestionForClient(q)
      );

      // Fallback to shared seeds only if DB has no questions for this game (sanitized)
      if (questions.length === 0 && INITIAL_GAMES_QUESTION_SEEDS[gameSlug]) {
        questions = INITIAL_GAMES_QUESTION_SEEDS[gameSlug].map(q =>
          GameController.sanitizeQuestionForClient(q)
        );
      }

      if (tierQuery) {
        questions = questions.filter(q => q.difficultyTier === tierQuery);
      }

      res.status(200).json({
        success: true,
        data: {
          gameSlug,
          count: questions.length,
          questions
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Initializes a new game session with server-controlled starting difficulty tier.
   * Ordinary student requests cannot override starting difficulty via initialTier.
   */
  public static async startSession(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { gameSlug, sessionType = 'voluntary' } = req.body;
      const studentId = req.user?.profileId;

      if (!studentId) {
        throw new AppError('Student profile not associated with this account.', 400, 'PROFILE_REQUIRED');
      }

      if (!gameSlug || typeof gameSlug !== 'string') {
        throw new AppError('Valid gameSlug is required.', 400, 'VALIDATION_ERROR');
      }

      const gameExists = GAME_CATALOGUE.some(g => g.slug === gameSlug);
      if (!gameExists) {
        throw new AppError('Requested game does not exist.', 404, 'GAME_NOT_FOUND');
      }

      // Derive startingTier strictly from student's most recent completed session for this game
      const lastCompleted = await GameSession.findOne({
        studentId,
        gameSlug,
        status: 'completed'
      }).sort({ completedAt: -1 });

      const rawTier = lastCompleted?.endingTier ?? 1;
      const startingTier = Math.min(5, Math.max(1, rawTier)) as DifficultyTier;

      const session = await GameSession.create({
        studentId,
        gameSlug,
        sessionType,
        startingTier,
        currentTier: startingTier,
        status: 'in_progress',
        startedAt: new Date()
      });

      res.status(201).json({
        success: true,
        data: {
          sessionId: session._id,
          gameSlug: session.gameSlug,
          currentTier: session.currentTier,
          startedAt: session.startedAt
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Authorized admin/test-only session initialization permitting explicit startingTier (1..5).
   * Disabled in production environments.
   */
  public static async startAdminTestSession(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (config.isProduction) {
        throw new AppError('Controlled test session endpoint is disabled in production.', 403, 'FORBIDDEN');
      }

      const { studentProfileId, gameSlug, initialTier, sessionType = 'voluntary' } = req.body;

      if (!studentProfileId || !mongoose.Types.ObjectId.isValid(studentProfileId)) {
        throw new AppError('Valid studentProfileId is required.', 400, 'VALIDATION_ERROR');
      }

      const profile = await StudentProfile.findById(studentProfileId);
      if (!profile) {
        throw new AppError('Target student profile not found.', 404, 'PROFILE_NOT_FOUND');
      }

      if (!gameSlug || !GAME_CATALOGUE.some(g => g.slug === gameSlug)) {
        throw new AppError('Valid gameSlug is required.', 400, 'GAME_NOT_FOUND');
      }

      if (typeof initialTier !== 'number' || !Number.isInteger(initialTier) || initialTier < 1 || initialTier > 5) {
        throw new AppError('initialTier must be an integer between 1 and 5.', 400, 'INVALID_DIFFICULTY_TIER');
      }

      const session = await GameSession.create({
        studentId: profile._id,
        gameSlug,
        sessionType,
        startingTier: initialTier as DifficultyTier,
        currentTier: initialTier as DifficultyTier,
        status: 'in_progress',
        startedAt: new Date()
      });

      res.status(201).json({
        success: true,
        data: {
          sessionId: session._id,
          studentId: profile._id,
          gameSlug: session.gameSlug,
          currentTier: session.currentTier,
          startedAt: session.startedAt
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Submits an attempt with server-side grading, concurrency-safe uniqueness, and adaptive evaluation.
   */
  public static async submitAttempt(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { sessionId } = req.params;
      const {
        questionId,
        attemptNumber: clientAttemptNumber,
        submittedValue,
        initialResponseTimeMs = 1200,
        activeInteractionTimeMs = 3500,
        idleDurationMs = 0,
        hintViewingTimeMs = 0,
        totalDurationMs = 4700,
        hintsUsedCount = 0
      } = req.body;

      const studentId = req.user?.profileId;
      const session = await GameController.verifySessionAccess(sessionId, studentId, { requireInProgress: true });

      if (!questionId || typeof questionId !== 'string') {
        throw new AppError('Valid questionId is required.', 400, 'VALIDATION_ERROR');
      }

      // Resolve authoritative question record for grading
      let questionRecord: any = null;
      if (mongoose.Types.ObjectId.isValid(questionId)) {
        questionRecord = await Question.findById(questionId);
      } else {
        const dbCountForGame = await Question.countDocuments({ gameSlug: session.gameSlug });
        if (dbCountForGame === 0 && INITIAL_GAMES_QUESTION_SEEDS[session.gameSlug]) {
          questionRecord = INITIAL_GAMES_QUESTION_SEEDS[session.gameSlug].find(q => q.id === questionId) || null;
        }
      }

      if (!questionRecord) {
        throw new AppError('Referenced question not found.', 404, 'QUESTION_NOT_FOUND');
      }

      if (questionRecord.gameSlug !== session.gameSlug) {
        throw new AppError('Question does not belong to this session game.', 400, 'QUESTION_GAME_MISMATCH');
      }

      const canonicalQuestionId = questionRecord._id ? questionRecord._id.toString() : String(questionRecord.id);

      // Reject if question was already solved in this session
      const alreadySolved = await Attempt.findOne({
        sessionId: session._id,
        questionId: canonicalQuestionId,
        isCorrect: true
      });
      if (alreadySolved) {
        throw new AppError('This question has already been answered correctly in this session.', 400, 'QUESTION_ALREADY_SOLVED');
      }

      // Validate or compute sequential attemptNumber
      const existingAttemptsCount = await Attempt.countDocuments({
        sessionId: session._id,
        questionId: canonicalQuestionId
      });
      let attemptNumber: number;
      if (clientAttemptNumber !== undefined) {
        if (typeof clientAttemptNumber !== 'number' || !Number.isInteger(clientAttemptNumber) || clientAttemptNumber < 1) {
          throw new AppError('attemptNumber must be a positive integer.', 400, 'VALIDATION_ERROR');
        }
        attemptNumber = clientAttemptNumber;
      } else {
        attemptNumber = existingAttemptsCount + 1;
      }

      // Authoritative server-side grading (ignores client isCorrect & difficultyTier)
      const isCorrect = GameController.evaluateSubmission(session.gameSlug, submittedValue, questionRecord.solution);
      const authoritativeTier = session.currentTier;

      // Resolve game, subject world, and cognitive skill metadata for denormalized attempt analytics
      const gameMeta = GAME_CATALOGUE.find(g => g.slug === session.gameSlug);
      const resolvedSubjectWorld = (questionRecord.subject || gameMeta?.world || 'math') as any;
      const resolvedCognitiveSkill = questionRecord.cognitiveSkill || gameMeta?.skill || 'General Cognition';

      // Append immutable attempt record FIRST; compound & partial unique indexes guard concurrency
      let attempt;
      try {
        attempt = await Attempt.create({
          sessionId: session._id,
          studentId,
          questionId: canonicalQuestionId,
          gameSlug: session.gameSlug,
          subjectWorld: resolvedSubjectWorld,
          cognitiveSkill: resolvedCognitiveSkill,
          attemptNumber,
          submittedValue,
          isCorrect,
          initialResponseTimeMs,
          activeInteractionTimeMs,
          idleDurationMs,
          hintViewingTimeMs,
          totalDurationMs,
          hintsUsedCount,
          difficultyTier: authoritativeTier,
          adaptiveAction: 'evaluating',
          timestamp: new Date()
        });
      } catch (dbErr: any) {
        if (dbErr?.code === 11000) {
          throw new AppError('Duplicate or concurrent attempt rejected.', 409, 'DUPLICATE_ATTEMPT_REJECTED');
        }
        throw dbErr;
      }

      // Fetch eligible first-attempts (attemptNumber === 1) at currentTier since last tier transition
      const lastTierTransition = await AdaptiveDecision.findOne({
        sessionId: session._id,
        newTier: session.currentTier,
        $expr: { $ne: ['$priorTier', '$newTier'] }
      }).sort({ timestamp: -1 });

      const eligibleQuery: Record<string, any> = {
        sessionId: session._id,
        difficultyTier: session.currentTier,
        attemptNumber: 1
      };
      if (lastTierTransition) {
        eligibleQuery.timestamp = { $gt: lastTierTransition.timestamp };
      }

      const eligibleFirstAttempts = await Attempt.find(eligibleQuery).sort({ timestamp: -1 });
      const rollingWindowDocs = eligibleFirstAttempts.slice(0, 5);
      const rollingWindow = rollingWindowDocs.map(a => ({
        isCorrect: a.isCorrect,
        responseTimeMs: a.activeInteractionTimeMs,
        hintsUsed: a.hintsUsedCount
      }));

      let consecutiveErrors = 0;
      for (const att of eligibleFirstAttempts) {
        if (!att.isCorrect) consecutiveErrors++;
        else break;
      }

      // Fetch valid previous active response times at currentTier (excluding current attempt)
      const priorLatencyDocs = await Attempt.find({
        studentId,
        gameSlug: session.gameSlug,
        difficultyTier: session.currentTier,
        _id: { $ne: attempt._id },
        activeInteractionTimeMs: { $gt: 0 }
      })
        .select('activeInteractionTimeMs')
        .sort({ timestamp: -1 })
        .limit(50);
      const previousValidLatenciesMs = priorLatencyDocs.map(d => d.activeInteractionTimeMs);

      const adaptiveResult = AdaptiveService.evaluateDifficulty({
        currentTier: session.currentTier,
        rollingAttempts: rollingWindow,
        consecutiveErrorsCount: consecutiveErrors,
        previousValidLatenciesMs,
        currentAttempt: {
          isCorrect,
          responseTimeMs: activeInteractionTimeMs,
          hintsUsed: hintsUsedCount
        }
      });

      // Persist adaptive decision audit record
      const decision = await AdaptiveDecision.create({
        sessionId: session._id,
        studentId,
        priorTier: session.currentTier,
        newTier: adaptiveResult.newTier,
        actionTaken: adaptiveResult.actionTaken,
        performanceSnapshot: adaptiveResult.performanceSnapshot,
        ruleId: adaptiveResult.ruleId,
        decisionReason: adaptiveResult.reason,
        timestamp: new Date()
      });

      // Update session statistics
      session.currentTier = adaptiveResult.newTier;
      session.totalQuestions += 1;
      if (isCorrect) session.totalCorrect += 1;
      await session.save();

      // Server-side XP calculation (first-attempt bonus = 50, repeat attempts = 25)
      let xpEarned = 0;
      if (isCorrect) {
        xpEarned = attemptNumber === 1 ? 50 : 25;
      }
      await GameController.syncStudentProgression(studentId!, xpEarned);

      res.status(200).json({
        success: true,
        data: {
          attemptId: attempt._id,
          isCorrect,
          xpEarned,
          explanation: questionRecord.explanation || '',
          adaptiveEvaluation: {
            priorTier: decision.priorTier,
            newTier: decision.newTier,
            actionTaken: decision.actionTaken,
            ruleId: decision.ruleId,
            reason: decision.decisionReason,
            fluencyPracticeRecommended: Boolean(adaptiveResult.fluencyPracticeRecommended),
            scaffoldRecommended: Boolean(adaptiveResult.scaffoldRecommended)
          }
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Ingests batch micro-interaction telemetry events after verifying session ownership and active state.
   */
  public static async recordEvents(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { sessionId } = req.params;
      const { events = [] } = req.body;
      const studentId = req.user?.profileId;

      const session = await GameController.verifySessionAccess(sessionId, studentId, { requireInProgress: true });

      if (!Array.isArray(events)) {
        throw new AppError('events must be an array.', 400, 'VALIDATION_ERROR');
      }

      if (events.length > 0) {
        for (const ev of events) {
          if (!ev || typeof ev.eventType !== 'string' || ev.eventType.trim().length === 0) {
            throw new AppError('Each event must include a valid eventType.', 400, 'VALIDATION_ERROR');
          }
        }

        const docs = events.map((ev: any) => ({
          sessionId: session._id,
          studentId,
          questionId: ev.questionId || 'general',
          eventType: ev.eventType,
          clientTimestamp: ev.clientTimestamp || Date.now(),
          serverTimestamp: new Date(),
          metadata: ev.metadata
        }));

        await BehaviourEvent.insertMany(docs);
        await GameController.syncStudentProgression(studentId!, 0);
      }

      res.status(200).json({
        success: true,
        data: { ingestedCount: events.length }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Completes a game session atomically after verifying ownership, preventing duplicate completion bonuses.
   */
  public static async completeSession(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { sessionId } = req.params;
      const { durationSeconds = 60, enjoymentRating } = req.body;
      const studentId = req.user?.profileId;

      // Ownership and existence verified BEFORE returning any state, including alreadyCompleted
      const session = await GameController.verifySessionAccess(sessionId, studentId);

      const updateFields: Record<string, any> = {
        status: 'completed',
        completedAt: new Date(),
        durationSeconds,
        endingTier: session.currentTier
      };

      if (typeof enjoymentRating === 'number' && enjoymentRating >= 1 && enjoymentRating <= 5) {
        updateFields.enjoymentRating = Math.round(enjoymentRating);
        updateFields.ratingCollectedAt = new Date();
      }

      // Atomic transition from in_progress -> completed prevents concurrent completion double XP
      const updatedSession = await GameSession.findOneAndUpdate(
        { _id: session._id, status: 'in_progress' },
        { $set: updateFields },
        { new: true }
      );

      if (!updatedSession) {
        res.status(200).json({
          success: true,
          data: {
            sessionId: session._id,
            status: 'completed',
            alreadyCompleted: true,
            totalCorrect: session.totalCorrect,
            totalQuestions: session.totalQuestions,
            endingTier: session.endingTier ?? session.currentTier,
            enjoymentRating: session.enjoymentRating
          }
        });
        return;
      }

      const completionBonusXP = 25;
      await GameController.syncStudentProgression(studentId!, completionBonusXP);
      const progression = await StudentProgressionService.syncProgressionOnSessionComplete(studentId!);

      res.status(200).json({
        success: true,
        data: {
          sessionId: updatedSession._id,
          status: 'completed',
          totalCorrect: updatedSession.totalCorrect,
          totalQuestions: updatedSession.totalQuestions,
          endingTier: updatedSession.endingTier,
          completionBonusXP,
          streakDays: progression.streakDays,
          newlyUnlockedAchievements: progression.newlyUnlockedAchievements
        }
      });
    } catch (err) {
      next(err);
    }
  }
}
