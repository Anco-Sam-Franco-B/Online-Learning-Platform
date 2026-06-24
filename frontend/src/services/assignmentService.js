import api from './api';

export const assignmentService = {
  async create(data) {
    const res = await api.post('/assignments', data);
    return res.data;
  },

  async listByCourse(courseId) {
    const res = await api.get(`/assignments/course/${courseId}`);
    return res.data;
  },

  async getById(id) {
    const res = await api.get(`/assignments/${id}`);
    return res.data;
  },

  async update(id, data) {
    const res = await api.put(`/assignments/${id}`, data);
    return res.data;
  },

  async remove(id) {
    const res = await api.delete(`/assignments/${id}`);
    return res.data;
  },

  async submit(id, data) {
    const res = await api.post(`/assignments/${id}/submit`, data);
    return res.data;
  },

  async getSubmissions(id) {
    const res = await api.get(`/assignments/${id}/submissions`);
    return res.data;
  },

  async grade(assignmentId, submissionId, data) {
    const res = await api.post(`/assignments/${assignmentId}/grade/${submissionId}`, data);
    return res.data;
  },
};
