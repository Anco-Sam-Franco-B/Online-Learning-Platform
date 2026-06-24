const pool = require('../config/db');

const analyticsService = {
  async getEnrollmentChart(days = 30) {
    const result = await pool.query(
      `SELECT DATE(created_at) as date, COUNT(*) as count
       FROM enrollments
       WHERE created_at >= NOW() - INTERVAL '1 day' * $1
       GROUP BY DATE(created_at)
       ORDER BY date ASC`,
      [days]
    );
    return result.rows;
  },

  async getRevenueChart(days = 30) {
    const result = await pool.query(
      `SELECT DATE(paid_at) as date, SUM(amount) as revenue
       FROM payments
       WHERE status = 'completed'
         AND paid_at >= NOW() - INTERVAL '1 day' * $1
       GROUP BY DATE(paid_at)
       ORDER BY date ASC`,
      [days]
    );
    return result.rows;
  },

  async getAttendanceChart(courseId, days = 30) {
    const total = await pool.query(
      `SELECT COUNT(*) as total FROM enrollments WHERE course_id = $1`,
      [courseId]
    );

    const result = await pool.query(
      `SELECT DATE(a.date) as date,
              COUNT(DISTINCT a.student_id) as present_count,
              $2 as total_students,
              ROUND(COUNT(DISTINCT a.student_id)::decimal / NULLIF($2, 0) * 100, 2) as rate
       FROM attendance a
       WHERE a.course_id = $1
         AND a.date >= NOW() - INTERVAL '1 day' * $3
         AND a.status = 'present'
       GROUP BY DATE(a.date)
       ORDER BY date ASC`,
      [courseId, parseInt(total.rows[0].total), days]
    );
    return result.rows;
  },

  async getGradeDistribution(courseId) {
    const result = await pool.query(
      `SELECT
         CASE
           WHEN score >= 90 THEN '90-100'
           WHEN score >= 80 THEN '80-89'
           WHEN score >= 70 THEN '70-79'
           WHEN score >= 60 THEN '60-69'
           WHEN score >= 50 THEN '50-59'
           ELSE '0-49'
         END as grade_range,
         COUNT(*) as count
       FROM exam_attempts ea
       JOIN exam_questions eq ON ea.exam_id = eq.exam_id
       WHERE eq.exam_id IN (SELECT id FROM exams WHERE course_id = $1)
         AND ea.score IS NOT NULL
       GROUP BY grade_range
       ORDER BY grade_range`,
      [courseId]
    );
    return result.rows;
  },

  async getCourseCompletionStats() {
    const result = await pool.query(
      `SELECT c.id, c.title,
              COUNT(DISTINCT e.student_id) as enrolled,
              COUNT(DISTINCT CASE WHEN e.progress = 100 THEN e.student_id END) as completed,
              ROUND(COUNT(DISTINCT CASE WHEN e.progress = 100 THEN e.student_id END)::decimal / NULLIF(COUNT(DISTINCT e.student_id), 0) * 100, 2) as completion_rate
       FROM courses c
       LEFT JOIN enrollments e ON c.id = e.course_id
       GROUP BY c.id, c.title
       ORDER BY completion_rate DESC`
    );
    return result.rows;
  },

  async getRoleCounts() {
    const result = await pool.query(
      `SELECT r.name as role, COUNT(ur.user_id) as count
       FROM roles r
       LEFT JOIN user_roles ur ON r.id = ur.role_id
       GROUP BY r.name
       ORDER BY count DESC`
    );
    return result.rows;
  },
};

module.exports = analyticsService;
