const courseService = require('../services/courseService');
const { success, paginated } = require('../utils/response');

const courseController = {
  async list(req, res, next) {
    try {
      const { search, category, level, status, page = 1, limit = 20 } = req.query;
      const result = await courseService.findAll({ search, category, level, status, page: parseInt(page), limit: parseInt(limit) });
      paginated(res, result.courses, result.total, result.page, result.limit);
    } catch (err) { next(err); }
  },

  async getBySlug(req, res, next) {
    try {
      const course = await courseService.findBySlug(req.params.slug);
      success(res, course);
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const course = await courseService.findById(req.params.id);
      success(res, course);
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const course = await courseService.create({ ...req.body, teacherId: req.user.id });
      success(res, course, 'Course created successfully', 201);
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const course = await courseService.update(req.params.id, req.body);
      success(res, course, 'Course updated successfully');
    } catch (err) { next(err); }
  },

  async delete(req, res, next) {
    try {
      await courseService.delete(req.params.id);
      success(res, null, 'Course deleted successfully');
    } catch (err) { next(err); }
  },

  async getModules(req, res, next) {
    try {
      const modules = await courseService.getModules(req.params.id);
      success(res, modules);
    } catch (err) { next(err); }
  },

  async createModule(req, res, next) {
    try {
      const module = await courseService.createModule({ ...req.body, courseId: req.params.id });
      success(res, module, 'Module created successfully', 201);
    } catch (err) { next(err); }
  },
};

module.exports = courseController;
