import api from './api';

export const messageService = {
  async listConversations() {
    const res = await api.get('/messages');
    return res.data;
  },

  async send(data) {
    const res = await api.post('/messages', data);
    return res.data;
  },

  async unreadCount() {
    const res = await api.get('/messages/unread-count');
    return res.data;
  },

  async getThread(userId) {
    const res = await api.get(`/messages/thread/${userId}`);
    return res.data;
  },
};
