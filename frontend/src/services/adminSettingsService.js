import api from './api';

export const settingsService = {
  async getAll() {
    const res = await api.get('/settings'); return res.data;
  },
  async getByGroup(group) {
    const res = await api.get(`/settings/group/${group}`); return res.data;
  },
  async update(key, value) {
    const res = await api.put(`/settings/${key}`, { value }); return res.data;
  },
};
