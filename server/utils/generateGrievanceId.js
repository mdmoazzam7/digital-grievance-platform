const { randomBytes } = require('crypto');

// e.g. GRV-20261229-A1B2C3 (date is UTC)
module.exports = (date = new Date()) =>
  `GRV-${date.toISOString().slice(0, 10).replace(/-/g, '')}-${randomBytes(3).toString('hex').toUpperCase()}`;
