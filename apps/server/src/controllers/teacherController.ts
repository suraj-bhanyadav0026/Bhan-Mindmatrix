import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { 
  Class, 
  StudentProfile, 
  GameSession, 
  Attempt 
} from '../models';
import { GAME_CATALOGUE, SUBJECT_WORLDS } from '@bhan-mindmatrix/shared';
import { AnalyticsService } from '../services/analyticsService';
import { AppError } from '../middleware/errorHandler';

/**
 * BHAN MINDMATRIX TEACHER CONTROLLER
 * Serves the Teacher Dashboard with strict educator role authorization,
 * server-side teacher-class relationship scoping, classroom-wide analytics,
 * 8-dimension formative skill distributions, non-deficit learning support alerts,
 * and exportable educational summaries.
 */
export class TeacherController {
  /**
   * Retrieves classes assigned to the authenticated teacher
   */
  public static async getTeacherClasses(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const teacherUserId = req.user?.userId;
      if (!teacherUserId) {
        throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
      }

      const classes = await Class.find({ teacherId: teacherUserId }).sort({ className: 1 });

      const enrichedClasses = classes.map(c => ({
        id: c._id,
        className: c.className,
        gradeLevel: c.gradeLevel,
        academicYear: c.academicYear,
        studentCount: c.studentIds ? c.studentIds.length : 0,
        createdAt: c.createdAt
      }));

      res.status(200).json({
        success: true,
        data: {
          classes: enrichedClasses,
          count: enrichedClasses.length,
          dataSource: 'synthetic_demonstration',
          isSynthetic: true
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Section A: Teacher Overview
   * Class metadata, active student count, summary KPIs, and recent classroom activity.
   * Pre-guarded by requireTeacherOfClass.
   */
  public static async getClassOverview(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { classId } = req.params;

      const classDoc = await Class.findById(classId);
      if (!classDoc) {
        throw new AppError('Class not found.', 404, 'CLASS_NOT_FOUND');
      }

      const studentIds = classDoc.studentIds || [];
      const studentProfiles = await StudentProfile.find({ _id: { $in: studentIds } });
      const studentMap = new Map(studentProfiles.map(s => [s._id.toString(), s]));

      // Query recent sessions across the entire class
      const sessions = await GameSession.find({ studentId: { $in: studentIds } })
        .sort({ startedAt: -1 })
        .limit(10);

      // Query attempts across the class
      const attempts = await Attempt.find({ studentId: { $in: studentIds } });
      const distinctQuestionsCount = new Set(attempts.map(a => a.questionId)).size;
      const completedSessionsCount = await GameSession.countDocuments({ 
        studentId: { $in: studentIds }, 
        status: 'completed' 
      });

      const recentActivities = sessions.map(s => {
        const student = studentMap.get(s.studentId.toString());
        const game = GAME_CATALOGUE.find(g => g.slug === s.gameSlug);
        return {
          sessionId: s._id,
          studentId: s.studentId,
          studentName: student ? student.displayName : 'Learner',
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
          completedAt: s.completedAt || s.startedAt
        };
      });

      res.status(200).json({
        success: true,
        data: {
          classInfo: {
            id: classDoc._id,
            className: classDoc.className,
            gradeLevel: classDoc.gradeLevel,
            academicYear: classDoc.academicYear,
            studentCount: studentIds.length
          },
          summary: {
            totalStudentsEnrolled: studentIds.length,
            activeStudentsCount: studentProfiles.length,
            totalCompletedSessions: completedSessionsCount,
            distinctChallengesCompleted: distinctQuestionsCount,
            totalAttemptsLogged: attempts.length
          },
          recentActivities,
          dataSource: 'synthetic_demonstration',
          isSynthetic: true
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Section B: Class Analytics
   * Class-wide first-attempt accuracy, final accuracy, independent success,
   * hint-assisted success, average attempts per challenge, and participation trends.
   * Pre-guarded by requireTeacherOfClass.
   */
  public static async getClassAnalytics(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { classId } = req.params;

      const classDoc = await Class.findById(classId);
      if (!classDoc) {
        throw new AppError('Class not found.', 404, 'CLASS_NOT_FOUND');
      }

      const studentIds = classDoc.studentIds || [];
      const attempts = await Attempt.find({ studentId: { $in: studentIds } }).sort({ timestamp: 1 });
      const sessions = await GameSession.find({ studentId: { $in: studentIds } }).sort({ startedAt: 1 });

      // Run decoupled analytical aggregations
      const performance = AnalyticsService.calculatePerformanceMetrics(attempts);
      const engagement = AnalyticsService.calculateEngagementMetrics(sessions);
      const timingSummary = AnalyticsService.calculateTimingSummary(attempts);

      // Student participation distribution
      const studentSessionCounts: Record<string, number> = {};
      for (const s of sessions) {
        const sid = s.studentId.toString();
        studentSessionCounts[sid] = (studentSessionCounts[sid] || 0) + 1;
      }

      const activeStudentCount = Object.keys(studentSessionCounts).length;

      res.status(200).json({
        success: true,
        data: {
          classId,
          className: classDoc.className,
          studentCount: studentIds.length,
          activeStudentCount,
          performance,
          engagement,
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
   * Section C: Skill Distribution
   * Aggregates 8 formative cognitive skill dimensions across the class.
   * Speed is strictly excluded from cognitive score and reported as separated pacing observation.
   * Pre-guarded by requireTeacherOfClass.
   */
  public static async getClassSkills(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { classId } = req.params;

      const classDoc = await Class.findById(classId);
      if (!classDoc) {
        throw new AppError('Class not found.', 404, 'CLASS_NOT_FOUND');
      }

      const studentIds = classDoc.studentIds || [];
      const attempts = await Attempt.find({ studentId: { $in: studentIds } }).sort({ timestamp: 1 });

      const cognitiveProfile = AnalyticsService.calculateFormativeCognitiveProfile(attempts);
      const timingSummary = AnalyticsService.calculateTimingSummary(attempts);

      res.status(200).json({
        success: true,
        data: {
          classId,
          className: classDoc.className,
          cognitiveProfile,
          pacingSeparation: timingSummary,
          disclaimers: {
            nonDiagnostic: AnalyticsService.NON_DIAGNOSTIC_DISCLOSURE,
            speedExclusion: "Processing speed is tracked as an observational pacing metric. It is never used as a score of intelligence or cognitive capacity."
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
   * Section D: Student Progress Roster
   * Lists enrolled students with individual accuracy, completed challenges, and progress trends.
   * Pre-guarded by requireTeacherOfClass.
   */
  public static async getClassStudents(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { classId } = req.params;

      const classDoc = await Class.findById(classId);
      if (!classDoc) {
        throw new AppError('Class not found.', 404, 'CLASS_NOT_FOUND');
      }

      const studentIds = classDoc.studentIds || [];
      const students = await StudentProfile.find({ _id: { $in: studentIds } });

      const enrichedStudents = await Promise.all(
        students.map(async (st) => {
          const studentAttempts = await Attempt.find({ studentId: st._id });
          const studentSessions = await GameSession.find({ studentId: st._id });
          const distinctQ = new Set(studentAttempts.map(a => a.questionId)).size;

          const correctCount = studentAttempts.filter(a => a.isCorrect).length;
          const accuracyPct = studentAttempts.length > 0 ? Number(((correctCount / studentAttempts.length) * 100).toFixed(1)) : 0;
          const indepCount = studentAttempts.filter(a => a.isCorrect && (a.hintsUsedCount || 0) === 0).length;
          const indepPct = studentAttempts.length > 0 ? Number(((indepCount / studentAttempts.length) * 100).toFixed(1)) : 0;

          let trend: 'Demonstrating Growth' | 'Consistent Pattern' | 'Practice Recommended' = 'Consistent Pattern';
          if (accuracyPct >= 80) trend = 'Demonstrating Growth';
          else if (accuracyPct < 60 && studentAttempts.length >= 5) trend = 'Practice Recommended';

          return {
            id: st._id,
            displayName: st.displayName,
            avatarId: st.avatarId,
            gradeLevel: st.gradeLevel,
            xpTotal: st.xpTotal,
            level: st.level,
            streakDays: st.streakDays,
            lastActiveAt: st.lastActiveAt,
            metrics: {
              totalSessions: studentSessions.length,
              distinctChallengesCompleted: distinctQ,
              accuracyPercentage: accuracyPct,
              independentSuccessPercentage: indepPct,
              learningTrend: trend
            }
          };
        })
      );

      res.status(200).json({
        success: true,
        data: {
          classId,
          className: classDoc.className,
          students: enrichedStudents,
          count: enrichedStudents.length,
          dataSource: 'synthetic_demonstration',
          isSynthetic: true
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Section D: Individual Student Educational Progress Summary
   * Accessible by teacher for students enrolled in their class.
   * Pre-guarded by requireTeacherOfClass AND requireStudentInClass.
   */
  public static async getStudentProgress(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { studentId, classId } = req.params;

      const profile = await StudentProfile.findById(studentId);
      if (!profile) {
        throw new AppError('Student profile not found.', 404, 'NOT_FOUND');
      }

      const attempts = await Attempt.find({ studentId }).sort({ timestamp: 1 });
      const sessions = await GameSession.find({ studentId }).sort({ startedAt: 1 });

      const performance = AnalyticsService.calculatePerformanceMetrics(attempts);
      const cognitiveProfile = AnalyticsService.calculateFormativeCognitiveProfile(attempts);
      const timingSummary = AnalyticsService.calculateTimingSummary(attempts);
      const interest = AnalyticsService.calculateInterestDiscovery(sessions);

      res.status(200).json({
        success: true,
        data: {
          classId,
          student: {
            id: profile._id,
            displayName: profile.displayName,
            gradeLevel: profile.gradeLevel,
            level: profile.level,
            xpTotal: profile.xpTotal,
            streakDays: profile.streakDays
          },
          performance,
          cognitiveProfile,
          timingSummary,
          interest,
          disclaimers: {
            nonDiagnostic: AnalyticsService.NON_DIAGNOSTIC_DISCLOSURE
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
   * Section E: Learning Support Alerts
   * Helpful educational observations with non-deficit framing and explicit evidence justifications.
   * Pre-guarded by requireTeacherOfClass.
   */
  public static async getClassAlerts(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { classId } = req.params;

      const classDoc = await Class.findById(classId);
      if (!classDoc) {
        throw new AppError('Class not found.', 404, 'CLASS_NOT_FOUND');
      }

      const studentIds = classDoc.studentIds || [];
      const students = await StudentProfile.find({ _id: { $in: studentIds } });
      const studentMap = new Map(students.map(s => [s._id.toString(), s]));

      const attempts = await Attempt.find({ studentId: { $in: studentIds } });
      const sessions = await GameSession.find({ studentId: { $in: studentIds } });

      const alerts: Array<{
        type: 'DIFFICULTY_OBSERVED' | 'HINT_SCAFFOLDING_ACTIVE' | 'GROWTH_DEMONSTRATED' | 'INCOMPLETE_SESSION';
        severity: 'info' | 'guidance' | 'celebration';
        studentId: string;
        studentName: string;
        title: string;
        evidence: string;
        pedagogicalRecommendation: string;
      }> = [];

      // 1. Check for repeated difficulty on specific challenges (attempts >= 3 without correct answer)
      const studentQuestionAttempts: Record<string, Record<string, any[]>> = {};
      for (const a of attempts) {
        const sid = a.studentId.toString();
        const qid = a.questionId;
        if (!studentQuestionAttempts[sid]) studentQuestionAttempts[sid] = {};
        if (!studentQuestionAttempts[sid][qid]) studentQuestionAttempts[sid][qid] = [];
        studentQuestionAttempts[sid][qid].push(a);
      }

      for (const [sid, qMap] of Object.entries(studentQuestionAttempts)) {
        const student = studentMap.get(sid);
        const sname = student ? student.displayName : 'Learner';

        for (const [qid, qAtts] of Object.entries(qMap)) {
          const solved = qAtts.some(a => a.isCorrect);
          if (!solved && qAtts.length >= 3) {
            alerts.push({
              type: 'DIFFICULTY_OBSERVED',
              severity: 'guidance',
              studentId: sid,
              studentName: sname,
              title: `Iterative Challenge Practice in ${qAtts[0].subjectWorld || 'curriculum'}`,
              evidence: `${sname} submitted ${qAtts.length} attempts on challenge '${qid}' without resolving it.`,
              pedagogicalRecommendation: 'Consider reviewing the underlying concept in small group guidance or offering visual scaffolded clues.'
            });
          }
        }
      }

      // 2. Check for Growth Celebrations (Tier transitions or accuracy >= 90%)
      for (const st of students) {
        const stAttempts = attempts.filter(a => a.studentId.toString() === st._id.toString());
        if (stAttempts.length >= 5) {
          const correct = stAttempts.filter(a => a.isCorrect).length;
          const acc = (correct / stAttempts.length) * 100;
          if (acc >= 85) {
            alerts.push({
              type: 'GROWTH_DEMONSTRATED',
              severity: 'celebration',
              studentId: st._id.toString(),
              studentName: st.displayName,
              title: `High Accuracy & Strategy Mastery`,
              evidence: `${st.displayName} achieved ${acc.toFixed(1)}% accuracy across ${stAttempts.length} challenge trials.`,
              pedagogicalRecommendation: 'Ready for higher-tier challenge exploration or peer mentoring opportunities.'
            });
          }
        }
      }

      // 3. Incomplete Sessions (abandoned or paused)
      for (const s of sessions) {
        if (s.status === 'in_progress' || s.status === 'abandoned') {
          const student = studentMap.get(s.studentId.toString());
          const sname = student ? student.displayName : 'Learner';
          alerts.push({
            type: 'INCOMPLETE_SESSION',
            severity: 'info',
            studentId: s.studentId.toString(),
            studentName: sname,
            title: `Session Paused in ${s.gameSlug}`,
            evidence: `Session was started on ${new Date(s.startedAt).toLocaleDateString()} and remains unfinished.`,
            pedagogicalRecommendation: 'Encourage completing the remaining challenges during next class review time.'
          });
        }
      }

      res.status(200).json({
        success: true,
        data: {
          classId,
          alertsCount: alerts.length,
          alerts,
          framingNotice: "Learning support indicators provide observational pedagogical guidance. They must never be used to label learners with deficit terminology.",
          dataSource: 'synthetic_demonstration',
          isSynthetic: true
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Section F: Subject World Exploration
   * Classroom exploration breadth and participation distributions across the 6 Subject Worlds.
   * Pre-guarded by requireTeacherOfClass.
   */
  public static async getClassExploration(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { classId } = req.params;

      const classDoc = await Class.findById(classId);
      if (!classDoc) {
        throw new AppError('Class not found.', 404, 'CLASS_NOT_FOUND');
      }

      const studentIds = classDoc.studentIds || [];
      const sessions = await GameSession.find({ studentId: { $in: studentIds } });

      const worldCounts: Record<string, { totalSessions: number; completedSessions: number; voluntarySessions: number }> = {
        math: { totalSessions: 0, completedSessions: 0, voluntarySessions: 0 },
        science: { totalSessions: 0, completedSessions: 0, voluntarySessions: 0 },
        code: { totalSessions: 0, completedSessions: 0, voluntarySessions: 0 },
        bio: { totalSessions: 0, completedSessions: 0, voluntarySessions: 0 },
        discovery: { totalSessions: 0, completedSessions: 0, voluntarySessions: 0 },
        creative: { totalSessions: 0, completedSessions: 0, voluntarySessions: 0 }
      };

      for (const s of sessions) {
        const w = TeacherController.resolveWorldFromGame(s.gameSlug);
        if (worldCounts[w]) {
          worldCounts[w].totalSessions++;
          if (s.status === 'completed') worldCounts[w].completedSessions++;
          if (s.sessionType === 'voluntary') worldCounts[w].voluntarySessions++;
        }
      }

      const exploredWorldsCount = Object.values(worldCounts).filter(w => w.totalSessions > 0).length;
      const explorationBreadthPct = Number(((exploredWorldsCount / 6) * 100).toFixed(1));

      res.status(200).json({
        success: true,
        data: {
          classId,
          className: classDoc.className,
          explorationBreadthPct,
          worldDistributions: Object.entries(SUBJECT_WORLDS).map(([slug, meta]) => ({
            worldSlug: slug,
            worldName: meta.name,
            totalSessions: worldCounts[slug]?.totalSessions || 0,
            completedSessions: worldCounts[slug]?.completedSessions || 0,
            voluntarySessions: worldCounts[slug]?.voluntarySessions || 0
          })),
          exploratoryDisclaimer: "Curiosity distributions reflect classroom session selections. Never assume that more time spent signifies greater student interest.",
          dataSource: 'synthetic_demonstration',
          isSynthetic: true
        }
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Section G: Class Report
   * Exportable educational summary combining performance, skills, participation, and alerts.
   * Pre-guarded by requireTeacherOfClass.
   */
  public static async getClassReport(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { classId } = req.params;

      const classDoc = await Class.findById(classId);
      if (!classDoc) {
        throw new AppError('Class not found.', 404, 'CLASS_NOT_FOUND');
      }

      const studentIds = classDoc.studentIds || [];
      const attempts = await Attempt.find({ studentId: { $in: studentIds } });
      const sessions = await GameSession.find({ studentId: { $in: studentIds } });

      const performance = AnalyticsService.calculatePerformanceMetrics(attempts);
      const cognitiveProfile = AnalyticsService.calculateFormativeCognitiveProfile(attempts);
      const timingSummary = AnalyticsService.calculateTimingSummary(attempts);

      res.status(200).json({
        success: true,
        data: {
          classId,
          className: classDoc.className,
          gradeLevel: classDoc.gradeLevel,
          academicYear: classDoc.academicYear,
          reportGeneratedAt: new Date(),
          totalEnrolledStudents: studentIds.length,
          performanceSummary: performance,
          cognitiveProfileSummary: cognitiveProfile,
          timingSummary,
          totalSessionsLogged: sessions.length,
          disclaimers: {
            nonDiagnostic: AnalyticsService.NON_DIAGNOSTIC_DISCLOSURE,
            pedagogicalIntegrity: "All metrics represent formative educational observations on curriculum mini-games."
          },
          dataSource: 'synthetic_demonstration',
          isSynthetic: true
        }
      });
    } catch (err) {
      next(err);
    }
  }

  private static resolveWorldFromGame(gameSlug?: string): string {
    if (!gameSlug) return 'math';
    if (['pattern-detective', 'equation-solver', 'number-builder', 'shape-architect', 'fraction-challenge', 'quick-calculation'].includes(gameSlug)) return 'math';
    if (['experiment-predictor', 'force-motion-lab', 'circuit-builder', 'science-sorter', 'what-happens-next'].includes(gameSlug)) return 'science';
    if (['robot-maze', 'sequence-master', 'bug-hunter', 'loop-runner', 'logic-gates'].includes(gameSlug)) return 'code';
    if (['body-mapper', 'living-things-sorter', 'food-chain-builder', 'plant-grower', 'animal-detective'].includes(gameSlug)) return 'bio';
    if (['map-navigator', 'history-time-traveler', 'space-explorer', 'weather-watcher', 'world-flags'].includes(gameSlug)) return 'discovery';
    if (['tangram-quest', 'pattern-artist', 'sound-maker', 'color-mixer', 'story-crafter'].includes(gameSlug)) return 'creative';
    return 'math';
  }
}
