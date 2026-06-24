import api from './api';

export const examService = {
  async create(data) {
    const res = await api.post('/exams', data);
    return res.data;
  },

  async listByCourse(courseId) {
    const res = await api.get(`/exams/course/${courseId}`);
    return res.data;
  },

  async getById(id) {
    const res = await api.get(`/exams/${id}`);
    return res.data;
  },

  async update(id, data) {
    const res = await api.put(`/exams/${id}`, data);
    return res.data;
  },

  async remove(id) {
    const res = await api.delete(`/exams/${id}`);
    return res.data;
  },

  async addQuestion(examId, data) {
    const res = await api.post(`/exams/${examId}/questions`, data);
    return res.data;
  },

  async updateQuestion(examId, questionId, data) {
    const res = await api.put(`/exams/${examId}/questions/${questionId}`, data);
    return res.data;
  },

  async removeQuestion(examId, questionId) {
    const res = await api.delete(`/exams/${examId}/questions/${questionId}`);
    return res.data;
  },

  async startAttempt(examId) {
    const res = await api.post(`/exams/${examId}/attempts`);
    return res.data;
  },

  async submitAttempt(examId, attemptId, data) {
    const res = await api.post(`/exams/${examId}/attempts/${attemptId}/submit`, data);
    return res.data;
  },

  async getAttempts(examId) {
    const res = await api.get(`/exams/${examId}/attempts`);
    return res.data;
  },

  async gradeEssay(examId, attemptId, questionId, data) {
    const res = await api.post(`/exams/${examId}/attempts/${attemptId}/grade/${questionId}`, data);
    return res.data;
  },
};
