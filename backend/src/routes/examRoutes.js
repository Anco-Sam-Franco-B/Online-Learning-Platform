const express = require('express');
const router = express.Router();
const examController = require('../controllers/examController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.post('/', authenticate, authorize('teacher', 'admin', 'super_admin'), examController.create);
router.get('/course/:courseId', examController.listByCourse);
router.get('/:id', examController.getById);
router.put('/:id', authenticate, authorize('teacher', 'admin', 'super_admin'), examController.update);
router.delete('/:id', authenticate, authorize('teacher', 'admin', 'super_admin'), examController.delete);

router.get('/:id/questions', examController.getQuestions);
router.post('/:id/questions', authenticate, authorize('teacher', 'admin', 'super_admin'), examController.addQuestion);
router.put('/:id/questions/:questionId', authenticate, authorize('teacher', 'admin', 'super_admin'), examController.updateQuestion);
router.delete('/:id/questions/:questionId', authenticate, authorize('teacher', 'admin', 'super_admin'), examController.deleteQuestion);

router.post('/:id/start', authenticate, authorize('student'), examController.startAttempt);
router.post('/:attemptId/submit', authenticate, authorize('student'), examController.submitAttempt);
router.post('/:attemptId/grade/:answerId', authenticate, authorize('teacher', 'admin', 'super_admin'), examController.gradeEssay);

router.get('/:id/attempts', authenticate, examController.getMyAttempts);
router.get('/attempts/:attemptId', authenticate, examController.getAttemptDetails);

module.exports = router;
