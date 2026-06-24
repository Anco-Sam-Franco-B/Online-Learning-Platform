const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.get('/enrollments', authenticate, authorize('admin', 'super_admin'), analyticsController.getEnrollmentChart);
router.get('/revenue', authenticate, authorize('admin', 'super_admin'), analyticsController.getRevenueChart);
router.get('/attendance/:courseId', authenticate, authorize('teacher', 'admin', 'super_admin'), analyticsController.getAttendanceChart);
router.get('/grades/:courseId', authenticate, authorize('teacher', 'admin', 'super_admin'), analyticsController.getGradeDistribution);
router.get('/completion', authenticate, authorize('admin', 'super_admin'), analyticsController.getCourseCompletionStats);
router.get('/users', authenticate, authorize('admin', 'super_admin'), analyticsController.getRoleCounts);

module.exports = router;
