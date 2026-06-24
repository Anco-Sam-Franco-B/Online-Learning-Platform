const pool = require('../config/db');
const { NotFoundError } = require('../utils/errors');

const timetableService = {
  async create(data) {
    const { class_name, day_of_week, start_time, end_time, subject, teacher_id, room } = data;
    const result = await pool.query(
      `INSERT INTO timetable (class_name, day_of_week, start_time, end_time, subject, teacher_id, room)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [class_name || null, day_of_week, start_time, end_time, subject, teacher_id || null, room || null]
    );
    return result.rows[0];
  },

  async list(params) {
    const { day_of_week, teacher_id } = params || {};
    let query = 'SELECT t.*, u.first_name as teacher_first_name, u.last_name as teacher_last_name FROM timetable t LEFT JOIN teachers tc ON t.teacher_id = tc.id LEFT JOIN users u ON tc.user_id = u.id WHERE 1=1';
    const values = [];
    let idx = 1;
    if (day_of_week !== undefined) { query += ` AND t.day_of_week = $${idx++}`; values.push(day_of_week); }
    if (teacher_id) { query += ` AND t.teacher_id = $${idx++}`; values.push(teacher_id); }
    query += ' ORDER BY t.day_of_week, t.start_time';
    const result = await pool.query(query, values);
    return result.rows;
  },

  async getById(id) {
    const result = await pool.query(
      'SELECT t.*, u.first_name as teacher_first_name, u.last_name as teacher_last_name FROM timetable t LEFT JOIN teachers tc ON t.teacher_id = tc.id LEFT JOIN users u ON tc.user_id = u.id WHERE t.id = $1',
      [id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Timetable entry not found');
    return result.rows[0];
  },

  async update(id, data) {
    const { class_name, day_of_week, start_time, end_time, subject, teacher_id, room } = data;
    const result = await pool.query(
      `UPDATE timetable SET class_name = COALESCE($1, class_name), day_of_week = COALESCE($2, day_of_week),
       start_time = COALESCE($3, start_time), end_time = COALESCE($4, end_time),
       subject = COALESCE($5, subject), teacher_id = COALESCE($6, teacher_id),
       room = COALESCE($7, room), updated_at = NOW() WHERE id = $8 RETURNING *`,
      [class_name, day_of_week, start_time, end_time, subject, teacher_id, room, id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Timetable entry not found');
    return result.rows[0];
  },

  async remove(id) {
    const result = await pool.query('DELETE FROM timetable WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Timetable entry not found');
    return true;
  },

  async getMySchedule(teacherId) {
    const result = await pool.query(
      'SELECT * FROM timetable WHERE teacher_id = $1 ORDER BY day_of_week, start_time',
      [teacherId]
    );
    return result.rows;
  },
};

module.exports = timetableService;
