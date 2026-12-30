const { body, query } = require('express-validator');
const { CATEGORIES, PRIORITIES, STATUSES } = require('../constants');

const text = (field, min, max) => body(field)
  .isString().withMessage(`${field} is required`).bail().trim()
  .isLength({ min, max }).withMessage(`${field} must be ${min} to ${max} characters`);
const oneOf = (chain, values) => chain.isString().bail().isIn(values).withMessage(`Must be one of: ${values.join(', ')}`);

exports.create = [
  text('title', 5, 150),
  text('description', 10, 3000),
  oneOf(body('category'), CATEGORIES),
  oneOf(body('priority').optional(), PRIORITIES),
];
exports.list = [
  oneOf(query('status').optional(), STATUSES),
  oneOf(query('category').optional(), CATEGORIES),
  query('page').optional().isInt({ min: 1, max: 100000 }).withMessage('page must be a positive number'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be 1 to 100'),
];
exports.feedback = [
  require('express-validator').param('id').isString(),
  body('rating').custom((v) => Number.isInteger(v) && v >= 1 && v <= 5)
    .withMessage('rating must be a whole number from 1 to 5'),
  body('comment').optional().isString().bail().trim().isLength({ max: 1000 }).withMessage('Comment is too long'),
];
