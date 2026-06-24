import api from './api';

export const settingsService = {
  async forgotPassword(email) {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  },

  async resetPassword(token, password) {
    const res = await api.post('/auth/reset-password', { token, password });
    return res.data;
  },
};
