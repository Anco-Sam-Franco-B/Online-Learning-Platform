const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.post('/', authenticate, authorize('teacher', 'admin', 'super_admin'), assignmentController.create);
router.get('/course/:courseId', assignmentController.listByCourse);
router.get('/:id', assignmentController.getById);
router.put('/:id', authenticate, authorize('teacher', 'admin', 'super_admin'), assignmentController.update);
router.delete('/:id', authenticate, authorize('teacher', 'admin', 'super_admin'), assignmentController.delete);

router.post('/:id/submit', authenticate, authorize('student'), assignmentController.submit);
router.get('/:id/submissions', authenticate, authorize('teacher', 'admin', 'super_admin'), assignmentController.getSubmissions);
router.get('/:id/my-submission', authenticate, authorize('student'), assignmentController.getMySubmission);
router.put('/:id/grade/:submissionId', authenticate, authorize('teacher', 'admin', 'super_admin'), assignmentController.grade);

module.exports = router;
