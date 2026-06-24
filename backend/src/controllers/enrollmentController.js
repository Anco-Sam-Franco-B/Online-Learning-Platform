const enrollmentService = require('../services/enrollmentService');
const { success } = require('../utils/response');

const enrollmentController = {
  async enroll(req, res, next) {
    try {
      const enrollment = await enrollmentService.enroll(req.user.id, req.body.courseId);
      success(res, enrollment, 'Enrolled successfully', 201);
    } catch (err) { next(err); }
  },

  async myEnrollments(req, res, next) {
    try {
      const enrollments = await enrollmentService.getMyEnrollments(req.user.id);
      success(res, enrollments);
    } catch (err) { next(err); }
  },

  async list(req, res, next) {
    try {
      const enrollments = await enrollmentService.getAll(req.query);
      success(res, enrollments);
    } catch (err) { next(err); }
  },

  async updateProgress(req, res, next) {
    try {
      const enrollment = await enrollmentService.updateProgress(req.params.id, req.user.id, req.body.progress);
      success(res, enrollment, 'Progress updated');
    } catch (err) { next(err); }
  },
};

module.exports = enrollmentController;
