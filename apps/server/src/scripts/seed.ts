import mongoose from 'mongoose';
import { config } from '../config';
import { dbManager } from '../config/database';
import {
  User,
  StudentProfile,
  Class,
  ConsentRecord,
  Question,
  AuditLog
} from '../models';
import { hashPassword } from '../utils/crypto';
import { INITIAL_GAMES_QUESTION_SEEDS, IQuestion } from '@bhan-mindmatrix/shared';

/**
 * BHAN MINDMATRIX — Development Database Seed Script
 * ==============================================================================
 * SAFETY CONTRACTS:
 * 1. Strictly prohibited in production environments.
 * 2. All accounts are labeled as synthetic demonstration records.
 * 3. Idempotent: checks for existing accounts before inserting to prevent duplicates.
 * 4. Fake consent is explicitly marked as non-legal synthetic test verification.
 * ==============================================================================
 */

const DEMO_PASSWORD = process.env.DEMO_SEED_PASSWORD || 'DemoPassword123!';

async function runSeed() {
  // 1. Strict Production Guard
  if (config.isProduction || process.env.NODE_ENV === 'production') {
    console.error('================================================================');
    console.error('[FATAL SECURITY ERROR] Seed script executed in PRODUCTION mode!');
    console.error('Database seeding is strictly prohibited in production environments.');
    console.error('================================================================');
    process.exit(1);
  }

  console.log('================================================================');
  console.log('BHAN MINDMATRIX — Local Development Seed Utility');
  console.log('Target Database:', config.mongoUri);
  console.log('Environment:', config.nodeEnv);
  console.log('================================================================\n');

  try {
    await dbManager.connect();
    const passwordHash = await hashPassword(DEMO_PASSWORD);

    // 2. Seed Admin Account
    let adminUser = await User.findOne({ email: 'admin.demo@bhanmindmatrix.internal' });
    if (!adminUser) {
      adminUser = await User.create({
        email: 'admin.demo@bhanmindmatrix.internal',
        passwordHash,
        role: 'admin',
        status: 'active'
      });
      console.log('✓ Created synthetic Admin account: admin.demo@bhanmindmatrix.internal');
    } else {
      console.log('• Admin account already exists: admin.demo@bhanmindmatrix.internal');
    }

    // 3. Seed Researcher Account
    let researcherUser = await User.findOne({ email: 'researcher.demo@bhanmindmatrix.internal' });
    if (!researcherUser) {
      researcherUser = await User.create({
        email: 'researcher.demo@bhanmindmatrix.internal',
        passwordHash,
        role: 'researcher',
        status: 'active'
      });
      console.log('✓ Created synthetic Researcher account: researcher.demo@bhanmindmatrix.internal');
    } else {
      console.log('• Researcher account already exists: researcher.demo@bhanmindmatrix.internal');
    }

    // 4. Seed Educator Account
    let teacherUser = await User.findOne({ email: 'teacher.demo@bhanmindmatrix.internal' });
    if (!teacherUser) {
      teacherUser = await User.create({
        email: 'teacher.demo@bhanmindmatrix.internal',
        passwordHash,
        role: 'teacher',
        status: 'active'
      });
      console.log('✓ Created synthetic Educator account: teacher.demo@bhanmindmatrix.internal');
    } else {
      console.log('• Educator account already exists: teacher.demo@bhanmindmatrix.internal');
    }

    // 5. Seed Parent Account
    let parentUser = await User.findOne({ email: 'parent.demo@bhanmindmatrix.internal' });
    if (!parentUser) {
      parentUser = await User.create({
        email: 'parent.demo@bhanmindmatrix.internal',
        passwordHash,
        role: 'parent',
        status: 'active'
      });
      console.log('✓ Created synthetic Parent account: parent.demo@bhanmindmatrix.internal');
    } else {
      console.log('• Parent account already exists: parent.demo@bhanmindmatrix.internal');
    }

    // 6. Seed Student Account
    let studentUser = await User.findOne({ email: 'student.demo@bhanmindmatrix.internal' });
    if (!studentUser) {
      studentUser = await User.create({
        email: 'student.demo@bhanmindmatrix.internal',
        passwordHash,
        role: 'student',
        status: 'active'
      });
      console.log('✓ Created synthetic Student account: student.demo@bhanmindmatrix.internal');
    } else {
      console.log('• Student account already exists: student.demo@bhanmindmatrix.internal');
    }

    // 7. Seed Student Profile & Link to Guardian
    let studentProfile = await StudentProfile.findOne({ userId: studentUser._id });
    if (!studentProfile) {
      studentProfile = await StudentProfile.create({
        userId: studentUser._id,
        guardianId: parentUser._id,
        displayName: 'Aarav Bhan (Demo Student)',
        avatarId: 'astronaut-cyan',
        gradeLevel: 7,
        level: 4,
        xpTotal: 1420,
        streakDays: 6,
        isGuest: false,
        onboardingCompleted: true,
        lastActiveAt: new Date()
      });
      console.log('✓ Created synthetic Student Profile linked to Guardian');
    } else {
      console.log('• Student Profile already exists for student user');
    }

    // 8. Seed Classroom and Link Student & Educator
    let demoClass = await Class.findOne({ className: 'Grade 7-A STEM Explorers' });
    if (!demoClass) {
      demoClass = await Class.create({
        className: 'Grade 7-A STEM Explorers',
        gradeLevel: 7,
        academicYear: '2026-2027',
        teacherId: teacherUser._id,
        studentIds: [studentProfile._id]
      });
      console.log('✓ Created synthetic Classroom section: Grade 7-A STEM Explorers');
    } else {
      if (!demoClass.studentIds.includes(studentProfile._id as any)) {
        demoClass.studentIds.push(studentProfile._id as any);
        await demoClass.save();
      }
      console.log('• Classroom section verified with enrolled student profile');
    }

    // 9. Seed Synthetic Consent Record (Explicitly Non-Legal & Pending)
    let consentRecord = await ConsentRecord.findOne({ studentId: studentProfile._id });
    if (!consentRecord) {
      consentRecord = await ConsentRecord.create({
        studentId: studentProfile._id,
        guardianEmail: parentUser ? parentUser.email : 'parent.demo@bhanmindmatrix.internal',
        guardianRelationship: 'parent',
        consentType: 'dpdp_digital',
        status: 'pending',
        purpose: 'SYNTHETIC TEST RECORD ONLY — NOT A LEGALLY VALID CONSENT VERIFICATION (isLegallyValid: false). Demonstration purposes only.',
        verificationMethod: 'digital_parent_token',
        ipAddress: '127.0.0.1-synthetic-placeholder',
        verificationToken: `synthetic_dev_placeholder_token_${studentProfile._id}`,
        termsVersion: '1.0.0',
        metadata: {
          isLegallyValid: false,
          disclaimer: 'SYNTHETIC TEST RECORD ONLY — NOT A LEGALLY VALID CONSENT VERIFICATION'
        }
      });
      console.log('✓ Created synthetic Consent Record (Pending, Non-legal development fixture)');
    } else {
      console.log('• Synthetic Consent Record already exists for student profile');
    }

    // 10. Seed Initial Questions if Collection is Empty
    const existingQuestionCount = await Question.countDocuments();
    if (existingQuestionCount === 0) {
      let insertedCount = 0;
      const seedEntries: [string, IQuestion[]][] = Object.entries(INITIAL_GAMES_QUESTION_SEEDS);
      for (const [gameSlug, questionList] of seedEntries) {
        for (const q of questionList) {
          await Question.create({
            gameSlug,
            subject: q.subject,
            topic: q.topic,
            subtopic: q.subtopic,
            cognitiveSkill: q.cognitiveSkill,
            difficultyTier: q.difficultyTier,
            content: q.content,
            solution: q.solution,
            hints: q.hints,
            explanation: q.explanation
          });
          insertedCount++;
        }
      }
      console.log(`✓ Seeded ${insertedCount} curriculum inquiry questions into database.`);
    } else {
      console.log(`• Question collection contains ${existingQuestionCount} records.`);
    }

    // 11. Record Seed Action to AuditLog
    await AuditLog.create({
      actorId: adminUser._id,
      actorRole: 'admin',
      action: 'DEVELOPMENT_DATABASE_SEEDED',
      targetResource: 'Database:bhan_mindmatrix',
      ipAddress: '127.0.0.1',
      status: 'success'
    });

    console.log('\n================================================================');
    console.log('SEED COMPLETE: All synthetic demo accounts and records ready!');
    console.log('Demo Credentials for All Roles:');
    console.log('• Student:    student.demo@bhanmindmatrix.internal    / DemoPassword123!');
    console.log('• Parent:     parent.demo@bhanmindmatrix.internal     / DemoPassword123!');
    console.log('• Teacher:    teacher.demo@bhanmindmatrix.internal    / DemoPassword123!');
    console.log('• Researcher: researcher.demo@bhanmindmatrix.internal / DemoPassword123!');
    console.log('• Admin:      admin.demo@bhanmindmatrix.internal      / DemoPassword123!');
    console.log('================================================================\n');
  } catch (err) {
    console.error('[Error during seeding]:', err);
    process.exit(1);
  } finally {
    await dbManager.disconnect();
    process.exit(0);
  }
}

runSeed();
