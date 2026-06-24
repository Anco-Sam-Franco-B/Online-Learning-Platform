import api from './api';

export const announcementService = {
  async list(params) {
    const res = await api.get('/announcements', { params });
    return res.data;
  },

  async create(data) {
    const res = await api.post('/announcements', data);
    return res.data;
  },

  async remove(id) {
    const res = await api.delete(`/announcements/${id}`);
    return res.data;
  },
};
