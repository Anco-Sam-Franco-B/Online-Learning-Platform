const forumService = require('../services/forumService');
const { success } = require('../utils/response');

const forumController = {
  async createTopic(req, res, next) {
    try {
      const result = await forumService.createTopic({ ...req.body, user_id: req.user.id });
      success(res, result, 'Topic created', 201);
    } catch (err) { next(err); }
  },

  async listTopics(req, res, next) {
    try {
      const result = await forumService.listTopics(req.params.courseId);
      success(res, result);
    } catch (err) { next(err); }
  },

  async getTopic(req, res, next) {
    try {
      const result = await forumService.getTopic(req.params.id);
      success(res, result);
    } catch (err) { next(err); }
  },

  async updateTopic(req, res, next) {
    try {
      const result = await forumService.updateTopic(req.params.id, req.body);
      success(res, result, 'Topic updated');
    } catch (err) { next(err); }
  },

  async removeTopic(req, res, next) {
    try {
      await forumService.removeTopic(req.params.id);
      success(res, null, 'Topic deleted');
    } catch (err) { next(err); }
  },

  async createPost(req, res, next) {
    try {
      const result = await forumService.createPost({ ...req.body, user_id: req.user.id });
      success(res, result, 'Post created', 201);
    } catch (err) { next(err); }
  },

  async listPosts(req, res, next) {
    try {
      const result = await forumService.listPosts(req.params.topicId);
      success(res, result);
    } catch (err) { next(err); }
  },

  async updatePost(req, res, next) {
    try {
      const result = await forumService.updatePost(req.params.id, req.body.content);
      success(res, result, 'Post updated');
    } catch (err) { next(err); }
  },

  async removePost(req, res, next) {
    try {
      await forumService.removePost(req.params.id);
      success(res, null, 'Post deleted');
    } catch (err) { next(err); }
  },
};

module.exports = forumController;
