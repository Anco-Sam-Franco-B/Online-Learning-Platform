const pool = require('../config/db');
const { NotFoundError } = require('../utils/errors');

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
};

module.exports = userService;
