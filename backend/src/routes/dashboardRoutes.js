const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.get('/admin', authenticate, authorize('admin', 'super_admin'), dashboardController.admin);
router.get('/teacher', authenticate, authorize('teacher', 'super_admin'), dashboardController.teacher);
router.get('/student', authenticate, authorize('student'), dashboardController.student);
router.get('/parent', authenticate, authorize('parent'), dashboardController.parent);

module.exports = router;
