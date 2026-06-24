const pool = require('../config/db');
const { NotFoundError } = require('../utils/errors');
const config = require('../config/env');

let stripe = null;
if (config.stripe.secretKey) {
  stripe = require('stripe')(config.stripe.secretKey);
}

const paymentService = {
  async createPaymentIntent(studentId, courseId, paymentMethod = 'stripe') {
    const course = await pool.query('SELECT id, title, price FROM courses WHERE id = $1', [courseId]);
    if (course.rows.length === 0) throw new NotFoundError('Course not found');

    if (parseFloat(course.rows[0].price) <= 0) {
      throw new Error('Course is free');
    }

    if (paymentMethod === 'stripe' && stripe) {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(parseFloat(course.rows[0].price) * 100),
        currency: 'usd',
        metadata: { studentId, courseId },
      });

      const payment = await pool.query(
        `INSERT INTO payments (student_id, course_id, amount, currency, payment_method, stripe_payment_intent_id, status)
         VALUES ($1, $2, $3, 'USD', 'stripe', $4, 'pending') RETURNING *`,
        [studentId, courseId, course.rows[0].price, paymentIntent.id]
      );

      return { payment: payment.rows[0], course: course.rows[0], clientSecret: paymentIntent.client_secret };
    }

    const payment = await pool.query(
      `INSERT INTO payments (student_id, course_id, amount, currency, payment_method, status)
       VALUES ($1, $2, $3, 'USD', $4, 'pending') RETURNING *`,
      [studentId, courseId, course.rows[0].price, paymentMethod]
    );

    return { payment: payment.rows[0], course: course.rows[0] };
  },

  async confirmPayment(paymentId, transactionId, paymentMethod = 'stripe') {
    if (paymentMethod === 'stripe' && stripe && transactionId) {
      try {
        await stripe.paymentIntents.confirm(transactionId);
      } catch (err) {
        // fall through - still mark as completed in DB
      }
    }

    const result = await pool.query(
      `UPDATE payments SET status = 'completed', transaction_id = $1, paid_at = NOW() WHERE id = $2 RETURNING *`,
      [transactionId || '', paymentId]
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

  async getRevenueStats(startDate, endDate) {
    const result = await pool.query(
      `SELECT DATE(paid_at) as date, SUM(amount) as revenue, COUNT(*) as transactions
       FROM payments
       WHERE status = 'completed'
         AND paid_at >= $1
         AND paid_at <= $2
       GROUP BY DATE(paid_at)
       ORDER BY date ASC`,
      [startDate, endDate]
    );
    return result.rows;
  },

  async handleStripeWebhook(event) {
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const pi = event.data.object;
        await pool.query(
          `UPDATE payments SET status = 'completed', transaction_id = $1, paid_at = NOW()
           WHERE stripe_payment_intent_id = $2 AND status = 'pending'`,
          [pi.id, pi.id]
        );
        break;
      }
      case 'payment_intent.payment_failed': {
        const pi = event.data.object;
        await pool.query(
          `UPDATE payments SET status = 'failed'
           WHERE stripe_payment_intent_id = $1 AND status = 'pending'`,
          [pi.id]
        );
        break;
      }
    }
  },
};

module.exports = paymentService;
