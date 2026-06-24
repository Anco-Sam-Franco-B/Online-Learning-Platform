const pool = require('../config/db');
const { AppError, NotFoundError } = require('../utils/errors');

const userService = {
  async findAll({ role, search, page = 1, limit = 20 }) {
    const offset = (page - 1) * limit;
    let where = ['1=1'];
    let params = [];
    let paramIndex = 1;

    if (role) {
      where.push(`r.name = $${paramIndex}`);
      params.push(role);
      paramIndex++;
    }
    if (search) {
      where.push(`(u.first_name ILIKE $${paramIndex} OR u.last_name ILIKE $${paramIndex} OR u.email ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }

    const countResult = await pool.query(
      `SELECT COUNT(DISTINCT u.id) FROM users u
       LEFT JOIN user_roles ur ON u.id = ur.user_id
       LEFT JOIN roles r ON ur.role_id = r.id
       WHERE ${where.join(' AND ')}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    const result = await pool.query(
      `SELECT u.id, u.email, u.first_name, u.last_name, u.avatar_url, u.is_verified, u.is_locked, u.created_at,
              ARRAY_AGG(DISTINCT r.name) FILTER (WHERE r.name IS NOT NULL) as roles
       FROM users u
       LEFT JOIN user_roles ur ON u.id = ur.user_id
       LEFT JOIN roles r ON ur.role_id = r.id
       WHERE ${where.join(' AND ')}
       GROUP BY u.id
       ORDER BY u.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    return { users: result.rows, total, page, limit };
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT u.id, u.email, u.first_name, u.last_name, u.avatar_url, u.phone, u.is_verified, u.is_locked, u.created_at,
              ARRAY_AGG(DISTINCT r.name) FILTER (WHERE r.name IS NOT NULL) as roles
       FROM users u
       LEFT JOIN user_roles ur ON u.id = ur.user_id
       LEFT JOIN roles r ON ur.role_id = r.id
       WHERE u.id = $1
       GROUP BY u.id`,
      [id]
    );
    if (result.rows.length === 0) throw new NotFoundError('User not found');
    return result.rows[0];
  },

  async update(id, data) {
    const fields = [];
    const params = [];
    let paramIndex = 1;

    if (data.firstName !== undefined) { fields.push(`first_name = $${paramIndex}`); params.push(data.firstName); paramIndex++; }
    if (data.lastName !== undefined) { fields.push(`last_name = $${paramIndex}`); params.push(data.lastName); paramIndex++; }
    if (data.phone !== undefined) { fields.push(`phone = $${paramIndex}`); params.push(data.phone); paramIndex++; }
    if (data.avatarUrl !== undefined) { fields.push(`avatar_url = $${paramIndex}`); params.push(data.avatarUrl); paramIndex++; }

    if (fields.length === 0) throw new NotFoundError('No fields to update');
    fields.push('updated_at = NOW()');
    params.push(id);

    const result = await pool.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING id, email, first_name, last_name, avatar_url, phone`,
      params
    );
    if (result.rows.length === 0) throw new NotFoundError('User not found');
    return result.rows[0];
  },

  async getTeachers() {
    const result = await pool.query(
      `SELECT u.id, u.email, u.first_name, u.last_name, u.avatar_url, t.specialization, t.bio, t.qualification
       FROM teachers t JOIN users u ON t.user_id = u.id WHERE t.is_active = true`
    );
    return result.rows;
  },

  async getStudents() {
    const result = await pool.query(
      `SELECT u.id, u.email, u.first_name, u.last_name, u.avatar_url, s.enrollment_date, s.student_id
       FROM students s JOIN users u ON s.user_id = u.id WHERE s.is_active = true`
    );
    return result.rows;
  },

  async updateProfile(userId, data) {
    const fields = [];
    const params = [];
    let paramIndex = 1;

    if (data.firstName !== undefined) { fields.push(`first_name = $${paramIndex}`); params.push(data.firstName); paramIndex++; }
    if (data.lastName !== undefined) { fields.push(`last_name = $${paramIndex}`); params.push(data.lastName); paramIndex++; }
    if (data.phone !== undefined) { fields.push(`phone = $${paramIndex}`); params.push(data.phone); paramIndex++; }
    if (data.avatarUrl !== undefined) { fields.push(`avatar_url = $${paramIndex}`); params.push(data.avatarUrl); paramIndex++; }

    if (fields.length === 0) throw new NotFoundError('No fields to update');
    fields.push('updated_at = NOW()');
    params.push(userId);

    const result = await pool.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING id, email, first_name, last_name, avatar_url, phone`,
      params
    );
    if (result.rows.length === 0) throw new NotFoundError('User not found');
    return result.rows[0];
  },

  async updatePassword(userId, currentPassword, newPassword) {
    const bcrypt = require('bcryptjs');

    const user = await pool.query('SELECT password FROM users WHERE id = $1', [userId]);
    if (user.rows.length === 0) throw new NotFoundError('User not found');

    const isValid = await bcrypt.compare(currentPassword, user.rows[0].password);
    if (!isValid) throw new AppError('Current password is incorrect', 400);

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await pool.query('UPDATE users SET password = $1, updated_at = NOW() WHERE id = $2', [hashedPassword, userId]);

    return true;
  },

  async getNotificationChannels(userId) {
    const result = await pool.query(
      'SELECT * FROM notification_channels WHERE user_id = $1',
      [userId]
    );
    if (result.rows.length === 0) {
      return { email: true, push: false, sms: false, in_app: true };
    }
    return result.rows[0];
  },

  async updateNotificationChannels(userId, channels) {
    const result = await pool.query(
      `INSERT INTO notification_channels (user_id, email, push, sms, in_app)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id)
       DO UPDATE SET email = $2, push = $3, sms = $4, in_app = $5, updated_at = NOW()
       RETURNING *`,
      [userId, channels.email !== false, channels.push || false, channels.sms || false, channels.in_app !== false]
    );
    return result.rows[0];
  },
};

module.exports = userService;
