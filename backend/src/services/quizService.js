const pool = require('../config/db');
const { AppError, NotFoundError } = require('../utils/errors');

const quizService = {
  async create(data) {
    const { lesson_id, course_id, title, description, time_limit_minutes, passing_score, max_attempts } = data;
    const result = await pool.query(
      `INSERT INTO quizzes (lesson_id, course_id, title, description, time_limit_minutes, passing_score, max_attempts)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [lesson_id || null, course_id, title, description || null, time_limit_minutes || null, passing_score || 50, max_attempts || 1]
    );
    return result.rows[0];
  },

  async listByCourse(courseId) {
    const result = await pool.query(
      `SELECT q.*, (SELECT COUNT(*) FROM questions WHERE quiz_id = q.id) as question_count
       FROM quizzes q WHERE q.course_id = $1 ORDER BY q.created_at DESC`,
      [courseId]
    );
    return result.rows;
  },

  async getById(id) {
    const result = await pool.query('SELECT * FROM quizzes WHERE id = $1', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Quiz not found');
    return result.rows[0];
  },

  async update(id, data) {
    const { title, description, time_limit_minutes, passing_score, max_attempts } = data;
    const result = await pool.query(
      `UPDATE quizzes SET title = COALESCE($1, title), description = COALESCE($2, description),
       time_limit_minutes = COALESCE($3, time_limit_minutes), passing_score = COALESCE($4, passing_score),
       max_attempts = COALESCE($5, max_attempts), updated_at = NOW()
       WHERE id = $6 RETURNING *`,
      [title, description, time_limit_minutes, passing_score, max_attempts, id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Quiz not found');
    return result.rows[0];
  },

  async remove(id) {
    const result = await pool.query('DELETE FROM quizzes WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Quiz not found');
    return true;
  },

  async addQuestion(quizId, data) {
    const { question_text, question_type, points, sort_order, options } = data;
    const result = await pool.query(
      `INSERT INTO questions (quiz_id, question_text, question_type, points, sort_order)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [quizId, question_text, question_type, points || 1, sort_order || 0]
    );
    const question = result.rows[0];
    if (options && options.length > 0) {
      for (let i = 0; i < options.length; i++) {
        await pool.query(
          'INSERT INTO question_options (question_id, option_text, is_correct, sort_order) VALUES ($1, $2, $3, $4)',
          [question.id, options[i].option_text, options[i].is_correct || false, i]
        );
      }
    }
    return this.getFullQuestion(question.id);
  },

  async getFullQuestion(questionId) {
    const q = await pool.query('SELECT * FROM questions WHERE id = $1', [questionId]);
    if (q.rows.length === 0) throw new NotFoundError('Question not found');
    const opts = await pool.query('SELECT * FROM question_options WHERE question_id = $1 ORDER BY sort_order', [questionId]);
    return { ...q.rows[0], options: opts.rows };
  },

  async getQuestions(quizId) {
    const questions = await pool.query('SELECT * FROM questions WHERE quiz_id = $1 ORDER BY sort_order', [quizId]);
    const result = [];
    for (const q of questions.rows) {
      const opts = await pool.query('SELECT * FROM question_options WHERE question_id = $1 ORDER BY sort_order', [q.id]);
      result.push({ ...q, options: opts.rows });
    }
    return result;
  },

  async updateQuestion(questionId, data) {
    const { question_text, question_type, points, sort_order } = data;
    const result = await pool.query(
      `UPDATE questions SET question_text = COALESCE($1, question_text), question_type = COALESCE($2, question_type),
       points = COALESCE($3, points), sort_order = COALESCE($4, sort_order) WHERE id = $5 RETURNING *`,
      [question_text, question_type, points, sort_order, questionId]
    );
    if (result.rows.length === 0) throw new NotFoundError('Question not found');
    return this.getFullQuestion(questionId);
  },

  async removeQuestion(questionId) {
    const result = await pool.query('DELETE FROM questions WHERE id = $1 RETURNING id', [questionId]);
    if (result.rows.length === 0) throw new NotFoundError('Question not found');
    return true;
  },

  async startAttempt(quizId, studentId) {
    const quiz = await this.getById(quizId);
    const attemptCount = await pool.query(
      'SELECT COUNT(*) FROM quiz_attempts WHERE quiz_id = $1 AND student_id = $2',
      [quizId, studentId]
    );
    if (parseInt(attemptCount.rows[0].count) >= quiz.max_attempts) {
      throw new AppError('Maximum attempts reached', 400);
    }
    const attemptNum = parseInt(attemptCount.rows[0].count) + 1;
    const result = await pool.query(
      `INSERT INTO quiz_attempts (quiz_id, student_id, attempt_number, status)
       VALUES ($1, $2, $3, 'in_progress') RETURNING *`,
      [quizId, studentId, attemptNum]
    );
    return result.rows[0];
  },

  async submitAttempt(attemptId, answers) {
    const attempt = await pool.query('SELECT * FROM quiz_attempts WHERE id = $1', [attemptId]);
    if (attempt.rows.length === 0) throw new NotFoundError('Attempt not found');
    if (attempt.rows[0].status === 'completed') throw new AppError('Attempt already submitted', 400);

    const questions = await pool.query('SELECT * FROM questions WHERE quiz_id = $1', [attempt.rows[0].quiz_id]);
    let totalPoints = 0;
    let earnedPoints = 0;

    for (const q of questions.rows) {
      totalPoints += q.points;
      const answer = answers.find(a => a.question_id === q.id);
      if (!answer) continue;

      let isCorrect = false;
      let pointsEarned = 0;

      if (q.question_type === 'mcq') {
        const opt = await pool.query('SELECT is_correct FROM question_options WHERE id = $1', [answer.selected_option_id]);
        if (opt.rows.length > 0 && opt.rows[0].is_correct) {
          isCorrect = true;
          pointsEarned = q.points;
        }
        await pool.query(
          'INSERT INTO quiz_answers (attempt_id, question_id, selected_option_id, is_correct, points_earned) VALUES ($1, $2, $3, $4, $5)',
          [attemptId, q.id, answer.selected_option_id, isCorrect, pointsEarned]
        );
      } else if (q.question_type === 'true_false') {
        isCorrect = answer.answer_text === 'true';
        pointsEarned = isCorrect ? q.points : 0;
        await pool.query(
          'INSERT INTO quiz_answers (attempt_id, question_id, answer_text, is_correct, points_earned) VALUES ($1, $2, $3, $4, $5)',
          [attemptId, q.id, answer.answer_text, isCorrect, pointsEarned]
        );
      } else if (q.question_type === 'essay') {
        await pool.query(
          'INSERT INTO quiz_answers (attempt_id, question_id, answer_text) VALUES ($1, $2, $3)',
          [attemptId, q.id, answer.answer_text]
        );
      }
      earnedPoints += pointsEarned;
    }

    const passed = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 >= parseFloat(attempt.rows[0].score || 50) : false;
    const score = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;

    await pool.query(
      `UPDATE quiz_attempts SET score = $1, passed = $2, status = 'completed', completed_at = NOW() WHERE id = $3`,
      [score, passed, attemptId]
    );

    return { score, passed, totalPoints, earnedPoints };
  },

  async getAttempts(quizId) {
    const result = await pool.query(
      `SELECT qa.*, u.first_name, u.last_name FROM quiz_attempts qa
       JOIN students s ON qa.student_id = s.id
       JOIN users u ON s.user_id = u.id
       WHERE qa.quiz_id = $1 ORDER BY qa.started_at DESC`,
      [quizId]
    );
    return result.rows;
  },

  async getMyAttempts(quizId, studentId) {
    const result = await pool.query(
      'SELECT * FROM quiz_attempts WHERE quiz_id = $1 AND student_id = $2 ORDER BY started_at DESC',
      [quizId, studentId]
    );
    return result.rows;
  },

  async gradeEssay(attemptId, questionId, points) {
    const result = await pool.query(
      'UPDATE quiz_answers SET points_earned = $1 WHERE attempt_id = $2 AND question_id = $3 RETURNING *',
      [points, attemptId, questionId]
    );
    if (result.rows.length === 0) throw new NotFoundError('Answer not found');
    const attempt = await pool.query('SELECT * FROM quiz_attempts WHERE id = $1', [attemptId]);
    const answers = await pool.query('SELECT * FROM quiz_answers WHERE attempt_id = $1', [attemptId]);
    const totalEarned = answers.rows.reduce((s, a) => s + parseFloat(a.points_earned || 0), 0);
    const questions = await pool.query('SELECT * FROM questions WHERE quiz_id = $1', [attempt.rows[0].quiz_id]);
    const totalPoints = questions.rows.reduce((s, q) => s + q.points, 0);
    const score = totalPoints > 0 ? (totalEarned / totalPoints) * 100 : 0;
    const passed = score >= parseFloat(attempt.rows[0].score || 50);
    await pool.query('UPDATE quiz_attempts SET score = $1, passed = $2 WHERE id = $3', [score, passed, attemptId]);
    return { score, passed };
  },
};

module.exports = quizService;
