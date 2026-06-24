const logger = require('../utils/logger');
const { AppError } = require('../utils/errors');
const { error } = require('../utils/response');

function errorHandler(err, req, res, _next) {
  logger.error(`${err.message}`, {
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  if (err.isOperational) {
    return error(res, err.message, err.statusCode, err.errors || null);
  }

  if (err.name === 'ValidationError') {
    return error(res, err.message, 422, err.errors || null);
  }

  if (err.code === '23505') {
    return error(res, 'Resource already exists', 409);
  }

  if (err.code === '23503') {
    return error(res, 'Referenced resource not found', 404);
  }

  if (err.code === '22P02') {
    return error(res, 'Invalid input format', 400);
  }

  return error(
    res,
    process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message,
    500
  );
}

module.exports = errorHandler;
