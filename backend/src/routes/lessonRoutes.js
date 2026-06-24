const express = require('express');
const router = express.Router();
const lessonController = require('../controllers/lessonController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.get('/module/:moduleId', lessonController.list);
router.get('/:id', lessonController.getById);
router.post('/module/:moduleId', authenticate, authorize('teacher', 'admin', 'super_admin'), lessonController.create);
router.put('/:id', authenticate, authorize('teacher', 'admin', 'super_admin'), lessonController.update);
router.delete('/:id', authenticate, authorize('teacher', 'admin', 'super_admin'), lessonController.delete);
router.get('/:id/resources', lessonController.getResources);
router.post('/:id/resources', authenticate, authorize('teacher', 'admin', 'super_admin'), lessonController.addResource);

module.exports = router;
