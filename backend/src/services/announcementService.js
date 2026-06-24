const pool = require('../config/db');

const announcementService = {
  async create(data) {
    const result = await pool.query(
      `INSERT INTO announcements (user_id, title, content, target_role)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [data.userId, data.title, data.content, data.targetRole || null]
    );
    return result.rows[0];
  },

  async findAll(targetRole = null) {
    let query = `SELECT a.*, u.first_name || ' ' || u.last_name as author_name
                 FROM announcements a JOIN users u ON a.user_id = u.id`;
    const params = [];

    if (targetRole) {
      query += ` WHERE a.target_role IS NULL OR a.target_role = $1`;
      params.push(targetRole);
    }

    query += ' ORDER BY a.created_at DESC';
    const result = await pool.query(query, params);
    return result.rows;
  },

  async delete(id) {
    const result = await pool.query('DELETE FROM announcements WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Announcement not found');
  },
};

module.exports = announcementService;
