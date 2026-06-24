const liveClassService = require('../services/liveClassService');
const { success } = require('../utils/response');

const liveClassController = {
  async create(req, res, next) {
    try {
      const liveClass = await liveClassService.create({ ...req.body, teacherId: req.user.id });
      success(res, liveClass, 'Live class created', 201);
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const liveClass = await liveClassService.findById(req.params.id);
      success(res, liveClass);
    } catch (err) { next(err); }
  },

  async listByCourse(req, res, next) {
    try {
      const liveClasses = await liveClassService.findByCourse(req.params.courseId);
      success(res, liveClasses);
    } catch (err) { next(err); }
  },

  async listByTeacher(req, res, next) {
    try {
      const liveClasses = await liveClassService.findByTeacher(req.user.id);
      success(res, liveClasses);
    } catch (err) { next(err); }
  },

  async listAll(req, res, next) {
    try {
      const liveClasses = await liveClassService.getAll();
      success(res, liveClasses);
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const liveClass = await liveClassService.update(req.params.id, req.body);
      success(res, liveClass, 'Live class updated');
    } catch (err) { next(err); }
  },

  async delete(req, res, next) {
    try {
      await liveClassService.delete(req.params.id);
      success(res, null, 'Live class deleted');
    } catch (err) { next(err); }
  },

  async updateStatus(req, res, next) {
    try {
      const liveClass = await liveClassService.updateStatus(req.params.id, req.body.status);
      success(res, liveClass, 'Status updated');
    } catch (err) { next(err); }
  },

  async getUpcoming(req, res, next) {
    try {
      const days = parseInt(req.query.days) || 7;
      const liveClasses = await liveClassService.getUpcoming(days);
      success(res, liveClasses);
    } catch (err) { next(err); }
  },
};

module.exports = liveClassController;
