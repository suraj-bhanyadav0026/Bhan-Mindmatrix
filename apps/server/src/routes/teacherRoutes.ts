import { Router } from 'express';
import { TeacherController } from '../controllers/teacherController';
import { authenticateJwt, requireRole, requireTeacherOfClass, requireStudentInClass } from '../middleware/auth';

const router = Router();

// All routes require teacher role
router.use(authenticateJwt);
router.use(requireRole('teacher'));

// Teacher Classes list
router.get('/classes', TeacherController.getTeacherClasses);

// Class Overview
router.get('/class/:classId/overview', requireTeacherOfClass, TeacherController.getClassOverview);

// Class Analytics
router.get('/class/:classId/analytics', requireTeacherOfClass, TeacherController.getClassAnalytics);

// Class Cognitive Skills
router.get('/class/:classId/skills', requireTeacherOfClass, TeacherController.getClassSkills);

// Class Students Roster
router.get('/class/:classId/students', requireTeacherOfClass, TeacherController.getClassStudents);

// Individual Student Progress within Class
router.get('/class/:classId/student/:studentId/progress', requireTeacherOfClass, requireStudentInClass, TeacherController.getStudentProgress);

// Learning Support Alerts
router.get('/class/:classId/alerts', requireTeacherOfClass, TeacherController.getClassAlerts);

// Subject World Exploration
router.get('/class/:classId/exploration', requireTeacherOfClass, TeacherController.getClassExploration);

// Class Educational Report
router.get('/class/:classId/report', requireTeacherOfClass, TeacherController.getClassReport);

export default router;
