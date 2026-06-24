const assignmentService = require('../services/assignmentService');
const { success } = require('../utils/response');

const assignmentController = {
  async create(req, res, next) {
    try {
      const assignment = await assignmentService.create({ ...req.body, teacherId: req.user.id });
      success(res, assignment, 'Assignment created', 201);
    } catch (err) { next(err); }
  },

  async listByCourse(req, res, next) {
    try {
      const assignments = await assignmentService.findByCourse(req.params.courseId);
      success(res, assignments);
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const assignment = await assignmentService.findById(req.params.id);
      success(res, assignment);
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const assignment = await assignmentService.update(req.params.id, req.body);
      success(res, assignment, 'Assignment updated');
    } catch (err) { next(err); }
  },

  async delete(req, res, next) {
    try {
      await assignmentService.delete(req.params.id);
      success(res, null, 'Assignment deleted');
    } catch (err) { next(err); }
  },

  async submit(req, res, next) {
    try {
      const submission = await assignmentService.submit(req.params.id, req.user.id, req.body);
      success(res, submission, 'Submitted successfully', 201);
    } catch (err) { next(err); }
  },

  async grade(req, res, next) {
    try {
      const submission = await assignmentService.grade(req.params.submissionId, req.user.id, req.body);
      success(res, submission, 'Graded successfully');
    } catch (err) { next(err); }
  },

  async getSubmissions(req, res, next) {
    try {
      const submissions = await assignmentService.getSubmissions(req.params.id);
      success(res, submissions);
    } catch (err) { next(err); }
  },

  async getMySubmission(req, res, next) {
    try {
      const submission = await assignmentService.getMySubmission(req.params.id, req.user.id);
      success(res, submission);
    } catch (err) { next(err); }
  },
};

module.exports = assignmentController;
