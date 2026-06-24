import api from './api';

export const timetableService = {
  async create(data) {
    const res = await api.post('/timetable', data); return res.data;
  },
  async list(params) {
    const res = await api.get('/timetable', { params }); return res.data;
  },
  async getById(id) {
    const res = await api.get(`/timetable/${id}`); return res.data;
  },
  async update(id, data) {
    const res = await api.put(`/timetable/${id}`, data); return res.data;
  },
  async remove(id) {
    const res = await api.delete(`/timetable/${id}`); return res.data;
  },
  async mySchedule() {
    const res = await api.get('/timetable/my'); return res.data;
  },
};
