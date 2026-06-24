const express = require('express');
const router = express.Router();
const timetableController = require('../controllers/timetableController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.post('/', authenticate, authorize('admin', 'super_admin'), timetableController.create);
router.get('/', authenticate, timetableController.list);
router.get('/my', authenticate, timetableController.mySchedule);
router.get('/:id', authenticate, timetableController.getById);
router.put('/:id', authenticate, authorize('admin', 'super_admin'), timetableController.update);
router.delete('/:id', authenticate, authorize('admin', 'super_admin'), timetableController.remove);

module.exports = router;
