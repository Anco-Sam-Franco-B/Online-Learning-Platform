const questionBankService = require('../services/questionBankService');
const { success } = require('../utils/response');

const questionBankController = {
  async create(req, res, next) {
    try {
      const question = await questionBankService.create(req.body);
      success(res, question, 'Question created', 201);
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const question = await questionBankService.findById(req.params.id);
      success(res, question);
    } catch (err) { next(err); }
  },

  async listByCourse(req, res, next) {
    try {
      const questions = await questionBankService.findByCourse(req.params.courseId);
      success(res, questions);
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const question = await questionBankService.update(req.params.id, req.body);
      success(res, question, 'Question updated');
    } catch (err) { next(err); }
  },

  async delete(req, res, next) {
    try {
      await questionBankService.delete(req.params.id);
      success(res, null, 'Question deleted');
    } catch (err) { next(err); }
  },

  async importToQuiz(req, res, next) {
    try {
      const result = await questionBankService.importToQuiz(req.params.questionId, req.params.quizId);
      success(res, result, 'Question imported to quiz');
    } catch (err) { next(err); }
  },

  async importToExam(req, res, next) {
    try {
      const result = await questionBankService.importToExam(req.params.questionId, req.params.examId);
      success(res, result, 'Question imported to exam');
    } catch (err) { next(err); }
  },
};

module.exports = questionBankController;
