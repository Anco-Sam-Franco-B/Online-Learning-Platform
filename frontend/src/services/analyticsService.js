import api from './api';

export const analyticsService = {
  async getRevenue(days = 30) {
    const res = await api.get(`/analytics/revenue?days=${days}`);
    return res.data;
  },

  async getEnrollments(days = 30) {
    const res = await api.get(`/analytics/enrollments?days=${days}`);
    return res.data;
  },

  async getUsers() {
    const res = await api.get('/analytics/users');
    return res.data;
  },

  async getCompletion() {
    const res = await api.get('/analytics/completion');
    return res.data;
  },

  async getAttendance(courseId, days = 30) {
    const res = await api.get(`/analytics/attendance/${courseId}?days=${days}`);
    return res.data;
  },

  async getGrades(courseId) {
    const res = await api.get(`/analytics/grades/${courseId}`);
    return res.data;
  },
};
