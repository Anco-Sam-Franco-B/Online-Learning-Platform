import api from './api';

export const courseService = {
  async list(params) {
    const res = await api.get('/courses', { params });
    return res.data;
  },

  async getBySlug(slug) {
    const res = await api.get(`/courses/${slug}`);
    return res.data;
  },

  async getById(id) {
    const res = await api.get(`/courses/id/${id}`);
    return res.data;
  },

  async create(data) {
    const res = await api.post('/courses', data);
    return res.data;
  },

  async update(id, data) {
    const res = await api.put(`/courses/${id}`, data);
    return res.data;
  },

  async remove(id) {
    const res = await api.delete(`/courses/${id}`);
    return res.data;
  },

  async getModules(courseId) {
    const res = await api.get(`/courses/${courseId}/modules`);
    return res.data;
  },

  async addModule(courseId, data) {
    const res = await api.post(`/courses/${courseId}/modules`, data);
    return res.data;
  },
};

export const moduleService = {
  async update(moduleId, data) {
    const res = await api.put(`/modules/${moduleId}`, data);
    return res.data;
  },

  async remove(moduleId) {
    const res = await api.delete(`/modules/${moduleId}`);
    return res.data;
  },
};

export const lessonService = {
  async list(moduleId) {
    const res = await api.get(`/lessons/module/${moduleId}`);
    return res.data;
  },

  async getById(id) {
    const res = await api.get(`/lessons/${id}`);
    return res.data;
  },

  async create(moduleId, data) {
    const res = await api.post(`/lessons/module/${moduleId}`, data);
    return res.data;
  },

  async update(id, data) {
    const res = await api.put(`/lessons/${id}`, data);
    return res.data;
  },

  async remove(id) {
    const res = await api.delete(`/lessons/${id}`);
    return res.data;
  },

  async getResources(lessonId) {
    const res = await api.get(`/lessons/${lessonId}/resources`);
    return res.data;
  },

  async addResource(lessonId, data) {
    const res = await api.post(`/lessons/${lessonId}/resources`, data);
    return res.data;
  },
};

export const categoryService = {
  async list() {
    const res = await api.get('/categories');
    return res.data;
  },

  async getById(id) {
    const res = await api.get(`/categories/${id}`);
    return res.data;
  },

  async create(data) {
    const res = await api.post('/categories', data);
    return res.data;
  },

  async update(id, data) {
    const res = await api.put(`/categories/${id}`, data);
    return res.data;
  },

  async remove(id) {
    const res = await api.delete(`/categories/${id}`);
    return res.data;
  },
};

export const enrollmentService = {
  async enroll(data) {
    const res = await api.post('/enrollments', data);
    return res.data;
  },

  async myEnrollments() {
    const res = await api.get('/enrollments/my');
    return res.data;
  },

  async list(params) {
    const res = await api.get('/enrollments', { params });
    return res.data;
  },

  async updateProgress(id, data) {
    const res = await api.put(`/enrollments/${id}/progress`, data);
    return res.data;
  },
};
