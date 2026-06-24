import api from './api';

export const certificateService = {
  async verify(code) {
    const res = await api.get(`/certificates/verify/${code}`);
    return res.data;
  },

  async generate(data) {
    const res = await api.post('/certificates/generate', data);
    return res.data;
  },

  async myCertificates() {
    const res = await api.get('/certificates/my');
    return res.data;
  },

  async listAll(params) {
    const res = await api.get('/certificates', { params });
    return res.data;
  },
};
