import api from './api';

export const forumService = {
  async createTopic(data) {
    const res = await api.post('/forum/topics', data); return res.data;
  },
  async listTopics(courseId) {
    const res = await api.get(`/forum/topics/course/${courseId}`); return res.data;
  },
  async getTopic(id) {
    const res = await api.get(`/forum/topics/${id}`); return res.data;
  },
  async updateTopic(id, data) {
    const res = await api.put(`/forum/topics/${id}`, data); return res.data;
  },
  async removeTopic(id) {
    const res = await api.delete(`/forum/topics/${id}`); return res.data;
  },
  async createPost(data) {
    const res = await api.post('/forum/posts', data); return res.data;
  },
  async listPosts(topicId) {
    const res = await api.get(`/forum/posts/topic/${topicId}`); return res.data;
  },
  async updatePost(id, content) {
    const res = await api.put(`/forum/posts/${id}`, { content }); return res.data;
  },
  async removePost(id) {
    const res = await api.delete(`/forum/posts/${id}`); return res.data;
  },
};
