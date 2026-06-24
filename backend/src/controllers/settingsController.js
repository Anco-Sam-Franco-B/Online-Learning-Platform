const settingsService = require('../services/settingsService');
const { success } = require('../utils/response');

const settingsController = {
  async getAll(req, res, next) {
    try { const r = await settingsService.getAll(); success(res, r); }
    catch (err) { next(err); }
  },

  async getByGroup(req, res, next) {
    try { const r = await settingsService.getByGroup(req.params.group); success(res, r); }
    catch (err) { next(err); }
  },

  async update(req, res, next) {
    try { const r = await settingsService.update(req.params.key, req.body.value); success(res, r, 'Setting updated'); }
    catch (err) { next(err); }
  },
};

module.exports = settingsController;
