import api from './api';

export const dashboardService = {
  async admin() {
    const res = await api.get('/dashboard/admin');
    return res.data;
  },

  async teacher() {
    const res = await api.get('/dashboard/teacher');
    return res.data;
  },

  async student() {
    const res = await api.get('/dashboard/student');
    return res.data;
  },

  async parent() {
    const res = await api.get('/dashboard/parent');
    return res.data;
  },
};
