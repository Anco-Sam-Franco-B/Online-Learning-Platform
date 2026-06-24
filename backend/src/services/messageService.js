const pool = require('../config/db');
const { NotFoundError } = require('../utils/errors');

const messageService = {
  async send(data) {
    const result = await pool.query(
      `INSERT INTO messages (sender_id, receiver_id, subject, body, parent_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [data.senderId, data.receiverId, data.subject, data.body, data.parentId || null]
    );
    return result.rows[0];
  },

  async getConversations(userId) {
    const result = await pool.query(
      `SELECT DISTINCT ON (other_user.id)
              m.id, m.subject, m.body, m.is_read, m.created_at,
              other_user.id as other_user_id,
              other_user.first_name || ' ' || other_user.last_name as other_user_name,
              other_user.avatar_url as other_user_avatar
       FROM messages m
       JOIN users other_user ON (
         CASE WHEN m.sender_id = $1 THEN m.receiver_id ELSE m.sender_id END = other_user.id
       )
       WHERE m.sender_id = $1 OR m.receiver_id = $1
       ORDER BY other_user.id, m.created_at DESC`,
      [userId]
    );
    return result.rows;
  },

  async getThread(userId, otherUserId) {
    const result = await pool.query(
      `SELECT m.*, 
              sender.first_name || ' ' || sender.last_name as sender_name,
              receiver.first_name || ' ' || receiver.last_name as receiver_name
       FROM messages m
       JOIN users sender ON m.sender_id = sender.id
       JOIN users receiver ON m.receiver_id = receiver.id
       WHERE (m.sender_id = $1 AND m.receiver_id = $2)
          OR (m.sender_id = $2 AND m.receiver_id = $1)
       ORDER BY m.created_at ASC`,
      [userId, otherUserId]
    );

    await pool.query(
      `UPDATE messages SET is_read = true, read_at = NOW()
       WHERE receiver_id = $1 AND sender_id = $2 AND is_read = false`,
      [userId, otherUserId]
    );

    return result.rows;
  },

  async getUnreadCount(userId) {
    const result = await pool.query(
      'SELECT COUNT(*) as count FROM messages WHERE receiver_id = $1 AND is_read = false',
      [userId]
    );
    return parseInt(result.rows[0].count);
  },
};

module.exports = messageService;
