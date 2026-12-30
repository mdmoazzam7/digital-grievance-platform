const { body, param, query } = require('express-validator');

const id = param('id').isMongoId().withMessage('Invalid department id');
const text = (chain, label, min, max) => chain.isString().withMessage(`${label} must be text`).bail().trim()
  .isLength({ min, max }).withMessage(`${label} must be ${min} to ${max} characters`);
const email = body('email').optional().isString().bail().trim().isEmail().withMessage('Enter a valid email');
const flag = body('isActive').optional().isBoolean({ strict: true }).withMessage('isActive must be true or false');
const atLeastOne = (fields) => body()
  .custom((v) => fields.some((f) => v?.[f] !== undefined)).withMessage(`Send one of: ${fields.join(', ')}`);

exports.byId = [id];
exports.list = [query('active').optional().isIn(['true', 'false']).withMessage('active must be true or false')];
exports.create = [text(body('name'), 'name', 2, 80), text(body('description').optional(), 'description', 0, 500)];
exports.update = [id, text(body('name').optional(), 'name', 2, 80),
  text(body('description').optional(), 'description', 0, 500), flag, atLeastOne(['name', 'description', 'isActive'])];
exports.addOfficer = [id, text(body('name'), 'name', 2, 80),
  text(body('designation').optional(), 'designation', 0, 80), email];
exports.updateOfficer = [id, param('officerId').isMongoId().withMessage('Invalid officer id'),
  text(body('name').optional(), 'name', 2, 80), text(body('designation').optional(), 'designation', 0, 80),
  email, flag, atLeastOne(['name', 'designation', 'email', 'isActive'])];
