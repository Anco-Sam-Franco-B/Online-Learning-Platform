const pool = require('../config/db');
const { NotFoundError } = require('../utils/errors');

const attendanceService = {
  async mark(data) {
    const existing = await pool.query(
      'SELECT id FROM attendance WHERE student_id = $1 AND course_id = $2 AND date = $3 AND lesson_id IS NOT DISTINCT FROM $4',
      [data.studentId, data.courseId, data.date, data.lessonId]
    );

    if (existing.rows.length > 0) {
      const result = await pool.query(
        `UPDATE attendance SET status = $1, marked_by = $2, marked_at = NOW() WHERE id = $3 RETURNING *`,
        [data.status, data.markedBy, existing.rows[0].id]
      );
      return result.rows[0];
    }

    const result = await pool.query(
      `INSERT INTO attendance (student_id, course_id, lesson_id, date, status, marked_by)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [data.studentId, data.courseId, data.lessonId, data.date, data.status, data.markedBy]
    );
    return result.rows[0];
  },

  async markBatch(records) {
    const results = [];
    for (const r of records) {
      results.push(await this.mark(r));
    }
    return results;
  },

  async getByCourse(courseId, date) {
    let query = `SELECT a.*, u.first_name || ' ' || u.last_name as student_name
                 FROM attendance a
                 JOIN students s ON a.student_id = s.id
                 JOIN users u ON s.user_id = u.id
                 WHERE a.course_id = $1`;
    const params = [courseId];

    if (date) {
      query += ' AND a.date = $2';
      params.push(date);
    }

    query += ' ORDER BY a.date DESC, u.last_name';
    const result = await pool.query(query, params);
    return result.rows;
  },

  async getByStudent(studentId) {
    const result = await pool.query(
      `SELECT a.*, c.title as course_title
       FROM attendance a
       JOIN courses c ON a.course_id = c.id
       WHERE a.student_id = $1
       ORDER BY a.date DESC`,
      [studentId]
    );
    return result.rows;
  },

  async getReport(studentId, courseId) {
    const result = await pool.query(
      `SELECT status, COUNT(*) as count
       FROM attendance
       WHERE student_id = $1 AND course_id = $2
       GROUP BY status`,
      [studentId, courseId]
    );

    const total = result.rows.reduce((sum, r) => sum + parseInt(r.count), 0);
    const present = parseInt(result.rows.find(r => r.status === 'present')?.count || 0);
    return {
      total,
      present,
      absent: parseInt(result.rows.find(r => r.status === 'absent')?.count || 0),
      late: parseInt(result.rows.find(r => r.status === 'late')?.count || 0),
      excused: parseInt(result.rows.find(r => r.status === 'excused')?.count || 0),
      percentage: total > 0 ? Math.round((present / total) * 100) : 0,
    };
  },
};

module.exports = attendanceService;
