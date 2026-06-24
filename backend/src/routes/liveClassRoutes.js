const express = require('express');
const router = express.Router();
const liveClassController = require('../controllers/liveClassController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.get('/upcoming', authenticate, liveClassController.getUpcoming);
router.get('/', authenticate, liveClassController.listAll);
router.post('/', authenticate, authorize('teacher', 'admin', 'super_admin'), liveClassController.create);
router.get('/course/:courseId', authenticate, liveClassController.listByCourse);
router.get('/mine', authenticate, authorize('teacher'), liveClassController.listByTeacher);
router.get('/:id', authenticate, liveClassController.getById);
router.put('/:id', authenticate, authorize('teacher', 'admin', 'super_admin'), liveClassController.update);
router.patch('/:id/status', authenticate, authorize('teacher', 'admin', 'super_admin'), liveClassController.updateStatus);
router.delete('/:id', authenticate, authorize('teacher', 'admin', 'super_admin'), liveClassController.delete);

module.exports = router;
