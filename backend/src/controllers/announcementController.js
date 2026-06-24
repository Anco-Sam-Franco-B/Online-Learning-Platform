const announcementService = require('../services/announcementService');
const { success } = require('../utils/response');

const announcementController = {
  async create(req, res, next) {
    try {
      const announcement = await announcementService.create({ ...req.body, userId: req.user.id });
      success(res, announcement, 'Announcement created', 201);
    } catch (err) { next(err); }
  },

  async list(req, res, next) {
    try {
      const role = req.user?.roles?.[0] || null;
      const announcements = await announcementService.findAll(role);
      success(res, announcements);
    } catch (err) { next(err); }
  },

  async delete(req, res, next) {
    try {
      await announcementService.delete(req.params.id);
      success(res, null, 'Announcement deleted');
    } catch (err) { next(err); }
  },
};

module.exports = announcementController;
