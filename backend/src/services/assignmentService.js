const pool = require('../config/db');
const { NotFoundError, AppError } = require('../utils/errors');

const assignmentService = {
  async create(data) {
    const result = await pool.query(
      `INSERT INTO assignments (lesson_id, course_id, teacher_id, title, description, due_date, total_points, instructions, attachment_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [data.lessonId, data.courseId, data.teacherId, data.title, data.description, data.dueDate, data.totalPoints || 100, data.instructions, data.attachmentUrl]
    );
    return result.rows[0];
  },

  async findByCourse(courseId) {
    const result = await pool.query(
      `SELECT a.*, u.first_name || ' ' || u.last_name as teacher_name,
              (SELECT COUNT(*) FROM submissions WHERE assignment_id = a.id) as submission_count
       FROM assignments a
       LEFT JOIN teachers t ON a.teacher_id = t.id
       LEFT JOIN users u ON t.user_id = u.id
       WHERE a.course_id = $1
       ORDER BY a.created_at DESC`,
      [courseId]
    );
    return result.rows;
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT a.*, u.first_name || ' ' || u.last_name as teacher_name,
              c.title as course_title
       FROM assignments a
       LEFT JOIN teachers t ON a.teacher_id = t.id
       LEFT JOIN users u ON t.user_id = u.id
       JOIN courses c ON a.course_id = c.id
       WHERE a.id = $1`,
      [id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Assignment not found');
    return result.rows[0];
  },

  async update(id, data) {
    const fields = [];
    const params = [];
    let paramIndex = 1;

    ['title','description','dueDate','totalPoints','instructions','attachmentUrl'].forEach(f => {
      if (data[f] !== undefined) {
        const dbField = f.replace(/([A-Z])/g, '_$1').toLowerCase();
        fields.push(`${dbField} = $${paramIndex}`);
        params.push(data[f]);
        paramIndex++;
      }
    });

    if (fields.length === 0) throw new NotFoundError('No fields to update');
    fields.push('updated_at = NOW()');
    params.push(id);

    const result = await pool.query(
      `UPDATE assignments SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    if (result.rows.length === 0) throw new NotFoundError('Assignment not found');
    return result.rows[0];
  },

  async delete(id) {
    const result = await pool.query('DELETE FROM assignments WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Assignment not found');
    return true;
  },

  // Submissions
  async submit(assignmentId, studentId, data) {
    const existing = await pool.query(
      'SELECT id, status FROM submissions WHERE assignment_id = $1 AND student_id = $2',
      [assignmentId, studentId]
    );

    if (existing.rows.length > 0 && existing.rows[0].status === 'submitted') {
      throw new AppError('Already submitted. Wait for grading or resubmit.', 400);
    }

    let result;
    if (existing.rows.length > 0) {
      result = await pool.query(
        `UPDATE submissions SET submission_text = $1, attachment_url = $2, submitted_at = NOW(), status = 'resubmitted'
         WHERE id = $3 RETURNING *`,
        [data.submissionText, data.attachmentUrl, existing.rows[0].id]
      );
    } else {
      result = await pool.query(
        `INSERT INTO submissions (assignment_id, student_id, submission_text, attachment_url)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [assignmentId, studentId, data.submissionText, data.attachmentUrl]
      );
    }
    return result.rows[0];
  },

  async grade(submissionId, graderId, data) {
    const result = await pool.query(
      `UPDATE submissions SET grade = $1, feedback = $2, graded_at = NOW(), graded_by = $3, status = 'graded'
       WHERE id = $4 RETURNING *`,
      [data.grade, data.feedback, graderId, submissionId]
    );
    if (result.rows.length === 0) throw new NotFoundError('Submission not found');
    return result.rows[0];
  },

  async getSubmissions(assignmentId) {
    const result = await pool.query(
      `SELECT s.*, u.first_name || ' ' || u.last_name as student_name, u.email as student_email
       FROM submissions s
       JOIN students st ON s.student_id = st.id
       JOIN users u ON st.user_id = u.id
       WHERE s.assignment_id = $1
       ORDER BY s.submitted_at DESC`,
      [assignmentId]
    );
    return result.rows;
  },

  async getMySubmission(assignmentId, studentId) {
    const result = await pool.query(
      'SELECT * FROM submissions WHERE assignment_id = $1 AND student_id = $2',
      [assignmentId, studentId]
    );
    return result.rows[0] || null;
  },
};

module.exports = assignmentService;
