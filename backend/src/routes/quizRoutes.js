const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.post('/', authenticate, authorize('teacher', 'admin', 'super_admin'), quizController.create);
router.get('/course/:courseId', authenticate, quizController.listByCourse);
router.get('/:id', authenticate, quizController.getById);
router.put('/:id', authenticate, authorize('teacher', 'admin', 'super_admin'), quizController.update);
router.delete('/:id', authenticate, authorize('teacher', 'admin', 'super_admin'), quizController.remove);

router.post('/:quizId/questions', authenticate, authorize('teacher', 'admin', 'super_admin'), quizController.addQuestion);
router.get('/:quizId/questions', authenticate, quizController.getQuestions);
router.put('/questions/:questionId', authenticate, authorize('teacher', 'admin', 'super_admin'), quizController.updateQuestion);
router.delete('/questions/:questionId', authenticate, authorize('teacher', 'admin', 'super_admin'), quizController.removeQuestion);

router.post('/:quizId/attempts', authenticate, quizController.startAttempt);
router.post('/:quizId/attempts/:attemptId/submit', authenticate, quizController.submitAttempt);
router.get('/:quizId/attempts', authenticate, quizController.getAttempts);
router.get('/:quizId/my-attempts', authenticate, quizController.getMyAttempts);
router.post('/:quizId/attempts/:attemptId/grade/:questionId', authenticate, authorize('teacher', 'admin', 'super_admin'), quizController.gradeEssay);

module.exports = router;
