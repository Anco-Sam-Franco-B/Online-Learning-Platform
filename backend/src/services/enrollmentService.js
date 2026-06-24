const pool = require('../config/db');
const { AppError, NotFoundError } = require('../utils/errors');

const enrollmentService = {
  async enroll(studentId, courseId) {
    const existing = await pool.query(
      'SELECT id FROM enrollments WHERE student_id = $1 AND course_id = $2',
      [studentId, courseId]
    );
    if (existing.rows.length > 0) throw new AppError('Already enrolled in this course', 409);

    const course = await pool.query('SELECT id, price FROM courses WHERE id = $1 AND status = $2', [courseId, 'published']);
    if (course.rows.length === 0) throw new NotFoundError('Course not found or not published');

    const result = await pool.query(
      `INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2) RETURNING *`,
      [studentId, courseId]
    );

    return result.rows[0];
  },

  async getMyEnrollments(studentId) {
    const result = await pool.query(
      `SELECT e.*, c.title, c.slug, c.thumbnail, c.level,
              u.first_name || ' ' || u.last_name as teacher_name,
              (SELECT COUNT(*) FROM lessons l JOIN course_modules cm ON l.module_id = cm.id WHERE cm.course_id = c.id) as total_lessons
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       LEFT JOIN teachers t ON c.teacher_id = t.id
       LEFT JOIN users u ON t.user_id = u.id
       WHERE e.student_id = $1
       ORDER BY e.enrolled_at DESC`,
      [studentId]
    );
    return result.rows;
  },

  async getAll(filters = {}) {
    let where = ['1=1'];
    let params = [];
    let paramIndex = 1;

    if (filters.courseId) {
      where.push(`e.course_id = $${paramIndex}`);
      params.push(filters.courseId);
      paramIndex++;
    }
    if (filters.status) {
      where.push(`e.status = $${paramIndex}`);
      params.push(filters.status);
      paramIndex++;
    }

    const result = await pool.query(
      `SELECT e.*, c.title as course_title,
              u_student.first_name || ' ' || u_student.last_name as student_name,
              u_student.email as student_email
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       JOIN students s ON e.student_id = s.id
       JOIN users u_student ON s.user_id = u_student.id
       WHERE ${where.join(' AND ')}
       ORDER BY e.enrolled_at DESC`,
      params
    );
    return result.rows;
  },

  async updateProgress(enrollmentId, studentId, progress) {
    const result = await pool.query(
      `UPDATE enrollments SET progress_percentage = $1,
        status = CASE WHEN $1 >= 100 THEN 'completed' ELSE status END,
        completed_at = CASE WHEN $1 >= 100 THEN NOW() ELSE completed_at END
       WHERE id = $2 AND student_id = $3 RETURNING *`,
      [progress, enrollmentId, studentId]
    );
    if (result.rows.length === 0) throw new NotFoundError('Enrollment not found');
    return result.rows[0];
  },
};

module.exports = enrollmentService;
