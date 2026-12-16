import { Router } from 'express';
import { ResearcherController } from '../controllers/researcherController';
import { authenticateJwt, requireRole, requireResearcherOfStudy } from '../middleware/auth';

const router = Router();

// All routes require researcher authentication and role
router.use(authenticateJwt);
router.use(requireRole('researcher'));

// Researcher Studies
router.get('/studies', ResearcherController.getResearcherStudies);

// Study Overview
router.get('/study/:studyId/overview', requireResearcherOfStudy, ResearcherController.getStudyOverview);

// Cohort Analytics (Performance, Accuracy, Engagement)
router.get('/study/:studyId/cohort/analytics', requireResearcherOfStudy, ResearcherController.getCohortAnalytics);

// Formative Cognitive Research (8 dimensions & Pacing telemetry)
router.get('/study/:studyId/cohort/skills', requireResearcherOfStudy, ResearcherController.getCohortSkills);

// Subject World Exploration (Multi-curricular breadth & replay analysis)
router.get('/study/:studyId/cohort/exploration', requireResearcherOfStudy, ResearcherController.getCohortExploration);

// Longitudinal Research (Pseudonymized participant tracking)
router.get('/study/:studyId/cohort/longitudinal', requireResearcherOfStudy, ResearcherController.getLongitudinalData);

// Research Reports
router.get('/study/:studyId/reports', requireResearcherOfStudy, ResearcherController.getResearchReports);

// Controlled Report Export (k >= 5 enforced)
router.post('/study/:studyId/reports/export', requireResearcherOfStudy, ResearcherController.exportResearchReport);

// Study Access Audit Trail
router.get('/study/:studyId/audit', requireResearcherOfStudy, ResearcherController.getStudyAuditTrail);

// Legacy De-identified Telemetry Data
router.get('/cohort-data', ResearcherController.getAnonymizedCohortData);

export default router;
