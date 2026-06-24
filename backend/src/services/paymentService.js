const pool = require('../config/db');
const { NotFoundError } = require('../utils/errors');

const paymentService = {
  async createPaymentIntent(studentId, courseId) {
    const course = await pool.query('SELECT id, title, price FROM courses WHERE id = $1', [courseId]);
    if (course.rows.length === 0) throw new NotFoundError('Course not found');

    if (course.rows[0].price <= 0) {
      throw new Error('Course is free');
    }

    const payment = await pool.query(
      `INSERT INTO payments (student_id, course_id, amount, currency, payment_method, status)
       VALUES ($1, $2, $3, 'USD', 'stripe', 'pending') RETURNING *`,
      [studentId, courseId, course.rows[0].price]
    );

    return { payment: payment.rows[0], course: course.rows[0] };
  },

  async confirmPayment(paymentId, transactionId) {
    const result = await pool.query(
      `UPDATE payments SET status = 'completed', transaction_id = $1, paid_at = NOW() WHERE id = $2 RETURNING *`,
      [transactionId, paymentId]
    );
    if (result.rows.length === 0) throw new NotFoundError('Payment not found');
    return result.rows[0];
  },

  async getHistory(studentId) {
    const result = await pool.query(
      `SELECT p.*, c.title as course_title, c.thumbnail
       FROM payments p
       JOIN courses c ON p.course_id = c.id
       WHERE p.student_id = $1
       ORDER BY p.created_at DESC`,
      [studentId]
    );
    return result.rows;
  },

  async getAll() {
    const result = await pool.query(
      `SELECT p.*, c.title as course_title,
              u.first_name || ' ' || u.last_name as student_name
       FROM payments p
       JOIN courses c ON p.course_id = c.id
       JOIN students s ON p.student_id = s.id
       JOIN users u ON s.user_id = u.id
       ORDER BY p.created_at DESC`
    );
    return result.rows;
  },
};

module.exports = paymentService;
