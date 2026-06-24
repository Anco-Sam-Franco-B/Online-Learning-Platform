const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.post('/webhook/stripe', paymentController.handleWebhook);
router.post('/create-intent', authenticate, authorize('student'), paymentController.createIntent);
router.post('/confirm', authenticate, authorize('student'), paymentController.confirm);
router.get('/history', authenticate, authorize('student'), paymentController.history);
router.get('/', authenticate, authorize('admin', 'super_admin'), paymentController.list);

module.exports = router;
