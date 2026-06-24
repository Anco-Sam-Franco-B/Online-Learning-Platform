const userService = require('../services/userService');
const { success, paginated } = require('../utils/response');

const userController = {
  async list(req, res, next) {
    try {
      const { role, search, page = 1, limit = 20 } = req.query;
      const result = await userService.findAll({ role, search, page: parseInt(page), limit: parseInt(limit) });
      paginated(res, result.users, result.total, result.page, result.limit);
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const user = await userService.findById(req.params.id);
      success(res, user);
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const user = await userService.update(req.params.id, req.body);
      success(res, user, 'User updated successfully');
    } catch (err) { next(err); }
  },

  async getTeachers(req, res, next) {
    try {
      const teachers = await userService.getTeachers();
      success(res, teachers);
    } catch (err) { next(err); }
  },

  async getStudents(req, res, next) {
    try {
      const students = await userService.getStudents();
      success(res, students);
    } catch (err) { next(err); }
  },
};

module.exports = userController;
