const analyticsService = require('../services/analyticsService');
const { success } = require('../utils/response');

const analyticsController = {
  async getEnrollmentChart(req, res, next) {
    try {
      const days = parseInt(req.query.days) || 30;
      const data = await analyticsService.getEnrollmentChart(days);
      success(res, data);
    } catch (err) { next(err); }
  },

  async getRevenueChart(req, res, next) {
    try {
      const days = parseInt(req.query.days) || 30;
      const data = await analyticsService.getRevenueChart(days);
      success(res, data);
    } catch (err) { next(err); }
  },

  async getAttendanceChart(req, res, next) {
    try {
      const days = parseInt(req.query.days) || 30;
      const data = await analyticsService.getAttendanceChart(req.params.courseId, days);
      success(res, data);
    } catch (err) { next(err); }
  },

  async getGradeDistribution(req, res, next) {
    try {
      const data = await analyticsService.getGradeDistribution(req.params.courseId);
      success(res, data);
    } catch (err) { next(err); }
  },

  async getCourseCompletionStats(req, res, next) {
    try {
      const data = await analyticsService.getCourseCompletionStats();
      success(res, data);
    } catch (err) { next(err); }
  },

  async getRoleCounts(req, res, next) {
    try {
      const data = await analyticsService.getRoleCounts();
      success(res, data);
    } catch (err) { next(err); }
  },
};

module.exports = analyticsController;
