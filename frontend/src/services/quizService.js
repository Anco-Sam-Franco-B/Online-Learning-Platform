import api from './api';

export const quizService = {
  async create(data) {
    const res = await api.post('/quizzes', data); return res.data;
  },
  async listByCourse(courseId) {
    const res = await api.get(`/quizzes/course/${courseId}`); return res.data;
  },
  async getById(id) {
    const res = await api.get(`/quizzes/${id}`); return res.data;
  },
  async update(id, data) {
    const res = await api.put(`/quizzes/${id}`, data); return res.data;
  },
  async remove(id) {
    const res = await api.delete(`/quizzes/${id}`); return res.data;
  },
  async addQuestion(quizId, data) {
    const res = await api.post(`/quizzes/${quizId}/questions`, data); return res.data;
  },
  async getQuestions(quizId) {
    const res = await api.get(`/quizzes/${quizId}/questions`); return res.data;
  },
  async updateQuestion(questionId, data) {
    const res = await api.put(`/quizzes/questions/${questionId}`, data); return res.data;
  },
  async removeQuestion(questionId) {
    const res = await api.delete(`/quizzes/questions/${questionId}`); return res.data;
  },
  async startAttempt(quizId) {
    const res = await api.post(`/quizzes/${quizId}/attempts`); return res.data;
  },
  async submitAttempt(quizId, attemptId, answers) {
    const res = await api.post(`/quizzes/${quizId}/attempts/${attemptId}/submit`, { answers }); return res.data;
  },
  async getAttempts(quizId) {
    const res = await api.get(`/quizzes/${quizId}/attempts`); return res.data;
  },
  async getMyAttempts(quizId) {
    const res = await api.get(`/quizzes/${quizId}/my-attempts`); return res.data;
  },
  async gradeEssay(quizId, attemptId, questionId, points) {
    const res = await api.post(`/quizzes/${quizId}/attempts/${attemptId}/grade/${questionId}`, { points }); return res.data;
  },
};
