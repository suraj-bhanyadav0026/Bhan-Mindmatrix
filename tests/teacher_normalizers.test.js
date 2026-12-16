const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

/**
 * Compiles apps/web/src/lib/teacherNormalizers.ts into a temporary directory
 * using the workspace TypeScript compiler so unit tests execute the exact production module.
 */
function loadTeacherNormalizers() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bhan-teacher-norm-'));
  const repoRoot = path.resolve(__dirname, '..');
  const srcFile = path.join(repoRoot, 'apps/web/src/lib/teacherNormalizers.ts');
  const tscBin = path.join(repoRoot, 'node_modules/.bin/tsc');

  execFileSync(
    tscBin,
    [
      srcFile,
      '--outDir', tmpDir,
      '--module', 'commonjs',
      '--target', 'ES2022',
      '--moduleResolution', 'node',
      '--esModuleInterop',
      '--skipLibCheck',
      '--strict'
    ],
    { cwd: repoRoot, stdio: 'pipe' }
  );

  // Symlink hoisted node_modules so compiled CommonJS resolves @bhan-mindmatrix/shared cleanly
  fs.symlinkSync(path.join(repoRoot, 'node_modules'), path.join(tmpDir, 'node_modules'), 'dir');

  // Resolve compiled module path cleanly
  const compiledPath = path.join(tmpDir, 'apps/web/src/lib/teacherNormalizers.js');
  const directPath = path.join(tmpDir, 'teacherNormalizers.js');
  const target = fs.existsSync(directPath) ? directPath : compiledPath;
  const mod = require(target);
  return { mod, tmpDir };
}

function runNormalizationTests() {
  const { mod, tmpDir } = loadTeacherNormalizers();
  let passed = 0;

  try {
    const {
      isValidMongoObjectId,
      normalizePercentageToFraction,
      toValidIsoDate,
      normalizeTeacherClasses,
      normalizeTeacherOverview,
      normalizeClassAnalytics,
      normalizeClassSkills,
      normalizeClassStudents,
      normalizeStudentProgressDetail,
      normalizeClassAlerts,
      normalizeClassExploration,
      normalizeClassReport
    } = mod;

    // 1. ObjectId guard rejects synthetic fallback ID and malformed strings
    {
      assert.strictEqual(isValidMongoObjectId('6b00b9376359646e88acf41c'), true);
      assert.strictEqual(isValidMongoObjectId('class_demo_7a'), false);
      assert.strictEqual(isValidMongoObjectId(''), false);
      assert.strictEqual(isValidMongoObjectId(null), false);

      const { classes, invalidIds } = normalizeTeacherClasses({
        classes: [
          { id: 'class_demo_7a', className: 'Synthetic Fallback', gradeLevel: 7, studentCount: 24 },
          { id: '6b00b9376359646e88acf41c', className: 'Grade 7-A STEM Explorers', gradeLevel: 7, studentCount: 1 }
        ]
      });
      assert.strictEqual(classes.length, 1);
      assert.strictEqual(classes[0].id, '6b00b9376359646e88acf41c');
      assert.deepStrictEqual(invalidIds, ['class_demo_7a']);

      const empty = normalizeTeacherClasses({ classes: [] });
      assert.deepStrictEqual(empty.classes, []);
      passed++;
    }

    // 2. Percentage conversion & date safety
    {
      assert.strictEqual(normalizePercentageToFraction(64.7), 0.647);
      assert.strictEqual(normalizePercentageToFraction(100), 1);
      assert.strictEqual(normalizePercentageToFraction(0), 0);
      assert.strictEqual(normalizePercentageToFraction(null), null);
      assert.strictEqual(normalizePercentageToFraction(undefined), null);
      assert.strictEqual(normalizePercentageToFraction(Number.NaN), null);

      assert.strictEqual(toValidIsoDate(null), null);
      assert.strictEqual(toValidIsoDate(undefined), null);
      assert.strictEqual(toValidIsoDate('not-a-valid-date'), null);
      assert.strictEqual(toValidIsoDate('2026-12-15T16:21:15.497Z'), '2026-12-15T16:21:15.497Z');
      passed++;
    }

    const classMeta = {
      id: '6b00b9376359646e88acf41c',
      name: 'Grade 7-A STEM Explorers',
      gradeLevel: 7,
      studentCount: 1,
      academicYear: '2026-2027'
    };

    // 3. Overview normalization
    {
      const ov = normalizeTeacherOverview(
        {
          classInfo: { id: '6b00b9376359646e88acf41c', className: 'Grade 7-A STEM Explorers', gradeLevel: 7, studentCount: 1 },
          summary: { totalStudentsEnrolled: 1, activeStudentsCount: 1, totalCompletedSessions: 12, distinctChallengesCompleted: 17, totalAttemptsLogged: 18 },
          recentActivities: [
            { sessionId: 's1', studentName: 'Aarav Bhan (Demo Student)', gameSlug: 'tangram-quest', gameName: 'Tangram Quest', world: 'creative', durationSeconds: 30, totalQuestions: 1, totalCorrect: 1, completedAt: '2026-11-23T19:13:18.269Z' }
          ]
        },
        classMeta
      );
      assert.strictEqual(ov.classroom.name, 'Grade 7-A STEM Explorers');
      assert.strictEqual(ov.summary.totalSessionsCompleted, 12);
      assert.strictEqual(ov.summary.classMasteryAccuracy, null);
      assert.strictEqual(ov.recentActivities.length, 1);
      passed++;
    }

    // 4. Class Analytics normalization (actual backend shape + empty/null edge case)
    {
      const an = normalizeClassAnalytics(
        {
          classId: '6b00b9376359646e88acf41c',
          className: 'Grade 7-A STEM Explorers',
          studentCount: 1,
          activeStudentCount: 1,
          performance: {
            distinctQuestions: 17,
            totalAttempts: 18,
            firstAttemptAccuracy: 64.7,
            finalMasteryAccuracy: 64.7,
            independentSuccessRate: 58.8,
            hintAssistedSuccessRate: 100,
            averageAttemptsPerChallenge: 1.06,
            bySubject: {
              math: { distinctQuestions: 12, totalAttempts: 13, firstAttemptAccuracy: 50, finalMasteryAccuracy: 50 }
            }
          },
          engagement: { totalSessions: 13 }
        },
        classMeta
      );
      assert.strictEqual(an.classroom.name, 'Grade 7-A STEM Explorers');
      assert.strictEqual(an.counts.totalAttempts, 18);
      assert.strictEqual(an.counts.distinctChallenges, 17);
      assert.strictEqual(an.performance.firstAttemptAccuracy, 0.647);
      assert.strictEqual(an.performance.independentSuccessRate, 0.588);
      assert.strictEqual(an.performance.hintAssistedSuccessRate, 1);
      assert.deepStrictEqual(an.weeklyTrend, []); // Never fabricated
      assert.strictEqual(an.subjectDistribution.length, 1);
      assert.strictEqual(an.subjectDistribution[0].worldName, 'Math Universe');
      assert.strictEqual(an.subjectDistribution[0].accuracy, 0.5);
      assert.strictEqual(an.subjectDistribution[0].sessionsCount, null);

      const anNull = normalizeClassAnalytics(
        {
          classId: '6b00b9376359646e88acf41c',
          className: 'Empty Class',
          studentCount: 0,
          performance: {
            distinctQuestions: 0,
            totalAttempts: 0,
            firstAttemptAccuracy: null,
            finalMasteryAccuracy: null,
            independentSuccessRate: null,
            hintAssistedSuccessRate: null,
            bySubject: {}
          },
          engagement: { totalSessions: 0 }
        },
        classMeta
      );
      assert.strictEqual(anNull.performance.firstAttemptAccuracy, null);
      assert.deepStrictEqual(anNull.subjectDistribution, []);
      passed++;
    }

    // 5. Skill Profile normalization
    {
      const sk = normalizeClassSkills(
        {
          classId: '6b00b9376359646e88acf41c',
          className: 'Grade 7-A STEM Explorers',
          cognitiveProfile: {
            reportingCategory: 'Consistent Observation',
            dimensions: {
              'Pattern Recognition': { score: 47.5, distinctQuestions: 12, status: 'Developing Pattern', gameEvidence: ['pattern-detective'] },
              'Hypothesis Testing': { score: null, distinctQuestions: 1, status: 'Insufficient Evidence (1/5 distinct challenges)', gameEvidence: ['experiment-predictor'] }
            },
            nonDiagnosticDisclaimer: 'Formative only.'
          },
          pacingSeparation: { totalObservations: 18, validObservations: 18, flaggedOutliersCount: 2, medianActiveTimeMs: 3500, iqrMs: 500 },
          disclaimers: { nonDiagnostic: 'Formative only.', speedExclusion: 'Speed excluded.' }
        },
        classMeta
      );
      assert.strictEqual(sk.skills.length, 2);
      assert.strictEqual(sk.skills[0].status, 'sufficient');
      assert.strictEqual(sk.skills[0].score, 47.5);
      assert.deepStrictEqual(sk.skills[0].primaryGames, ['Pattern Detective']);
      assert.strictEqual(sk.skills[1].status, 'insufficient');
      assert.strictEqual(sk.skills[1].score, null);
      assert.strictEqual(sk.pacingTelemetry.medianResponseSeconds, 3.5);
      assert.strictEqual(sk.pacingTelemetry.iqrResponseSeconds, 0.5);
      assert.strictEqual(sk.pacingTelemetry.outlierCount, 2);
      passed++;
    }

    // 6. Students Roster & Student Progress Modal normalization (including missing dates & null accuracy)
    {
      const roster = normalizeClassStudents({
        students: [
          {
            id: '6b00b9376359646e88acf418',
            displayName: 'Aarav Bhan (Demo Student)',
            gradeLevel: 7,
            xpTotal: 2320,
            level: 4,
            lastActiveAt: '2026-11-20T21:18:47.231Z',
            metrics: { totalSessions: 13, distinctChallengesCompleted: 17, accuracyPercentage: 66.7, independentSuccessPercentage: 61.1, learningTrend: 'Consistent Pattern' }
          },
          {
            id: '6b00b9376359646e88acf419',
            displayName: 'New Learner',
            gradeLevel: 7,
            xpTotal: 0,
            level: 1,
            lastActiveAt: null,
            metrics: { totalSessions: 0, distinctChallengesCompleted: 0, accuracyPercentage: null, independentSuccessPercentage: undefined }
          }
        ]
      });
      assert.strictEqual(roster.length, 2);
      assert.strictEqual(roster[0].accuracyRate, 0.667);
      assert.strictEqual(roster[0].independentSuccessRate, 0.611);
      assert.strictEqual(roster[0].recentActivityDate, '2026-11-20T21:18:47.231Z');
      assert.strictEqual(roster[1].accuracyRate, null);
      assert.strictEqual(roster[1].independentSuccessRate, null);
      assert.strictEqual(roster[1].recentActivityDate, null);

      const detail = normalizeStudentProgressDetail({
        student: { id: '6b00b9376359646e88acf418', displayName: 'Aarav Bhan (Demo Student)', gradeLevel: 7, level: 4, xpTotal: 2320, streakDays: 6 },
        performance: { distinctQuestions: 17, totalAttempts: 18, firstAttemptAccuracy: 64.7, finalMasteryAccuracy: 64.7, independentSuccessRate: 58.8 },
        cognitiveProfile: {
          dimensions: {
            'Pattern Recognition': { score: 47.5, distinctQuestions: 12, status: 'Developing Pattern' },
            'Working Memory': { score: null, distinctQuestions: 0, status: 'Insufficient Evidence (0/5 distinct challenges)' }
          }
        },
        timingSummary: { totalObservations: 18, medianActiveTimeMs: 3500 },
        interest: { explorationBreadthPct: 100 },
        disclaimers: { nonDiagnostic: 'Formative summary.' }
      });
      assert.ok(detail);
      assert.strictEqual(detail.summary.firstAttemptAccuracy, 0.647);
      assert.strictEqual(detail.summary.explorationBreadth, 1);
      assert.strictEqual(detail.pacing.medianResponseSeconds, 3.5);
      assert.deepStrictEqual(detail.supportNotes, []); // Never fabricated
      assert.strictEqual(normalizeStudentProgressDetail(null), null);
      passed++;
    }

    // 7. Alerts normalization
    {
      const al = normalizeClassAlerts({
        alerts: [
          {
            type: 'INCOMPLETE_SESSION',
            severity: 'info',
            studentId: '6b00b9376359646e88acf418',
            studentName: 'Aarav Bhan (Demo Student)',
            title: 'Session Paused in pattern-detective',
            evidence: 'Session was started on 24/11/2026 and remains unfinished.',
            pedagogicalRecommendation: 'Encourage completing the remaining challenges during next class review time.'
          }
        ],
        framingNotice: 'Non-deficit framing.'
      });
      assert.strictEqual(al.alerts.length, 1);
      assert.ok(al.alerts[0].id.includes('INCOMPLETE_SESSION'));
      assert.strictEqual(
        al.alerts[0].pedagogicalRecommendation,
        'Encourage completing the remaining challenges during next class review time.'
      );
      assert.strictEqual(normalizeClassAlerts({ alerts: [] }).alerts.length, 0);
      passed++;
    }

    // 8. Exploration normalization
    {
      const ex = normalizeClassExploration(
        {
          classId: '6b00b9376359646e88acf41c',
          className: 'Grade 7-A STEM Explorers',
          explorationBreadthPct: 100,
          worldDistributions: [
            { worldSlug: 'math', worldName: 'Math Universe', totalSessions: 8, completedSessions: 7, voluntarySessions: 8 },
            { worldSlug: 'code', worldName: 'Code Galaxy', totalSessions: 1, completedSessions: 1, voluntarySessions: 1 }
          ],
          exploratoryDisclaimer: 'Time spent alone does not prove interest.'
        },
        classMeta
      );
      assert.strictEqual(ex.explorationBreadth, 1);
      assert.strictEqual(ex.totalSessions, 9);
      assert.strictEqual(ex.totalCompletedSessions, 8);
      assert.strictEqual(ex.totalVoluntarySessions, 9);
      assert.strictEqual(ex.worlds.length, 2);
      assert.strictEqual(ex.worlds[0].worldId, 'math');
      passed++;
    }

    // 9. Class Report normalization (no fabricated pedagogicalSummary/recommendations)
    {
      const rp = normalizeClassReport(
        {
          classId: '6b00b9376359646e88acf41c',
          className: 'Grade 7-A STEM Explorers',
          gradeLevel: 7,
          academicYear: '2026-2027',
          reportGeneratedAt: '2026-12-15T16:21:15.497Z',
          totalEnrolledStudents: 1,
          totalSessionsLogged: 13,
          performanceSummary: { distinctQuestions: 17, totalAttempts: 18, firstAttemptAccuracy: 64.7, finalMasteryAccuracy: 64.7, independentSuccessRate: 58.8 },
          cognitiveProfileSummary: {
            dimensions: {
              'Pattern Recognition': { score: 47.5, distinctQuestions: 12, status: 'Developing Pattern' },
              'Algorithmic Thinking': { score: null, distinctQuestions: 1, status: 'Insufficient Evidence (1/5 distinct challenges)' }
            }
          },
          disclaimers: { nonDiagnostic: 'Formative educational summary.' }
        },
        classMeta
      );
      assert.strictEqual(rp.classroom.name, 'Grade 7-A STEM Explorers');
      assert.strictEqual(rp.metrics.distinctChallenges, 17);
      assert.strictEqual(rp.metrics.firstAttemptAccuracy, 0.647);
      assert.strictEqual(rp.skillSummaries.length, 2);
      assert.strictEqual(rp.pedagogicalSummary, null);
      assert.deepStrictEqual(rp.recommendations, []);
      passed++;
    }

    console.log(`PASS: All ${passed} Teacher Dashboard normalization test groups passed.`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

runNormalizationTests();
