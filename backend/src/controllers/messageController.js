const messageService = require('../services/messageService');
const { success } = require('../utils/response');

const messageController = {
  async send(req, res, next) {
    try {
      const message = await messageService.send({ ...req.body, senderId: req.user.id });
      success(res, message, 'Message sent', 201);
    } catch (err) { next(err); }
  },

  async conversations(req, res, next) {
    try {
      const convos = await messageService.getConversations(req.user.id);
      success(res, convos);
    } catch (err) { next(err); }
  },

  async thread(req, res, next) {
    try {
      const messages = await messageService.getThread(req.user.id, req.params.userId);
      success(res, messages);
    } catch (err) { next(err); }
  },

  async unreadCount(req, res, next) {
    try {
      const count = await messageService.getUnreadCount(req.user.id);
      success(res, { count });
    } catch (err) { next(err); }
  },
};

module.exports = messageController;
