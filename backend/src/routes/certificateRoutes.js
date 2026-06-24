const express = require('express');
const router = express.Router();
const certificateController = require('../controllers/certificateController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.get('/verify/:code', certificateController.verify);
router.post('/generate', authenticate, authorize('student'), certificateController.generate);
router.get('/my', authenticate, authorize('student'), certificateController.myCertificates);
router.get('/', authenticate, authorize('admin', 'super_admin'), certificateController.list);

module.exports = router;
