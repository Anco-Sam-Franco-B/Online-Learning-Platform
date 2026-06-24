const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.get('/', authenticate, authorize('admin', 'super_admin'), userController.list);
router.get('/teachers', userController.getTeachers);
router.get('/students', userController.getStudents);
router.get('/:id', authenticate, userController.getById);
router.put('/:id', authenticate, authorize('admin', 'super_admin'), userController.update);

router.put('/profile', authenticate, userController.updateProfile);
router.put('/password', authenticate, userController.updatePassword);
router.get('/notifications/channels', authenticate, userController.getNotificationChannels);
router.put('/notifications/channels', authenticate, userController.updateNotificationChannels);

module.exports = router;
