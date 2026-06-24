const express = require('express');
const router = express.Router();
const questionBankController = require('../controllers/questionBankController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.post('/', authenticate, authorize('teacher', 'admin', 'super_admin'), questionBankController.create);
router.get('/course/:courseId', authenticate, questionBankController.listByCourse);
router.get('/:id', authenticate, questionBankController.getById);
router.put('/:id', authenticate, authorize('teacher', 'admin', 'super_admin'), questionBankController.update);
router.delete('/:id', authenticate, authorize('teacher', 'admin', 'super_admin'), questionBankController.delete);
router.post('/:questionId/import-quiz/:quizId', authenticate, authorize('teacher', 'admin', 'super_admin'), questionBankController.importToQuiz);
router.post('/:questionId/import-exam/:examId', authenticate, authorize('teacher', 'admin', 'super_admin'), questionBankController.importToExam);

module.exports = router;
