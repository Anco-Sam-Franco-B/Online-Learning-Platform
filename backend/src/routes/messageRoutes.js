const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const authenticate = require('../middleware/auth');

router.get('/', authenticate, messageController.conversations);
router.post('/', authenticate, messageController.send);
router.get('/unread-count', authenticate, messageController.unreadCount);
router.get('/thread/:userId', authenticate, messageController.thread);

module.exports = router;
