const { body, param, query } = require('express-validator');
const { CATEGORIES, PRIORITIES, STATUSES } = require('../constants');
const { DIRECT_STATUSES } = require('../services/grievanceService');

const oneOf = (chain, values) => chain.isString().bail().isIn(values).withMessage(`Must be one of: ${values.join(', ')}`);
const date = (field) => query(field).optional()
  .isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('Use YYYY-MM-DD');
const id = param('id').isString();

exports.list = [
  query('q').optional().isString().bail().trim().isLength({ max: 100 }).withMessage('Search text is too long'),
  oneOf(query('status').optional(), STATUSES),
  oneOf(query('category').optional(), CATEGORIES),
  oneOf(query('priority').optional(), PRIORITIES),
  query('department').optional().isMongoId().withMessage('Invalid department id'),
  date('from'), date('to'),
  oneOf(query('overdue').optional(), ['true', 'false']),
  oneOf(query('sort').optional(), ['newest', 'oldest', 'due']),
  query('page').optional().isInt({ min: 1, max: 100000 }).withMessage('page must be a positive number'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be 1 to 100'),
];
exports.status = [
  id,
  oneOf(body('status'), DIRECT_STATUSES),
  body('remarks').optional().isString().bail().trim().isLength({ max: 3000 }).withMessage('Remarks are too long'),
];
exports.priority = [id, oneOf(body('priority'), PRIORITIES)];
exports.assign = [
  id,
  body('departmentId').isString().bail().isMongoId().withMessage('A valid departmentId is required'),
  body('officerId').optional().isString().bail().isMongoId().withMessage('Invalid officerId'),
  body('remarks').optional().isString().bail().trim().isLength({ max: 1000 }).withMessage('Remarks are too long'),
];
exports.escalate = [
  id,
  body('reason').isString().withMessage('reason is required').bail().trim()
    .isLength({ min: 5, max: 1000 }).withMessage('reason must be 5 to 1000 characters'),
  body('level').optional().isInt({ min: 1, max: 3 }).withMessage('level must be 1, 2 or 3').bail().toInt(),
];
exports.escalatedList = [
  query('level').optional().isIn(['1', '2', '3']).withMessage('level must be 1, 2 or 3'),
  query('page').optional().isInt({ min: 1, max: 100000 }).withMessage('page must be a positive number'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be 1 to 100'),
];
exports.note = [
  id,
  body('description').isString().withMessage('description is required').bail().trim()
    .isLength({ min: 5, max: 3000 }).withMessage('description must be 5 to 3000 characters'),
];
exports.feedbackList = [
  query('rating').optional().isIn(['1', '2', '3', '4', '5']).withMessage('rating must be 1 to 5'),
  query('page').optional().isInt({ min: 1, max: 100000 }).withMessage('page must be a positive number'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be 1 to 100'),
];
exports.analytics = [query('months').optional().isInt({ min: 1, max: 24 }).withMessage('months must be 1 to 24')];
