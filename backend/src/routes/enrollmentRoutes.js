const express = require('express');
const router = express.Router();
const enrollmentController = require('../controllers/enrollmentController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.post('/', authenticate, authorize('student'), enrollmentController.enroll);
router.get('/my', authenticate, authorize('student'), enrollmentController.myEnrollments);
router.get('/', authenticate, authorize('admin', 'teacher', 'super_admin'), enrollmentController.list);
router.put('/:id/progress', authenticate, authorize('student'), enrollmentController.updateProgress);

module.exports = router;
