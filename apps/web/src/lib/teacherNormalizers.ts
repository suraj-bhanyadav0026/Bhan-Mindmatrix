import { GAME_CATALOGUE, SUBJECT_WORLDS } from '@bhan-mindmatrix/shared';

export interface TeacherClass {
  id: string;
  name: string;
  gradeLevel: number;
  subject?: string;
  studentCount: number;
  academicYear?: string;
}

const MONGO_OBJECT_ID_REGEX = /^[a-f0-9]{24}$/i;

export function isValidMongoObjectId(value: unknown): value is string {
  return typeof value === 'string' && MONGO_OBJECT_ID_REGEX.test(value.trim());
}

function toCount(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : 0;
}

function toNumberOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/**
 * Converts a 0-100 backend percentage into a 0-1 fraction exactly once.
 * Returns null if the backend value is absent, null, or non-finite.
 */
export function normalizePercentageToFraction(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return null;
  }
  const bounded = Math.max(0, Math.min(100, value));
  return bounded / 100;
}

export function toValidIsoDate(value: unknown): string | null {
  if (!value) return null;
  const parsed = new Date(String(value));
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toISOString();
}

function resolveWorldName(worldSlug: string, explicitName?: unknown): string {
  if (typeof explicitName === 'string' && explicitName.trim().length > 0) {
    return explicitName.trim();
  }
  const entry = (SUBJECT_WORLDS as Record<string, { name?: string }>)[worldSlug];
  if (entry?.name) return entry.name;
  return worldSlug ? worldSlug.charAt(0).toUpperCase() + worldSlug.slice(1) : 'General';
}

function resolveGameLabel(gameSlug: string): string {
  const match = GAME_CATALOGUE.find((g) => g.slug === gameSlug);
  return match?.name || gameSlug;
}

export interface NormalizedTeacherOverview {
  classroom: {
    id: string;
    name: string;
    gradeLevel: number | null;
    studentCount: number;
  };
  summary: {
    totalStudents: number;
    activeStudents7Days: number;
    totalSessionsCompleted: number;
    distinctChallengesCompleted: number;
    classMasteryAccuracy: number | null;
    classIndependentSuccess: number | null;
  };
  recentActivities: Array<{
    id: string;
    studentName: string;
    gameName: string;
    gameSlug: string;
    world: string;
    durationSeconds: number;
    completedAt: string | null;
    totalCorrect: number | null;
    totalQuestions: number | null;
    hintsUsed: number | null;
  }>;
  recentMilestones: Array<{
    id: string;
    studentName: string;
    milestone: string;
    unlockedAt: string | null;
  }>;
}

export interface NormalizedClassAnalytics {
  classroom: {
    id: string;
    name: string;
    gradeLevel: number | null;
  };
  counts: {
    totalStudents: number;
    activeStudents: number;
    totalSessions: number;
    totalAttempts: number;
    distinctChallenges: number;
  };
  performance: {
    firstAttemptAccuracy: number | null;
    finalAccuracy: number | null;
    independentSuccessRate: number | null;
    hintAssistedSuccessRate: number | null;
    averageAttemptsPerChallenge: number | null;
  };
  weeklyTrend: Array<{
    weekLabel: string;
    sessionsCount: number;
    averageAccuracy: number | null;
    independentRate: number | null;
  }>;
  subjectDistribution: Array<{
    world: string;
    worldName: string;
    distinctChallenges: number;
    totalAttempts: number;
    accuracy: number | null;
    sessionsCount: number | null;
  }>;
}

export interface NormalizedFormativeSkill {
  id: string;
  name: string;
  score: number | null;
  evidenceCount: number;
  minEvidenceRequired: number;
  status: 'sufficient' | 'insufficient';
  backendStatusLabel: string;
  primaryGames: string[];
}

export interface NormalizedClassSkills {
  classroom: {
    id: string;
    name: string;
    gradeLevel: number | null;
  };
  reportingCategory: string | null;
  skills: NormalizedFormativeSkill[];
  pacingTelemetry: {
    medianResponseSeconds: number | null;
    iqrResponseSeconds: number | null;
    outlierCount: number;
    outlierPercentage: number | null;
    totalTimedObservations: number;
    validObservations: number;
    disclosure: string;
  };
  diagnosticDisclosure: string;
}

export interface NormalizedStudentRosterItem {
  id: string;
  displayName: string;
  avatarId?: string;
  gradeLevel: number | null;
  level: number;
  xpTotal: number;
  totalSessions: number;
  distinctChallengesCompleted: number;
  accuracyRate: number | null;
  independentSuccessRate: number | null;
  learningTrend: string | null;
  recentActivityDate: string | null;
}

export interface NormalizedStudentProgressDetail {
  student: {
    id: string;
    displayName: string;
    gradeLevel: number | null;
    level: number;
    xpTotal: number;
    streakDays: number | null;
  };
  summary: {
    totalAttempts: number;
    distinctChallenges: number;
    firstAttemptAccuracy: number | null;
    finalAccuracy: number | null;
    independentSuccessRate: number | null;
    explorationBreadth: number | null;
  };
  pacing: {
    medianResponseSeconds: number | null;
    totalObservations: number;
  };
  skills: Array<{
    name: string;
    score: number | null;
    evidenceCount: number;
    status: 'sufficient' | 'insufficient';
    statusLabel: string;
  }>;
  supportNotes: string[];
  disclaimer: string;
}

export interface NormalizedLearningAlert {
  id: string;
  type: string;
  studentName: string;
  studentId: string;
  title: string;
  evidence: string;
  pedagogicalRecommendation: string | null;
  severity: 'info' | 'guidance' | 'celebration';
}

export interface NormalizedClassAlerts {
  alerts: NormalizedLearningAlert[];
  framingNotice: string;
}

export interface NormalizedWorldExplorationStat {
  worldId: string;
  worldName: string;
  totalSessions: number;
  completedSessions: number;
  voluntarySessions: number;
}

export interface NormalizedClassExploration {
  classroom: {
    id: string;
    name: string;
    gradeLevel: number | null;
  };
  explorationBreadth: number | null;
  totalSessions: number;
  totalCompletedSessions: number;
  totalVoluntarySessions: number;
  worlds: NormalizedWorldExplorationStat[];
  interestDisclaimer: string;
}

export interface NormalizedClassReport {
  classroom: {
    id: string;
    name: string;
    gradeLevel: number | null;
    studentCount: number;
    academicYear?: string;
  };
  reportDate: string | null;
  metrics: {
    totalSessions: number;
    totalAttempts: number;
    distinctChallenges: number;
    firstAttemptAccuracy: number | null;
    finalAccuracy: number | null;
    independentSuccessRate: number | null;
  };
  skillSummaries: Array<{
    name: string;
    evidenceCount: number;
    score: number | null;
    status: 'sufficient' | 'insufficient';
    statusLabel: string;
  }>;
  pedagogicalSummary: string | null;
  recommendations: string[];
  nonDiagnosticDisclaimer: string;
}

export function normalizeTeacherClasses(rawData: any): {
  classes: TeacherClass[];
  invalidIds: string[];
} {
  const rawClasses = Array.isArray(rawData?.classes) ? rawData.classes : [];
  const classes: TeacherClass[] = [];
  const invalidIds: string[] = [];

  for (const c of rawClasses) {
    const rawId = String(c?.id || c?._id || '').trim();
    if (!isValidMongoObjectId(rawId)) {
      if (rawId) invalidIds.push(rawId);
      continue;
    }
    classes.push({
      id: rawId,
      name: String(c?.name || c?.className || 'Classroom'),
      gradeLevel: typeof c?.gradeLevel === 'number' && Number.isFinite(c.gradeLevel) ? c.gradeLevel : 0,
      academicYear: typeof c?.academicYear === 'string' ? c.academicYear : undefined,
      studentCount: toCount(c?.studentCount)
    });
  }

  return { classes, invalidIds };
}

export function normalizeTeacherOverview(
  rawOv: any,
  classMeta?: TeacherClass | null
): NormalizedTeacherOverview {
  const rawSummary = rawOv?.summary || {};
  const classInfo = rawOv?.classInfo || rawOv?.classroom || {};

  return {
    classroom: {
      id: String(classInfo.id || classMeta?.id || ''),
      name: String(classInfo.className || classInfo.name || classMeta?.name || 'Classroom'),
      gradeLevel: toNumberOrNull(classInfo.gradeLevel) ?? classMeta?.gradeLevel ?? null,
      studentCount: toCount(classInfo.studentCount ?? rawSummary.totalStudentsEnrolled ?? classMeta?.studentCount)
    },
    summary: {
      totalStudents: toCount(rawSummary.totalStudents ?? rawSummary.totalStudentsEnrolled),
      activeStudents7Days: toCount(rawSummary.activeStudents7Days ?? rawSummary.activeStudentsCount),
      totalSessionsCompleted: toCount(rawSummary.totalSessionsCompleted ?? rawSummary.totalCompletedSessions),
      distinctChallengesCompleted: toCount(rawSummary.distinctChallengesCompleted),
      classMasteryAccuracy: normalizePercentageToFraction(rawSummary.classMasteryAccuracy),
      classIndependentSuccess: normalizePercentageToFraction(rawSummary.classIndependentSuccess)
    },
    recentActivities: Array.isArray(rawOv?.recentActivities)
      ? rawOv.recentActivities.map((act: any, idx: number) => ({
          id: String(act?.id || act?.sessionId || `activity-${idx}`),
          studentName: String(act?.studentName || 'Learner'),
          gameName: String(act?.gameName || resolveGameLabel(String(act?.gameSlug || '')) || 'Challenge'),
          gameSlug: String(act?.gameSlug || ''),
          world: String(act?.world || 'general'),
          durationSeconds: toCount(act?.durationSeconds),
          completedAt: toValidIsoDate(act?.completedAt),
          totalCorrect: toNumberOrNull(act?.totalCorrect),
          totalQuestions: toNumberOrNull(act?.totalQuestions),
          hintsUsed: toNumberOrNull(act?.hintsUsed)
        }))
      : [],
    recentMilestones: Array.isArray(rawOv?.recentMilestones)
      ? rawOv.recentMilestones.map((m: any, idx: number) => ({
          id: String(m?.id || `milestone-${idx}`),
          studentName: String(m?.studentName || 'Learner'),
          milestone: String(m?.milestone || ''),
          unlockedAt: toValidIsoDate(m?.unlockedAt)
        }))
      : []
  };
}

export function normalizeClassAnalytics(
  rawAn: any,
  classMeta?: TeacherClass | null
): NormalizedClassAnalytics {
  const perf = rawAn?.performance || {};
  const eng = rawAn?.engagement || {};
  const bySubject = perf?.bySubject && typeof perf.bySubject === 'object' ? perf.bySubject : {};

  const subjectDistribution = Object.entries(bySubject).map(([world, stats]: [string, any]) => ({
    world,
    worldName: resolveWorldName(world),
    distinctChallenges: toCount(stats?.distinctQuestions),
    totalAttempts: toCount(stats?.totalAttempts),
    accuracy: normalizePercentageToFraction(stats?.finalMasteryAccuracy ?? stats?.firstAttemptAccuracy),
    sessionsCount: toNumberOrNull(stats?.sessionsCount)
  }));

  const weeklyTrend = Array.isArray(rawAn?.weeklyTrend)
    ? rawAn.weeklyTrend.map((w: any) => ({
        weekLabel: String(w?.weekLabel || ''),
        sessionsCount: toCount(w?.sessionsCount),
        averageAccuracy: normalizePercentageToFraction(w?.averageAccuracy),
        independentRate: normalizePercentageToFraction(w?.independentRate)
      }))
    : [];

  return {
    classroom: {
      id: String(rawAn?.classId || rawAn?.classroom?.id || classMeta?.id || ''),
      name: String(rawAn?.className || rawAn?.classroom?.name || classMeta?.name || 'Classroom'),
      gradeLevel: toNumberOrNull(rawAn?.gradeLevel ?? rawAn?.classroom?.gradeLevel) ?? classMeta?.gradeLevel ?? null
    },
    counts: {
      totalStudents: toCount(rawAn?.studentCount ?? classMeta?.studentCount),
      activeStudents: toCount(rawAn?.activeStudentCount),
      totalSessions: toCount(eng?.totalSessions ?? rawAn?.counts?.totalSessions),
      totalAttempts: toCount(perf?.totalAttempts ?? rawAn?.counts?.totalAttempts),
      distinctChallenges: toCount(perf?.distinctQuestions ?? rawAn?.counts?.distinctChallenges)
    },
    performance: {
      firstAttemptAccuracy: normalizePercentageToFraction(perf?.firstAttemptAccuracy),
      finalAccuracy: normalizePercentageToFraction(perf?.finalMasteryAccuracy ?? perf?.finalAccuracy),
      independentSuccessRate: normalizePercentageToFraction(perf?.independentSuccessRate),
      hintAssistedSuccessRate: normalizePercentageToFraction(perf?.hintAssistedSuccessRate),
      averageAttemptsPerChallenge: toNumberOrNull(perf?.averageAttemptsPerChallenge)
    },
    weeklyTrend,
    subjectDistribution
  };
}

export function normalizeClassSkills(
  rawSk: any,
  classMeta?: TeacherClass | null
): NormalizedClassSkills {
  const profile = rawSk?.cognitiveProfile || {};
  const dimensionsObj = profile?.dimensions && typeof profile.dimensions === 'object' ? profile.dimensions : {};

  const skills: NormalizedFormativeSkill[] = Object.entries(dimensionsObj).map(([name, dim]: [string, any]) => {
    const evidenceCount = toCount(dim?.distinctQuestions);
    const minEvidenceRequired = 5;
    const score = toNumberOrNull(dim?.score);
    const status: 'sufficient' | 'insufficient' =
      score !== null && evidenceCount >= minEvidenceRequired ? 'sufficient' : 'insufficient';

    const gameEvidence = Array.isArray(dim?.gameEvidence)
      ? dim.gameEvidence.map((slug: any) => resolveGameLabel(String(slug)))
      : [];

    return {
      id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      name,
      score,
      evidenceCount,
      minEvidenceRequired,
      status,
      backendStatusLabel: typeof dim?.status === 'string' ? dim.status : '',
      primaryGames: gameEvidence
    };
  });

  const pacing = rawSk?.pacingSeparation || profile?.timingSeparation || {};
  const validObservations = toCount(pacing?.validObservations);
  const outlierCount = toCount(pacing?.flaggedOutliersCount);

  return {
    classroom: {
      id: String(rawSk?.classId || rawSk?.classroom?.id || classMeta?.id || ''),
      name: String(rawSk?.className || rawSk?.classroom?.name || classMeta?.name || 'Classroom'),
      gradeLevel: toNumberOrNull(rawSk?.gradeLevel ?? rawSk?.classroom?.gradeLevel) ?? classMeta?.gradeLevel ?? null
    },
    reportingCategory: typeof profile?.reportingCategory === 'string' ? profile.reportingCategory : null,
    skills,
    pacingTelemetry: {
      medianResponseSeconds:
        typeof pacing?.medianActiveTimeMs === 'number' && Number.isFinite(pacing.medianActiveTimeMs)
          ? Number((pacing.medianActiveTimeMs / 1000).toFixed(1))
          : null,
      iqrResponseSeconds:
        typeof pacing?.iqrMs === 'number' && Number.isFinite(pacing.iqrMs)
          ? Number((pacing.iqrMs / 1000).toFixed(1))
          : null,
      outlierCount,
      outlierPercentage:
        validObservations > 0 ? Number(((outlierCount / validObservations) * 100).toFixed(1)) : null,
      totalTimedObservations: toCount(pacing?.totalObservations),
      validObservations,
      disclosure: typeof rawSk?.disclaimers?.speedExclusion === 'string' ? rawSk.disclaimers.speedExclusion : ''
    },
    diagnosticDisclosure:
      (typeof rawSk?.disclaimers?.nonDiagnostic === 'string' && rawSk.disclaimers.nonDiagnostic) ||
      (typeof profile?.nonDiagnosticDisclaimer === 'string' && profile.nonDiagnosticDisclaimer) ||
      ''
  };
}

export function normalizeClassStudents(rawRo: any): NormalizedStudentRosterItem[] {
  const list = Array.isArray(rawRo?.students) ? rawRo.students : [];
  return list.map((st: any, idx: number) => {
    const metrics = st?.metrics || {};
    return {
      id: String(st?.id || st?._id || `student-${idx}`),
      displayName: String(st?.displayName || 'Learner'),
      avatarId: typeof st?.avatarId === 'string' ? st.avatarId : undefined,
      gradeLevel: toNumberOrNull(st?.gradeLevel),
      level: toCount(st?.level),
      xpTotal: toCount(st?.xpTotal),
      totalSessions: toCount(metrics?.totalSessions),
      distinctChallengesCompleted: toCount(metrics?.distinctChallengesCompleted),
      accuracyRate: normalizePercentageToFraction(metrics?.accuracyPercentage),
      independentSuccessRate: normalizePercentageToFraction(metrics?.independentSuccessPercentage),
      learningTrend: typeof metrics?.learningTrend === 'string' ? metrics.learningTrend : null,
      recentActivityDate: toValidIsoDate(st?.lastActiveAt)
    };
  });
}

export function normalizeStudentProgressDetail(rawDetail: any): NormalizedStudentProgressDetail | null {
  if (!rawDetail || !rawDetail.student) return null;

  const student = rawDetail.student;
  const perf = rawDetail.performance || {};
  const cog = rawDetail.cognitiveProfile || {};
  const dimensionsObj = cog?.dimensions && typeof cog.dimensions === 'object' ? cog.dimensions : {};
  const timing = rawDetail.timingSummary || {};

  const skills = Object.entries(dimensionsObj).map(([name, dim]: [string, any]) => {
    const evidenceCount = toCount(dim?.distinctQuestions);
    const score = toNumberOrNull(dim?.score);
    return {
      name,
      score,
      evidenceCount,
      status: (score !== null && evidenceCount >= 5 ? 'sufficient' : 'insufficient') as 'sufficient' | 'insufficient',
      statusLabel: typeof dim?.status === 'string' ? dim.status : ''
    };
  });

  return {
    student: {
      id: String(student.id || student._id || ''),
      displayName: String(student.displayName || 'Learner'),
      gradeLevel: toNumberOrNull(student.gradeLevel),
      level: toCount(student.level),
      xpTotal: toCount(student.xpTotal),
      streakDays: toNumberOrNull(student.streakDays)
    },
    summary: {
      totalAttempts: toCount(perf?.totalAttempts),
      distinctChallenges: toCount(perf?.distinctQuestions),
      firstAttemptAccuracy: normalizePercentageToFraction(perf?.firstAttemptAccuracy),
      finalAccuracy: normalizePercentageToFraction(perf?.finalMasteryAccuracy),
      independentSuccessRate: normalizePercentageToFraction(perf?.independentSuccessRate),
      explorationBreadth: normalizePercentageToFraction(rawDetail?.interest?.explorationBreadthPct)
    },
    pacing: {
      medianResponseSeconds:
        typeof timing?.medianActiveTimeMs === 'number' && Number.isFinite(timing.medianActiveTimeMs)
          ? Number((timing.medianActiveTimeMs / 1000).toFixed(1))
          : null,
      totalObservations: toCount(timing?.totalObservations)
    },
    skills,
    supportNotes: Array.isArray(rawDetail?.supportNotes)
      ? rawDetail.supportNotes.filter((n: unknown): n is string => typeof n === 'string' && n.trim().length > 0)
      : [],
    disclaimer:
      (typeof rawDetail?.disclaimers?.nonDiagnostic === 'string' && rawDetail.disclaimers.nonDiagnostic) ||
      (typeof cog?.nonDiagnosticDisclaimer === 'string' && cog.nonDiagnosticDisclaimer) ||
      ''
  };
}

export function normalizeClassAlerts(rawAl: any): NormalizedClassAlerts {
  const list = Array.isArray(rawAl?.alerts) ? rawAl.alerts : [];
  const alerts: NormalizedLearningAlert[] = list.map((al: any, idx: number) => {
    const rawSeverity = al?.severity;
    const severity: 'info' | 'guidance' | 'celebration' =
      rawSeverity === 'celebration' || rawSeverity === 'guidance' || rawSeverity === 'info'
        ? rawSeverity
        : 'info';

    const type = String(al?.type || 'OBSERVATION');
    const studentId = String(al?.studentId || 'unknown');
    const title = String(al?.title || 'Classroom Observation');

    return {
      id: String(al?.id || `${type}:${studentId}:${title}:${idx}`),
      type,
      studentName: String(al?.studentName || 'Learner'),
      studentId,
      title,
      evidence: String(al?.evidence || ''),
      pedagogicalRecommendation:
        typeof al?.pedagogicalRecommendation === 'string' && al.pedagogicalRecommendation.trim().length > 0
          ? al.pedagogicalRecommendation
          : null,
      severity
    };
  });

  return {
    alerts,
    framingNotice: typeof rawAl?.framingNotice === 'string' ? rawAl.framingNotice : ''
  };
}

export function normalizeClassExploration(
  rawEx: any,
  classMeta?: TeacherClass | null
): NormalizedClassExploration {
  const distributions = Array.isArray(rawEx?.worldDistributions) ? rawEx.worldDistributions : [];
  const worlds: NormalizedWorldExplorationStat[] = distributions.map((w: any) => {
    const worldId = String(w?.worldSlug || w?.worldId || 'world');
    return {
      worldId,
      worldName: resolveWorldName(worldId, w?.worldName),
      totalSessions: toCount(w?.totalSessions),
      completedSessions: toCount(w?.completedSessions),
      voluntarySessions: toCount(w?.voluntarySessions)
    };
  });

  const totalSessions = worlds.reduce((sum, w) => sum + w.totalSessions, 0);
  const totalCompletedSessions = worlds.reduce((sum, w) => sum + w.completedSessions, 0);
  const totalVoluntarySessions = worlds.reduce((sum, w) => sum + w.voluntarySessions, 0);

  return {
    classroom: {
      id: String(rawEx?.classId || rawEx?.classroom?.id || classMeta?.id || ''),
      name: String(rawEx?.className || rawEx?.classroom?.name || classMeta?.name || 'Classroom'),
      gradeLevel: toNumberOrNull(rawEx?.gradeLevel ?? rawEx?.classroom?.gradeLevel) ?? classMeta?.gradeLevel ?? null
    },
    explorationBreadth: normalizePercentageToFraction(rawEx?.explorationBreadthPct),
    totalSessions,
    totalCompletedSessions,
    totalVoluntarySessions,
    worlds,
    interestDisclaimer: typeof rawEx?.exploratoryDisclaimer === 'string' ? rawEx.exploratoryDisclaimer : ''
  };
}

export function normalizeClassReport(
  rawRp: any,
  classMeta?: TeacherClass | null
): NormalizedClassReport {
  const perf = rawRp?.performanceSummary || {};
  const cog = rawRp?.cognitiveProfileSummary || {};
  const dimensionsObj = cog?.dimensions && typeof cog.dimensions === 'object' ? cog.dimensions : {};

  const skillSummaries = Object.entries(dimensionsObj).map(([name, dim]: [string, any]) => {
    const evidenceCount = toCount(dim?.distinctQuestions);
    const score = toNumberOrNull(dim?.score);
    return {
      name,
      evidenceCount,
      score,
      status: (score !== null && evidenceCount >= 5 ? 'sufficient' : 'insufficient') as 'sufficient' | 'insufficient',
      statusLabel: typeof dim?.status === 'string' ? dim.status : ''
    };
  });

  return {
    classroom: {
      id: String(rawRp?.classId || rawRp?.classroom?.id || classMeta?.id || ''),
      name: String(rawRp?.className || rawRp?.classroom?.name || classMeta?.name || 'Classroom'),
      gradeLevel: toNumberOrNull(rawRp?.gradeLevel) ?? classMeta?.gradeLevel ?? null,
      studentCount: toCount(rawRp?.totalEnrolledStudents ?? classMeta?.studentCount),
      academicYear:
        typeof rawRp?.academicYear === 'string' ? rawRp.academicYear : classMeta?.academicYear
    },
    reportDate: toValidIsoDate(rawRp?.reportGeneratedAt),
    metrics: {
      totalSessions: toCount(rawRp?.totalSessionsLogged),
      totalAttempts: toCount(perf?.totalAttempts),
      distinctChallenges: toCount(perf?.distinctQuestions),
      firstAttemptAccuracy: normalizePercentageToFraction(perf?.firstAttemptAccuracy),
      finalAccuracy: normalizePercentageToFraction(perf?.finalMasteryAccuracy),
      independentSuccessRate: normalizePercentageToFraction(perf?.independentSuccessRate)
    },
    skillSummaries,
    pedagogicalSummary:
      typeof rawRp?.pedagogicalSummary === 'string' && rawRp.pedagogicalSummary.trim().length > 0
        ? rawRp.pedagogicalSummary
        : null,
    recommendations: Array.isArray(rawRp?.recommendations)
      ? rawRp.recommendations.filter((r: unknown): r is string => typeof r === 'string' && r.trim().length > 0)
      : [],
    nonDiagnosticDisclaimer:
      (typeof rawRp?.disclaimers?.nonDiagnostic === 'string' && rawRp.disclaimers.nonDiagnostic) ||
      (typeof cog?.nonDiagnosticDisclaimer === 'string' && cog.nonDiagnosticDisclaimer) ||
      ''
  };
}
