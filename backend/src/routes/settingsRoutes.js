const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.get('/', authenticate, authorize('admin', 'super_admin'), settingsController.getAll);
router.get('/group/:group', authenticate, authorize('admin', 'super_admin'), settingsController.getByGroup);
router.put('/:key', authenticate, authorize('admin', 'super_admin'), settingsController.update);

module.exports = router;
