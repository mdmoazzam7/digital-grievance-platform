const ApiError = require('../utils/ApiError');
const { nodeEnv } = require('../config/env');

const notFound = (req, res, next) =>
  next(new ApiError(404, `Route not found: ${req.method} ${req.path}`));

// Express recognises an error handler by its four arguments.
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  let status = err.statusCode || err.status || 500;
  let message = err.message;
  let errors = err.errors;

  if (err.type === 'entity.parse.failed') {
    message = 'Malformed JSON in request body';
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid value for ${err.path}`;
    errors = undefined;
  } else if (err.name === 'VersionError') {
    status = 409;
    message = 'This record was changed by someone else. Reload and try again.';
    errors = undefined;
  } else if (err.code === 11000) {
    status = 409;
    message = `Duplicate value for ${Object.keys(err.keyValue || {}).join(', ') || 'a unique field'}`;
    errors = undefined;
  }

  if (status >= 500) {
    console.error(err);
    if (nodeEnv === 'production') {
      message = 'Internal server error';
      errors = undefined;
    }
  }

  res.status(status).json({ success: false, message, ...(errors && { errors }) });
};

module.exports = { notFound, errorHandler };
