const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcementController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.get('/', authenticate, announcementController.list);
router.post('/', authenticate, authorize('admin', 'teacher', 'super_admin'), announcementController.create);
router.delete('/:id', authenticate, authorize('admin', 'super_admin'), announcementController.delete);

module.exports = router;
