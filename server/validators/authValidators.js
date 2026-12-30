const { body } = require('express-validator');

const text = (field) => body(field).isString().withMessage(`${field} is required`).bail();

// bcrypt ignores everything after 72 bytes.
const newPassword = (field) => text(field)
  .isLength({ min: 8 }).withMessage('Use at least 8 characters').bail()
  .custom((v) => Buffer.byteLength(v) <= 72).withMessage('Password is too long').bail()
  .matches(/^(?=.*[A-Za-z])(?=.*\d)/).withMessage('Include at least one letter and one number');

const email = text('email').trim().isEmail().withMessage('Enter a valid email').toLowerCase();

exports.register = [
  text('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2 to 80 characters'),
  email,
  newPassword('password'),
  body('phone').optional().isString().bail().trim().isLength({ max: 20 }).withMessage('Phone is too long'),
  body('address').optional().isString().bail().trim().isLength({ max: 300 }).withMessage('Address is too long'),
];
exports.login = [email, text('password').notEmpty().withMessage('password is required')];
exports.changePassword = [
  text('currentPassword').notEmpty().withMessage('currentPassword is required'),
  newPassword('newPassword')
    .custom((v, { req }) => v !== req.body.currentPassword).withMessage('Choose a different password'),
];
