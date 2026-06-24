import api from './api';

export const userService = {
  async list(params) {
    const res = await api.get('/users', { params });
    return res.data;
  },

  async getById(id) {
    const res = await api.get(`/users/${id}`);
    return res.data;
  },

  async update(id, data) {
    const res = await api.put(`/users/${id}`, data);
    return res.data;
  },

  async listTeachers() {
    const res = await api.get('/users/teachers');
    return res.data;
  },

  async listStudents() {
    const res = await api.get('/users/students');
    return res.data;
  },
};
