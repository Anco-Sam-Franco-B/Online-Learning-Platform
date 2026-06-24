const pool = require('../config/db');
const dashboardService = require('../services/dashboardService');
const { success } = require('../utils/response');

const dashboardController = {
  async admin(req, res, next) {
    try {
      const data = await dashboardService.getAdminStats();
      success(res, data);
    } catch (err) { next(err); }
  },

  async teacher(req, res, next) {
    try {
      const teacher = await pool.query('SELECT id FROM teachers WHERE user_id = $1', [req.user.id]);
      const data = await dashboardService.getTeacherStats(teacher.rows[0]?.id);
      success(res, data);
    } catch (err) { next(err); }
  },

  async student(req, res, next) {
    try {
      const student = await pool.query('SELECT id FROM students WHERE user_id = $1', [req.user.id]);
      const data = await dashboardService.getStudentStats(student.rows[0]?.id);
      success(res, data);
    } catch (err) { next(err); }
  },

  async parent(req, res, next) {
    try {
      const parent = await pool.query('SELECT id FROM parents WHERE user_id = $1', [req.user.id]);
      const data = await dashboardService.getParentStats(parent.rows[0]?.id);
      success(res, data);
    } catch (err) { next(err); }
  },
};

module.exports = dashboardController;
