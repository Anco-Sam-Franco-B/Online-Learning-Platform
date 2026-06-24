const paymentService = require('../services/paymentService');
const { success } = require('../utils/response');

const paymentController = {
  async createIntent(req, res, next) {
    try {
      const result = await paymentService.createPaymentIntent(req.user.id, req.body.courseId);
      success(res, result, 'Payment intent created');
    } catch (err) { next(err); }
  },

  async confirm(req, res, next) {
    try {
      const payment = await paymentService.confirmPayment(req.body.paymentId, req.body.transactionId);
      success(res, payment, 'Payment confirmed');
    } catch (err) { next(err); }
  },

  async history(req, res, next) {
    try {
      const payments = await paymentService.getHistory(req.user.id);
      success(res, payments);
    } catch (err) { next(err); }
  },

  async list(req, res, next) {
    try {
      const payments = await paymentService.getAll();
      success(res, payments);
    } catch (err) { next(err); }
  },
};

module.exports = paymentController;
