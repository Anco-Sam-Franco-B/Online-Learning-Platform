const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.get('/', courseController.list);
router.get('/:slug', courseController.getBySlug);
router.get('/id/:id', authenticate, courseController.getById);
router.post('/', authenticate, authorize('teacher', 'admin', 'super_admin'), courseController.create);
router.put('/:id', authenticate, authorize('teacher', 'admin', 'super_admin'), courseController.update);
router.delete('/:id', authenticate, authorize('admin', 'super_admin'), courseController.delete);
router.get('/:id/modules', courseController.getModules);
router.post('/:id/modules', authenticate, authorize('teacher', 'admin', 'super_admin'), courseController.createModule);

module.exports = router;
