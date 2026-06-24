const pool = require('../config/db');
const { NotFoundError, AppError } = require('../utils/errors');
const { v4: uuidv4 } = require('uuid');

const certificateService = {
  async generate(studentId, courseId) {
    const enrollment = await pool.query(
      'SELECT * FROM enrollments WHERE student_id = $1 AND course_id = $2 AND status = $3',
      [studentId, courseId, 'completed']
    );
    if (enrollment.rows.length === 0) {
      throw new AppError('Course not completed yet', 400);
    }

    const existing = await pool.query(
      'SELECT * FROM certificates WHERE student_id = $1 AND course_id = $2',
      [studentId, courseId]
    );
    if (existing.rows.length > 0) return existing.rows[0];

    const verificationCode = uuidv4().replace(/-/g, '').substring(0, 16).toUpperCase();
    const certificateUrl = `/certificates/${studentId}_${courseId}.pdf`;

    const result = await pool.query(
      `INSERT INTO certificates (student_id, course_id, certificate_url, verification_code)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [studentId, courseId, certificateUrl, verificationCode]
    );
    return result.rows[0];
  },

  async getByStudent(studentId) {
    const result = await pool.query(
      `SELECT cert.*, c.title as course_title, c.level, c.duration_hours,
              u.first_name || ' ' || u.last_name as teacher_name
       FROM certificates cert
       JOIN courses c ON cert.course_id = c.id
       LEFT JOIN teachers t ON c.teacher_id = t.id
       LEFT JOIN users u ON t.user_id = u.id
       WHERE cert.student_id = $1
       ORDER BY cert.issued_at DESC`,
      [studentId]
    );
    return result.rows;
  },

  async verify(code) {
    const result = await pool.query(
      `SELECT cert.*, c.title as course_title,
              u.first_name || ' ' || u.last_name as student_name
       FROM certificates cert
       JOIN courses c ON cert.course_id = c.id
       JOIN students s ON cert.student_id = s.id
       JOIN users u ON s.user_id = u.id
       WHERE cert.verification_code = $1`,
      [code]
    );
    if (result.rows.length === 0) throw new NotFoundError('Invalid certificate code');
    return result.rows[0];
  },

  async getAll() {
    const result = await pool.query(
      `SELECT cert.*, c.title as course_title,
              u.first_name || ' ' || u.last_name as student_name
       FROM certificates cert
       JOIN courses c ON cert.course_id = c.id
       JOIN students s ON cert.student_id = s.id
       JOIN users u ON s.user_id = u.id
       ORDER BY cert.issued_at DESC`
    );
    return result.rows;
  },
};

module.exports = certificateService;
