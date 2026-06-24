const pool = require('../config/db');
const { AppError, NotFoundError, ForbiddenError } = require('../utils/errors');

const examService = {
  async create(data) {
    const result = await pool.query(
      `INSERT INTO exams (course_id, teacher_id, lesson_id, title, description, duration_minutes, total_points, passing_score, start_date, end_date, is_randomized, show_results_immediately, max_attempts, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING *`,
      [data.courseId, data.teacherId, data.lessonId, data.title, data.description, data.durationMinutes, data.totalPoints || 0, data.passingScore || 50, data.startDate, data.endDate, data.isRandomized || false, data.showResultsImmediately !== false, data.maxAttempts || 1, data.status || 'draft']
    );
    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT e.*, c.title as course_title,
              (SELECT COUNT(*) FROM exam_questions WHERE exam_id = e.id) as question_count,
              (SELECT COUNT(*) FROM exam_attempts WHERE exam_id = e.id) as attempt_count
       FROM exams e
       JOIN courses c ON e.course_id = c.id
       WHERE e.id = $1`,
      [id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Exam not found');
    return result.rows[0];
  },

  async findByCourse(courseId) {
    const result = await pool.query(
      `SELECT e.*,
              (SELECT COUNT(*) FROM exam_questions WHERE exam_id = e.id) as question_count
       FROM exams e WHERE e.course_id = $1 ORDER BY e.created_at DESC`,
      [courseId]
    );
    return result.rows;
  },

  async update(id, data) {
    const fields = [];
    const params = [];
    let paramIndex = 1;

    ['title','description','durationMinutes','totalPoints','passingScore','startDate','endDate','isRandomized','showResultsImmediately','maxAttempts','status'].forEach(f => {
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
      `UPDATE exams SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    if (result.rows.length === 0) throw new NotFoundError('Exam not found');
    return result.rows[0];
  },

  async delete(id) {
    const result = await pool.query('DELETE FROM exams WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Exam not found');
    return true;
  },

  // Questions
  async addQuestion(examId, data) {
    const maxOrder = await pool.query(
      'SELECT COALESCE(MAX(sort_order), 0) + 1 as next FROM exam_questions WHERE exam_id = $1',
      [examId]
    );
    const result = await pool.query(
      `INSERT INTO exam_questions (exam_id, question_text, question_type, points, sort_order)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [examId, data.questionText, data.questionType, data.points || 1, maxOrder.rows[0].next]
    );

    if (data.options && ['mcq', 'true_false'].includes(data.questionType)) {
      for (let i = 0; i < data.options.length; i++) {
        await pool.query(
          `INSERT INTO exam_options (exam_question_id, option_text, is_correct, sort_order)
           VALUES ($1, $2, $3, $4)`,
          [result.rows[0].id, data.options[i].text, data.options[i].isCorrect || false, i]
        );
      }
    }

    return this.getFullQuestion(result.rows[0].id);
  },

  async getFullQuestion(questionId) {
    const q = await pool.query('SELECT * FROM exam_questions WHERE id = $1', [questionId]);
    if (q.rows.length === 0) throw new NotFoundError('Question not found');
    const opts = await pool.query(
      'SELECT id, option_text, is_correct, sort_order FROM exam_options WHERE exam_question_id = $1 ORDER BY sort_order',
      [questionId]
    );
    return { ...q.rows[0], options: opts.rows };
  },

  async getQuestions(examId) {
    const questions = await pool.query(
      'SELECT * FROM exam_questions WHERE exam_id = $1 ORDER BY sort_order',
      [examId]
    );
    const result = [];
    for (const q of questions.rows) {
      const opts = await pool.query(
        'SELECT id, option_text, sort_order FROM exam_options WHERE exam_question_id = $1 ORDER BY sort_order',
        [q.id]
      );
      result.push({ ...q, options: opts.rows });
    }
    return result;
  },

  async updateQuestion(questionId, data) {
    const fields = [];
    const params = [];
    let paramIndex = 1;

    if (data.questionText !== undefined) { fields.push(`question_text = $${paramIndex}`); params.push(data.questionText); paramIndex++; }
    if (data.points !== undefined) { fields.push(`points = $${paramIndex}`); params.push(data.points); paramIndex++; }

    if (fields.length > 0) {
      params.push(questionId);
      await pool.query(`UPDATE exam_questions SET ${fields.join(', ')} WHERE id = $${paramIndex}`, params);
    }

    return this.getFullQuestion(questionId);
  },

  async deleteQuestion(questionId) {
    await pool.query('DELETE FROM exam_options WHERE exam_question_id = $1', [questionId]);
    const result = await pool.query('DELETE FROM exam_questions WHERE id = $1 RETURNING id', [questionId]);
    if (result.rows.length === 0) throw new NotFoundError('Question not found');
  },

  // Attempts
  async startAttempt(examId, studentId) {
    const exam = await this.findById(examId);

    if (exam.status !== 'published') throw new ForbiddenError('Exam is not available');

    if (exam.start_date && new Date() < new Date(exam.start_date)) {
      throw new ForbiddenError('Exam has not started yet');
    }
    if (exam.end_date && new Date() > new Date(exam.end_date)) {
      throw new ForbiddenError('Exam has ended');
    }

    const attempts = await pool.query(
      'SELECT COUNT(*) as cnt FROM exam_attempts WHERE exam_id = $1 AND student_id = $2',
      [examId, studentId]
    );
    if (parseInt(attempts.rows[0].cnt) >= exam.max_attempts) {
      throw new AppError('Maximum attempts reached', 400);
    }

    const result = await pool.query(
      `INSERT INTO exam_attempts (exam_id, student_id, status)
       VALUES ($1, $2, 'in_progress') RETURNING *`,
      [examId, studentId]
    );

    return result.rows[0];
  },

  async submitAttempt(attemptId, studentId, answers) {
    const attempt = await pool.query(
      'SELECT * FROM exam_attempts WHERE id = $1 AND student_id = $2',
      [attemptId, studentId]
    );
    if (attempt.rows.length === 0) throw new NotFoundError('Attempt not found');
    if (attempt.rows[0].status !== 'in_progress') throw new AppError('Attempt already submitted', 400);

    const examId = attempt.rows[0].exam_id;
    const exam = await this.findById(examId);
    let totalScore = 0;
    let maxScore = 0;

    for (const answer of answers) {
      const question = await pool.query('SELECT * FROM exam_questions WHERE id = $1 AND exam_id = $2', [answer.questionId, examId]);
      if (question.rows.length === 0) continue;

      maxScore += question.rows[0].points;
      let isCorrect = false;
      let pointsEarned = 0;

      if (question.rows[0].question_type === 'essay') {
        await pool.query(
          `INSERT INTO exam_answers (attempt_id, exam_question_id, answer_text) VALUES ($1, $2, $3)`,
          [attemptId, answer.questionId, answer.answerText || '']
        );
        continue;
      }

      if (answer.selectedOptionId) {
        const option = await pool.query('SELECT is_correct FROM exam_options WHERE id = $1', [answer.selectedOptionId]);
        if (option.rows.length > 0) {
          isCorrect = option.rows[0].is_correct;
          pointsEarned = isCorrect ? question.rows[0].points : 0;
          totalScore += pointsEarned;

          await pool.query(
            `INSERT INTO exam_answers (attempt_id, exam_question_id, selected_option_id, is_correct, points_earned)
             VALUES ($1, $2, $3, $4, $5)`,
            [attemptId, answer.questionId, answer.selectedOptionId, isCorrect, pointsEarned]
          );
        }
      }
    }

    const finalScore = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
    const passed = finalScore >= parseFloat(exam.passing_score);

    const result = await pool.query(
      `UPDATE exam_attempts SET submitted_at = NOW(), score = $1, passed = $2, status = 'completed'
       WHERE id = $3 RETURNING *`,
      [finalScore, passed, attemptId]
    );

    return result.rows[0];
  },

  async gradeEssay(attemptId, answerId, points, feedback) {
    const answer = await pool.query('SELECT * FROM exam_answers WHERE id = $1 AND attempt_id = $2', [answerId, attemptId]);
    if (answer.rows.length === 0) throw new NotFoundError('Answer not found');

    await pool.query(
      'UPDATE exam_answers SET points_earned = $1, is_correct = $2 WHERE id = $3',
      [points, points > 0, answerId]
    );

    if (feedback) {
      await pool.query(
        `UPDATE exam_attempts SET feedback = COALESCE(feedback || '\n' || $1, $1) WHERE id = $2`,
        [feedback, attemptId]
      );
    }

    const attempt = await pool.query('SELECT * FROM exam_attempts WHERE id = $1', [attemptId]);
    const allAnswers = await pool.query(
      `SELECT ea.*, eq.points as max_points
       FROM exam_answers ea JOIN exam_questions eq ON ea.exam_question_id = eq.id
       WHERE ea.attempt_id = $1`,
      [attemptId]
    );

    let totalEarned = 0;
    let totalMax = 0;
    allAnswers.rows.forEach(a => { totalEarned += parseFloat(a.points_earned || 0); totalMax += parseFloat(a.max_points || 0); });

    const finalScore = totalMax > 0 ? (totalEarned / totalMax) * 100 : 0;
    const exam = await this.findById(attempt.rows[0].exam_id);
    const passed = finalScore >= parseFloat(exam.passing_score);

    await pool.query(
      'UPDATE exam_attempts SET score = $1, passed = $2, status = $3 WHERE id = $4',
      [finalScore, passed, 'graded', attemptId]
    );

    return { score: finalScore, passed };
  },

  async getAttemptsByStudent(examId, studentId) {
    const result = await pool.query(
      `SELECT * FROM exam_attempts WHERE exam_id = $1 AND student_id = $2 ORDER BY started_at DESC`,
      [examId, studentId]
    );
    return result.rows;
  },

  async getAttemptDetails(attemptId) {
    const attempt = await pool.query('SELECT * FROM exam_attempts WHERE id = $1', [attemptId]);
    if (attempt.rows.length === 0) throw new NotFoundError('Attempt not found');

    const answers = await pool.query(
      `SELECT ea.*, eq.question_text, eq.question_type, eq.points as max_points,
              eo.option_text as selected_option_text
       FROM exam_answers ea
       JOIN exam_questions eq ON ea.exam_question_id = eq.id
       LEFT JOIN exam_options eo ON ea.selected_option_id = eo.id
       WHERE ea.attempt_id = $1
       ORDER BY eq.sort_order`,
      [attemptId]
    );

    return { ...attempt.rows[0], answers: answers.rows };
  },
};

module.exports = examService;
