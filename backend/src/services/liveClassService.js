const pool = require('../config/db');
const { NotFoundError } = require('../utils/errors');
const { v4: uuidv4 } = require('uuid');

const liveClassService = {
  async create(data) {
    const meetingUrl = `https://meet.jit.si/lms-${uuidv4()}`;

    const result = await pool.query(
      `INSERT INTO live_classes (course_id, teacher_id, title, description, meeting_url, start_time, end_time, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [data.courseId || data.course_id, data.teacherId, data.title, data.description, meetingUrl, data.startTime || data.start_time, data.endTime || data.end_time, data.status || 'scheduled']
    );
    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT lc.*, u.first_name || ' ' || u.last_name as teacher_name, c.title as course_title
       FROM live_classes lc
       JOIN teachers t ON lc.teacher_id = t.id
       JOIN users u ON t.user_id = u.id
       JOIN courses c ON lc.course_id = c.id
       WHERE lc.id = $1`,
      [id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Live class not found');
    return result.rows[0];
  },

  async findByCourse(courseId) {
    const result = await pool.query(
      `SELECT lc.*, u.first_name || ' ' || u.last_name as teacher_name
       FROM live_classes lc
       JOIN teachers t ON lc.teacher_id = t.id
       JOIN users u ON t.user_id = u.id
       WHERE lc.course_id = $1
       ORDER BY lc.start_time DESC`,
      [courseId]
    );
    return result.rows;
  },

  async findByTeacher(teacherId) {
    const result = await pool.query(
      `SELECT lc.*, c.title as course_title
       FROM live_classes lc
       JOIN courses c ON lc.course_id = c.id
       WHERE lc.teacher_id = $1
       ORDER BY lc.start_time DESC`,
      [teacherId]
    );
    return result.rows;
  },

  async getAll() {
    const result = await pool.query(
      `SELECT lc.*, u.first_name || ' ' || u.last_name as teacher_name, c.title as course_title
       FROM live_classes lc
       JOIN teachers t ON lc.teacher_id = t.id
       JOIN users u ON t.user_id = u.id
       JOIN courses c ON lc.course_id = c.id
       ORDER BY lc.start_time DESC`
    );
    return result.rows;
  },

  async update(id, data) {
    const fields = [];
    const params = [];
    let paramIndex = 1;

    ['title', 'description', 'startTime', 'endTime', 'status'].forEach(f => {
      if (data[f] !== undefined) {
        const dbField = f === 'startTime' ? 'start_time' : f === 'endTime' ? 'end_time' : f;
        fields.push(`${dbField} = $${paramIndex}`);
        params.push(data[f]);
        paramIndex++;
      }
    });
    if (data.start_time !== undefined) { fields.push(`start_time = $${paramIndex}`); params.push(data.start_time); paramIndex++; }
    if (data.end_time !== undefined) { fields.push(`end_time = $${paramIndex}`); params.push(data.end_time); paramIndex++; }

    if (fields.length === 0) throw new NotFoundError('No fields to update');
    fields.push('updated_at = NOW()');
    params.push(id);

    const result = await pool.query(
      `UPDATE live_classes SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    if (result.rows.length === 0) throw new NotFoundError('Live class not found');
    return result.rows[0];
  },

  async updateStatus(id, status) {
    const result = await pool.query(
      `UPDATE live_classes SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [status, id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Live class not found');
    return result.rows[0];
  },

  async delete(id) {
    const result = await pool.query('DELETE FROM live_classes WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Live class not found');
    return true;
  },

  async getUpcoming(days = 7) {
    const result = await pool.query(
      `SELECT lc.*, u.first_name || ' ' || u.last_name as teacher_name, c.title as course_title
       FROM live_classes lc
       JOIN teachers t ON lc.teacher_id = t.id
       JOIN users u ON t.user_id = u.id
       JOIN courses c ON lc.course_id = c.id
       WHERE lc.start_time >= NOW()
         AND lc.start_time <= NOW() + INTERVAL '1 day' * $1
         AND lc.status IN ('scheduled', 'live')
       ORDER BY lc.start_time ASC`,
      [days]
    );
    return result.rows;
  },
};

module.exports = liveClassService;
