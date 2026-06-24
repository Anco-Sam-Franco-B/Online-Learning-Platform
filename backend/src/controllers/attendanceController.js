const attendanceService = require('../services/attendanceService');
const { success } = require('../utils/response');

const attendanceController = {
  async mark(req, res, next) {
    try {
      const record = await attendanceService.mark({ ...req.body, markedBy: req.user.id });
      success(res, record, 'Attendance marked');
    } catch (err) { next(err); }
  },

  async markBatch(req, res, next) {
    try {
      const records = req.body.records.map(r => ({ ...r, markedBy: req.user.id }));
      const results = await attendanceService.markBatch(records);
      success(res, results, 'Attendance records saved');
    } catch (err) { next(err); }
  },

  async getByCourse(req, res, next) {
    try {
      const records = await attendanceService.getByCourse(req.params.courseId, req.query.date);
      success(res, records);
    } catch (err) { next(err); }
  },

  async getMyAttendance(req, res, next) {
    try {
      const records = await attendanceService.getByStudent(req.user.id);
      success(res, records);
    } catch (err) { next(err); }
  },

  async getReport(req, res, next) {
    try {
      const report = await attendanceService.getReport(req.params.studentId, req.params.courseId);
      success(res, report);
    } catch (err) { next(err); }
  },
};

module.exports = attendanceController;
