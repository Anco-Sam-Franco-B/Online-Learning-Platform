const notificationService = require('../services/notificationService');
const { success } = require('../utils/response');

const notificationController = {
  async list(req, res, next) {
    try {
      const notifications = await notificationService.getByUser(req.user.id);
      success(res, notifications);
    } catch (err) { next(err); }
  },

  async unreadCount(req, res, next) {
    try {
      const count = await notificationService.getUnreadCount(req.user.id);
      success(res, { count });
    } catch (err) { next(err); }
  },

  async markRead(req, res, next) {
    try {
      const notification = await notificationService.markRead(req.params.id, req.user.id);
      success(res, notification, 'Marked as read');
    } catch (err) { next(err); }
  },

  async markAllRead(req, res, next) {
    try {
      await notificationService.markAllRead(req.user.id);
      success(res, null, 'All notifications marked as read');
    } catch (err) { next(err); }
  },
};

module.exports = notificationController;
