const paymentService = require('../services/paymentService');
const { success } = require('../utils/response');

const paymentController = {
  async createIntent(req, res, next) {
    try {
      const result = await paymentService.createPaymentIntent(req.user.id, req.body.courseId, req.body.paymentMethod);
      success(res, result, 'Payment intent created');
    } catch (err) { next(err); }
  },

  async confirm(req, res, next) {
    try {
      const payment = await paymentService.confirmPayment(req.body.paymentId, req.body.transactionId, req.body.paymentMethod);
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

  async handleWebhook(req, res, next) {
    try {
      const sig = req.headers['stripe-signature'];
      const config = require('../config/env');
      let event;

      if (config.stripe.webhookSecret) {
        const stripe = require('stripe')(config.stripe.secretKey);
        event = stripe.webhooks.constructEvent(req.body, sig, config.stripe.webhookSecret);
      } else {
        event = JSON.parse(req.body.toString());
      }

      await paymentService.handleStripeWebhook(event);
      res.json({ received: true });
    } catch (err) { next(err); }
  },
};

module.exports = paymentController;
