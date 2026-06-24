const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.get('/', categoryController.list);
router.get('/:id', categoryController.getById);
router.post('/', authenticate, authorize('admin', 'super_admin'), categoryController.create);
router.put('/:id', authenticate, authorize('admin', 'super_admin'), categoryController.update);
router.delete('/:id', authenticate, authorize('admin', 'super_admin'), categoryController.delete);

module.exports = router;
