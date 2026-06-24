const pool = require('../config/db');
const { NotFoundError } = require('../utils/errors');

const notificationService = {
  async create(userId, title, message, type = 'info', link = null) {
    const result = await pool.query(
      `INSERT INTO notifications (user_id, title, message, type, link)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [userId, title, message, type, link]
    );
    return result.rows[0];
  },

  async createBulk(userIds, title, message, type = 'info', link = null) {
    const results = [];
    for (const userId of userIds) {
      const r = await this.create(userId, title, message, type, link);
      results.push(r);
    }
    return results;
  },

  async getByUser(userId) {
    const result = await pool.query(
      `SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`,
      [userId]
    );
    return result.rows;
  },

  async getUnreadCount(userId) {
    const result = await pool.query(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = $1 AND is_read = false',
      [userId]
    );
    return parseInt(result.rows[0].count);
  },

  async markRead(notificationId, userId) {
    const result = await pool.query(
      `UPDATE notifications SET is_read = true, read_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING *`,
      [notificationId, userId]
    );
    if (result.rows.length === 0) throw new NotFoundError('Notification not found');
    return result.rows[0];
  },

  async markAllRead(userId) {
    await pool.query(
      'UPDATE notifications SET is_read = true, read_at = NOW() WHERE user_id = $1 AND is_read = false',
      [userId]
    );
  },
};

module.exports = notificationService;
