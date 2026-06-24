const examService = require('../services/examService');
const { success } = require('../utils/response');

const examController = {
  async create(req, res, next) {
    try {
      const exam = await examService.create({ ...req.body, teacherId: req.user.id });
      success(res, exam, 'Exam created', 201);
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const exam = await examService.findById(req.params.id);
      success(res, exam);
    } catch (err) { next(err); }
  },

  async listByCourse(req, res, next) {
    try {
      const exams = await examService.findByCourse(req.params.courseId);
      success(res, exams);
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const exam = await examService.update(req.params.id, req.body);
      success(res, exam, 'Exam updated');
    } catch (err) { next(err); }
  },

  async delete(req, res, next) {
    try {
      await examService.delete(req.params.id);
      success(res, null, 'Exam deleted');
    } catch (err) { next(err); }
  },

  async getQuestions(req, res, next) {
    try {
      const questions = await examService.getQuestions(req.params.id);
      success(res, questions);
    } catch (err) { next(err); }
  },

  async addQuestion(req, res, next) {
    try {
      const question = await examService.addQuestion(req.params.id, req.body);
      success(res, question, 'Question added', 201);
    } catch (err) { next(err); }
  },

  async updateQuestion(req, res, next) {
    try {
      const question = await examService.updateQuestion(req.params.questionId, req.body);
      success(res, question, 'Question updated');
    } catch (err) { next(err); }
  },

  async deleteQuestion(req, res, next) {
    try {
      await examService.deleteQuestion(req.params.questionId);
      success(res, null, 'Question deleted');
    } catch (err) { next(err); }
  },

  async startAttempt(req, res, next) {
    try {
      const attempt = await examService.startAttempt(req.params.id, req.user.id);
      success(res, attempt, 'Exam started');
    } catch (err) { next(err); }
  },

  async submitAttempt(req, res, next) {
    try {
      const result = await examService.submitAttempt(req.params.attemptId, req.user.id, req.body.answers);
      success(res, result, 'Exam submitted');
    } catch (err) { next(err); }
  },

  async gradeEssay(req, res, next) {
    try {
      const result = await examService.gradeEssay(req.params.attemptId, req.params.answerId, req.body.points, req.body.feedback);
      success(res, result, 'Answer graded');
    } catch (err) { next(err); }
  },

  async getMyAttempts(req, res, next) {
    try {
      const attempts = await examService.getAttemptsByStudent(req.params.id, req.user.id);
      success(res, attempts);
    } catch (err) { next(err); }
  },

  async getAttemptDetails(req, res, next) {
    try {
      const details = await examService.getAttemptDetails(req.params.attemptId);
      success(res, details);
    } catch (err) { next(err); }
  },
};

module.exports = examController;
