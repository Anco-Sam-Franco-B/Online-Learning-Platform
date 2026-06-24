const pool = require('../config/db');
const { NotFoundError } = require('../utils/errors');

const questionBankService = {
  async create(data) {
    const question = await pool.query(
      `INSERT INTO question_bank (course_id, question_text, question_type, points, category, difficulty)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [data.courseId, data.questionText, data.questionType, data.points || 1, data.category, data.difficulty || 'medium']
    );

    if (data.options && ['mcq', 'true_false'].includes(data.questionType)) {
      for (let i = 0; i < data.options.length; i++) {
        await pool.query(
          `INSERT INTO question_bank_options (question_bank_id, option_text, is_correct, sort_order)
           VALUES ($1, $2, $3, $4)`,
          [question.rows[0].id, data.options[i].text, data.options[i].isCorrect || false, i]
        );
      }
    }

    return this.findById(question.rows[0].id);
  },

  async findById(id) {
    const q = await pool.query('SELECT * FROM question_bank WHERE id = $1', [id]);
    if (q.rows.length === 0) throw new NotFoundError('Question not found');
    const opts = await pool.query(
      'SELECT id, option_text, is_correct, sort_order FROM question_bank_options WHERE question_bank_id = $1 ORDER BY sort_order',
      [id]
    );
    return { ...q.rows[0], options: opts.rows };
  },

  async findByCourse(courseId) {
    const questions = await pool.query(
      'SELECT * FROM question_bank WHERE course_id = $1 ORDER BY created_at DESC',
      [courseId]
    );
    const result = [];
    for (const q of questions.rows) {
      const opts = await pool.query(
        'SELECT id, option_text, sort_order FROM question_bank_options WHERE question_bank_id = $1 ORDER BY sort_order',
        [q.id]
      );
      result.push({ ...q, options: opts.rows });
    }
    return result;
  },

  async update(id, data) {
    const fields = [];
    const params = [];
    let paramIndex = 1;

    ['questionText', 'questionType', 'points', 'category', 'difficulty'].forEach(f => {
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
      `UPDATE question_bank SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    if (result.rows.length === 0) throw new NotFoundError('Question not found');
    return this.findById(result.rows[0].id);
  },

  async delete(id) {
    await pool.query('DELETE FROM question_bank_options WHERE question_bank_id = $1', [id]);
    const result = await pool.query('DELETE FROM question_bank WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Question not found');
    return true;
  },

  async importToQuiz(questionId, quizId) {
    const question = await this.findById(questionId);

    const maxOrder = await pool.query(
      'SELECT COALESCE(MAX(sort_order), 0) + 1 as next FROM quiz_questions WHERE quiz_id = $1',
      [quizId]
    );

    const result = await pool.query(
      `INSERT INTO quiz_questions (quiz_id, question_text, question_type, points, sort_order)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [quizId, question.question_text, question.question_type, question.points, maxOrder.rows[0].next]
    );

    for (const opt of question.options) {
      await pool.query(
        `INSERT INTO quiz_options (quiz_question_id, option_text, is_correct, sort_order)
         VALUES ($1, $2, $3, $4)`,
        [result.rows[0].id, opt.option_text, opt.is_correct, opt.sort_order]
      );
    }

    return result.rows[0];
  },

  async importToExam(questionId, examId) {
    const question = await this.findById(questionId);

    const maxOrder = await pool.query(
      'SELECT COALESCE(MAX(sort_order), 0) + 1 as next FROM exam_questions WHERE exam_id = $1',
      [examId]
    );

    const result = await pool.query(
      `INSERT INTO exam_questions (exam_id, question_text, question_type, points, sort_order)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [examId, question.question_text, question.question_type, question.points, maxOrder.rows[0].next]
    );

    for (const opt of question.options) {
      await pool.query(
        `INSERT INTO exam_options (exam_question_id, option_text, is_correct, sort_order)
         VALUES ($1, $2, $3, $4)`,
        [result.rows[0].id, opt.option_text, opt.is_correct, opt.sort_order]
      );
    }

    return result.rows[0];
  },
};

module.exports = questionBankService;
