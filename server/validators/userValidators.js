const { body } = require('express-validator');

const optionalText = (field, min, max) => body(field).optional()
  .isString().withMessage(`${field} must be text`).bail().trim()
  .isLength({ min, max }).withMessage(`${field} must be ${min} to ${max} characters`);

exports.updateProfile = [
  optionalText('name', 2, 80),
  optionalText('phone', 0, 20),
  optionalText('address', 0, 300),
  body().custom((value) => ['name', 'phone', 'address'].some((f) => value?.[f] !== undefined))
    .withMessage('Send name, phone or address'),
];
