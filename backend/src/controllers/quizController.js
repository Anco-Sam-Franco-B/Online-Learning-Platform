const quizService = require('../services/quizService');
const { success, error } = require('../utils/response');

const quizController = {
  async create(req, res, next) {
    try {
      const result = await quizService.create(req.body);
      success(res, result, 'Quiz created', 201);
    } catch (err) { next(err); }
  },

  async listByCourse(req, res, next) {
    try {
      const result = await quizService.listByCourse(req.params.courseId);
      success(res, result);
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const result = await quizService.getById(req.params.id);
      success(res, result);
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const result = await quizService.update(req.params.id, req.body);
      success(res, result, 'Quiz updated');
    } catch (err) { next(err); }
  },

  async remove(req, res, next) {
    try {
      await quizService.remove(req.params.id);
      success(res, null, 'Quiz deleted');
    } catch (err) { next(err); }
  },

  async addQuestion(req, res, next) {
    try {
      const result = await quizService.addQuestion(req.params.quizId, req.body);
      success(res, result, 'Question added', 201);
    } catch (err) { next(err); }
  },

  async getQuestions(req, res, next) {
    try {
      const result = await quizService.getQuestions(req.params.quizId);
      success(res, result);
    } catch (err) { next(err); }
  },

  async updateQuestion(req, res, next) {
    try {
      const result = await quizService.updateQuestion(req.params.questionId, req.body);
      success(res, result, 'Question updated');
    } catch (err) { next(err); }
  },

  async removeQuestion(req, res, next) {
    try {
      await quizService.removeQuestion(req.params.questionId);
      success(res, null, 'Question deleted');
    } catch (err) { next(err); }
  },

  async startAttempt(req, res, next) {
    try {
      const studentId = req.user.studentId;
      if (!studentId) return error(res, 'Student profile required', 400);
      const result = await quizService.startAttempt(req.params.quizId, studentId);
      success(res, result, 'Attempt started', 201);
    } catch (err) { next(err); }
  },

  async submitAttempt(req, res, next) {
    try {
      const result = await quizService.submitAttempt(req.params.attemptId, req.body.answers || []);
      success(res, result, 'Quiz submitted');
    } catch (err) { next(err); }
  },

  async getAttempts(req, res, next) {
    try {
      const result = await quizService.getAttempts(req.params.quizId);
      success(res, result);
    } catch (err) { next(err); }
  },

  async getMyAttempts(req, res, next) {
    try {
      const studentId = req.user.studentId;
      if (!studentId) return error(res, 'Student profile required', 400);
      const result = await quizService.getMyAttempts(req.params.quizId, studentId);
      success(res, result);
    } catch (err) { next(err); }
  },

  async gradeEssay(req, res, next) {
    try {
      const { points } = req.body;
      const result = await quizService.gradeEssay(req.params.attemptId, req.params.questionId, points);
      success(res, result, 'Essay graded');
    } catch (err) { next(err); }
  },
};

module.exports = quizController;
