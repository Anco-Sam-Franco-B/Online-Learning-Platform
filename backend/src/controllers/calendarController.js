const calendarService = require('../services/calendarService');
const { success } = require('../utils/response');

const calendarController = {
  async create(req, res, next) {
    try {
      const event = await calendarService.create({ ...req.body, userId: req.user.id });
      success(res, event, 'Event created', 201);
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const event = await calendarService.findById(req.params.id);
      success(res, event);
    } catch (err) { next(err); }
  },

  async list(req, res, next) {
    try {
      const { startDate, endDate } = req.query;
      const events = await calendarService.findByUser(req.user.id, startDate, endDate);
      success(res, events);
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const event = await calendarService.update(req.params.id, req.body);
      success(res, event, 'Event updated');
    } catch (err) { next(err); }
  },

  async delete(req, res, next) {
    try {
      await calendarService.delete(req.params.id);
      success(res, null, 'Event deleted');
    } catch (err) { next(err); }
  },
};

module.exports = calendarController;
