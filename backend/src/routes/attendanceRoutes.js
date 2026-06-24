const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.post('/', authenticate, authorize('teacher', 'admin', 'super_admin'), attendanceController.mark);
router.post('/batch', authenticate, authorize('teacher', 'admin', 'super_admin'), attendanceController.markBatch);
router.get('/course/:courseId', authenticate, attendanceController.getByCourse);
router.get('/my', authenticate, authorize('student'), attendanceController.getMyAttendance);
router.get('/report/:studentId/:courseId', authenticate, authorize('teacher', 'admin', 'parent', 'super_admin'), attendanceController.getReport);

module.exports = router;
