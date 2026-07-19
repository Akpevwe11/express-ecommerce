const { ZodError } = require('zod');
const mongoose = require('mongoose');
const { env } = require('../config/env');
const { AppError } = require('../utils/AppError');

function notFound(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND'));
}

function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'Internal server error';
  let details = err.details || [];

  if (err instanceof ZodError) {
    statusCode = 422;
    code = 'VALIDATION_ERROR';
    message = 'Validation failed';
    details = err.errors.map((e) => ({
      path: e.path.join('.'),
      message: e.message,
    }));
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    code = 'INVALID_ID';
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_KEY';
    const fields = Object.keys(err.keyPattern || {});
    message = `Duplicate value for: ${fields.join(', ') || 'unique field'}`;
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 422;
    code = 'VALIDATION_ERROR';
    details = Object.values(err.errors).map((e) => ({
      path: e.path,
      message: e.message,
    }));
    message = 'Validation failed';
  }

  if (statusCode >= 500 && env.nodeEnv === 'production') {
    message = 'Internal server error';
    details = [];
  }

  if (env.nodeEnv !== 'production' && statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    error: { message, code, details },
  });
}

module.exports = { notFound, errorHandler };
