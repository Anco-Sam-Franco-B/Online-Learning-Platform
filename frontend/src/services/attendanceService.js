import api from './api';

export const attendanceService = {
  async mark(data) {
    const res = await api.post('/attendance', data);
    return res.data;
  },

  async markBatch(data) {
    const res = await api.post('/attendance/batch', data);
    return res.data;
  },

  async listByCourse(courseId) {
    const res = await api.get(`/attendance/course/${courseId}`);
    return res.data;
  },

  async listMy(params) {
    const res = await api.get('/attendance/my', { params });
    return res.data;
  },

  async report(studentId, courseId) {
    const res = await api.get(`/attendance/report/${studentId}/${courseId}`);
    return res.data;
  },
};
