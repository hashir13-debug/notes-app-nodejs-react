const { logger } = require('../config/logger');

function notFoundHandler(req, res) {
  logger.warn({ method: req.method, path: req.originalUrl }, 'Route not found');
  res.status(404).json({
    status: 'error',
    statusCode: 404,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

function globalErrorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const isOperational = Boolean(err.isOperational);

  if (statusCode >= 500) {
    logger.error(
      { err, method: req.method, path: req.originalUrl, userId: req.user?.id },
      'Unhandled server exception'
    );
  } else {
    logger.warn(
      { statusCode, message: err.message, method: req.method, path: req.originalUrl },
      'Handled operational error'
    );
  }

  res.status(statusCode).json({
    status: 'error',
    statusCode,
    message: isOperational ? err.message : 'An unexpected internal server error occurred.',
    timestamp: new Date().toISOString(),
  });
}

module.exports = { notFoundHandler, globalErrorHandler };
