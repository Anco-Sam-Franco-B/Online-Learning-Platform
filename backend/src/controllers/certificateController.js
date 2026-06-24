const certificateService = require('../services/certificateService');
const { success } = require('../utils/response');

const certificateController = {
  async generate(req, res, next) {
    try {
      const cert = await certificateService.generate(req.user.id, req.body.courseId);
      success(res, cert, 'Certificate generated', 201);
    } catch (err) { next(err); }
  },

  async myCertificates(req, res, next) {
    try {
      const certs = await certificateService.getByStudent(req.user.id);
      success(res, certs);
    } catch (err) { next(err); }
  },

  async verify(req, res, next) {
    try {
      const cert = await certificateService.verify(req.params.code);
      success(res, cert);
    } catch (err) { next(err); }
  },

  async list(req, res, next) {
    try {
      const certs = await certificateService.getAll();
      success(res, certs);
    } catch (err) { next(err); }
  },
};

module.exports = certificateController;
