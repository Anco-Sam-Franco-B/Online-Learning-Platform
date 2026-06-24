const timetableService = require('../services/timetableService');
const pool = require('../config/db');
const { success } = require('../utils/response');

const timetableController = {
  async create(req, res, next) {
    try { const r = await timetableService.create(req.body); success(res, r, 'Entry created', 201); }
    catch (err) { next(err); }
  },

  async list(req, res, next) {
    try { const r = await timetableService.list(req.query); success(res, r); }
    catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try { const r = await timetableService.getById(req.params.id); success(res, r); }
    catch (err) { next(err); }
  },

  async update(req, res, next) {
    try { const r = await timetableService.update(req.params.id, req.body); success(res, r, 'Entry updated'); }
    catch (err) { next(err); }
  },

  async remove(req, res, next) {
    try { await timetableService.remove(req.params.id); success(res, null, 'Entry deleted'); }
    catch (err) { next(err); }
  },

  async mySchedule(req, res, next) {
    try {
      const teacher = await pool.query('SELECT id FROM teachers WHERE user_id = $1', [req.user.id]);
      if (teacher.rows.length === 0) return success(res, []);
      const r = await timetableService.getMySchedule(teacher.rows[0].id);
      success(res, r);
    } catch (err) { next(err); }
  },
};

module.exports = timetableController;
