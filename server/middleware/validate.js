const { checkExact, validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

// Runs the rules and rejects any field that has no rule (such as "role").
module.exports = (rules) => [
  checkExact(rules, { message: 'Unexpected field' }),
  (req, res, next) => {
    const result = validationResult(req);
    if (result.isEmpty()) return next();
    const errors = result.array().flatMap((e) => (e.type === 'unknown_fields'
      ? e.fields.map((f) => ({ field: f.path, message: e.msg }))
      : [{ field: e.path, message: e.msg }]));
    next(new ApiError(400, 'Validation failed', errors));
  },
];
