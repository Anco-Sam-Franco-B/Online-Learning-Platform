const pool = require('../config/db');
const { NotFoundError } = require('../utils/errors');

const lessonService = {
  async findByModule(moduleId) {
    const result = await pool.query(
      `SELECT l.*,
              (SELECT COUNT(*) FROM lesson_resources WHERE lesson_id = l.id) as resource_count
       FROM lessons l
       WHERE l.module_id = $1
       ORDER BY l.sort_order`,
      [moduleId]
    );
    return result.rows;
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT l.*, cm.course_id, cm.title as module_title
       FROM lessons l
       JOIN course_modules cm ON l.module_id = cm.id
       WHERE l.id = $1`,
      [id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Lesson not found');
    return result.rows[0];
  },

  async create(data) {
    const maxOrder = await pool.query(
      'SELECT COALESCE(MAX(sort_order), 0) + 1 as next FROM lessons WHERE module_id = $1',
      [data.moduleId]
    );
    const result = await pool.query(
      `INSERT INTO lessons (module_id, title, content_type, content_url, content_text, duration_minutes, is_free, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [data.moduleId, data.title, data.contentType, data.contentUrl, data.contentText, data.durationMinutes, data.isFree || false, maxOrder.rows[0].next]
    );
    return result.rows[0];
  },

  async update(id, data) {
    const fields = [];
    const params = [];
    let paramIndex = 1;

    if (data.title !== undefined) { fields.push(`title = $${paramIndex}`); params.push(data.title); paramIndex++; }
    if (data.contentType !== undefined) { fields.push(`content_type = $${paramIndex}`); params.push(data.contentType); paramIndex++; }
    if (data.contentUrl !== undefined) { fields.push(`content_url = $${paramIndex}`); params.push(data.contentUrl); paramIndex++; }
    if (data.contentText !== undefined) { fields.push(`content_text = $${paramIndex}`); params.push(data.contentText); paramIndex++; }
    if (data.durationMinutes !== undefined) { fields.push(`duration_minutes = $${paramIndex}`); params.push(data.durationMinutes); paramIndex++; }
    if (data.isFree !== undefined) { fields.push(`is_free = $${paramIndex}`); params.push(data.isFree); paramIndex++; }

    if (fields.length === 0) throw new NotFoundError('No fields to update');
    fields.push('updated_at = NOW()');
    params.push(id);

    const result = await pool.query(
      `UPDATE lessons SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    if (result.rows.length === 0) throw new NotFoundError('Lesson not found');
    return result.rows[0];
  },

  async delete(id) {
    const result = await pool.query('DELETE FROM lessons WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Lesson not found');
    return true;
  },

  async getResources(lessonId) {
    const result = await pool.query(
      'SELECT * FROM lesson_resources WHERE lesson_id = $1 ORDER BY sort_order',
      [lessonId]
    );
    return result.rows;
  },

  async addResource(data) {
    const result = await pool.query(
      `INSERT INTO lesson_resources (lesson_id, title, file_type, file_url, file_size)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [data.lessonId, data.title, data.fileType, data.fileUrl, data.fileSize]
    );
    return result.rows[0];
  },
};

module.exports = lessonService;
