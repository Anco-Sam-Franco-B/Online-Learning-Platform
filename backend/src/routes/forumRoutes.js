const express = require('express');
const router = express.Router();
const forumController = require('../controllers/forumController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');

router.post('/topics', authenticate, forumController.createTopic);
router.get('/topics/course/:courseId', authenticate, forumController.listTopics);
router.get('/topics/:id', authenticate, forumController.getTopic);
router.put('/topics/:id', authenticate, authorize('teacher', 'admin', 'super_admin'), forumController.updateTopic);
router.delete('/topics/:id', authenticate, authorize('teacher', 'admin', 'super_admin'), forumController.removeTopic);

router.post('/posts', authenticate, forumController.createPost);
router.get('/posts/topic/:topicId', authenticate, forumController.listPosts);
router.put('/posts/:id', authenticate, forumController.updatePost);
router.delete('/posts/:id', authenticate, authorize('teacher', 'admin', 'super_admin'), forumController.removePost);

module.exports = router;
