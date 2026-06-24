import api from './api';

export const paymentService = {
  async createIntent(data) {
    const res = await api.post('/payments/create-intent', data);
    return res.data;
  },

  async confirm(paymentId) {
    const res = await api.post(`/payments/confirm/${paymentId}`);
    return res.data;
  },

  async history() {
    const res = await api.get('/payments/history');
    return res.data;
  },

  async listAll(params) {
    const res = await api.get('/payments', { params });
    return res.data;
  },
};
