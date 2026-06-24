const pool = require('../config/db');

const dashboardService = {
  async getAdminStats() {
    const students = await pool.query('SELECT COUNT(*) as count FROM students WHERE is_active = true');
    const teachers = await pool.query('SELECT COUNT(*) as count FROM teachers WHERE is_active = true');
    const courses = await pool.query("SELECT COUNT(*) as count FROM courses WHERE status = 'published'");
    const enrollments = await pool.query("SELECT COUNT(*) as count FROM enrollments WHERE status = 'active'");
    const revenue = await pool.query("SELECT COALESCE(SUM(amount), 0) as total FROM payments WHERE status = 'completed'");

    const recentEnrollments = await pool.query(
      `SELECT e.created_at, c.title as course_title,
              u.first_name || ' ' || u.last_name as student_name
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       JOIN students s ON e.student_id = s.id
       JOIN users u ON s.user_id = u.id
       ORDER BY e.created_at DESC LIMIT 10`
    );

    return {
      stats: {
        totalStudents: parseInt(students.rows[0].count),
        totalTeachers: parseInt(teachers.rows[0].count),
        totalCourses: parseInt(courses.rows[0].count),
        totalEnrollments: parseInt(enrollments.rows[0].count),
        totalRevenue: parseFloat(revenue.rows[0].total),
      },
      recentEnrollments: recentEnrollments.rows,
    };
  },

  async getTeacherStats(teacherId) {
    const courses = await pool.query(
      'SELECT COUNT(*) as count FROM courses WHERE teacher_id = $1',
      [teacherId]
    );
    const students = await pool.query(
      `SELECT COUNT(DISTINCT e.student_id) as count
       FROM enrollments e JOIN courses c ON e.course_id = c.id WHERE c.teacher_id = $1`,
      [teacherId]
    );
    const pendingGrading = await pool.query(
      `SELECT COUNT(*) as count FROM submissions s
       JOIN assignments a ON s.assignment_id = a.id WHERE a.teacher_id = $1 AND s.status = 'submitted'`,
      [teacherId]
    );

    return {
      totalCourses: parseInt(courses.rows[0].count),
      totalStudents: parseInt(students.rows[0].count),
      pendingGrading: parseInt(pendingGrading.rows[0].count),
    };
  },

  async getStudentStats(studentId) {
    const enrollments = await pool.query(
      "SELECT COUNT(*) as count FROM enrollments WHERE student_id = $1 AND status = 'active'",
      [studentId]
    );
    const completed = await pool.query(
      "SELECT COUNT(*) as count FROM enrollments WHERE student_id = $1 AND status = 'completed'",
      [studentId]
    );
    const certificates = await pool.query(
      'SELECT COUNT(*) as count FROM certificates WHERE student_id = $1',
      [studentId]
    );
    const avgGrade = await pool.query(
      `SELECT COALESCE(AVG(score), 0) as avg FROM exam_attempts WHERE student_id = $1 AND status = 'completed'`,
      [studentId]
    );

    return {
      activeCourses: parseInt(enrollments.rows[0].count),
      completedCourses: parseInt(completed.rows[0].count),
      certificates: parseInt(certificates.rows[0].count),
      averageGrade: parseFloat(avgGrade.rows[0].avg).toFixed(1),
    };
  },

  async getParentStats(parentId) {
    const children = await pool.query(
      `SELECT s.id, u.first_name, u.last_name
       FROM student_parents sp
       JOIN students s ON sp.student_id = s.id
       JOIN users u ON s.user_id = u.id
       WHERE sp.parent_id = $1`,
      [parentId]
    );
    return { children: children.rows };
  },
};

module.exports = dashboardService;
