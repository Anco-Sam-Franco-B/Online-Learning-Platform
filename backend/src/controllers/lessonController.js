const lessonService = require('../services/lessonService');
const { success } = require('../utils/response');

const lessonController = {
  async list(req, res, next) {
    try {
      const lessons = await lessonService.findByModule(req.params.moduleId);
      success(res, lessons);
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const lesson = await lessonService.findById(req.params.id);
      success(res, lesson);
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const lesson = await lessonService.create({ ...req.body, moduleId: req.params.moduleId });
      success(res, lesson, 'Lesson created successfully', 201);
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const lesson = await lessonService.update(req.params.id, req.body);
      success(res, lesson, 'Lesson updated successfully');
    } catch (err) { next(err); }
  },

  async delete(req, res, next) {
    try {
      await lessonService.delete(req.params.id);
      success(res, null, 'Lesson deleted successfully');
    } catch (err) { next(err); }
  },

  async getResources(req, res, next) {
    try {
      const resources = await lessonService.getResources(req.params.id);
      success(res, resources);
    } catch (err) { next(err); }
  },

  async addResource(req, res, next) {
    try {
      const resource = await lessonService.addResource({ ...req.body, lessonId: req.params.id });
      success(res, resource, 'Resource added successfully', 201);
    } catch (err) { next(err); }
  },
};

module.exports = lessonController;
