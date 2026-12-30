const jwt = require('jsonwebtoken');
const { jwtSecret, jwtExpiresIn } = require('../config/env');

const signToken = (user) => jwt.sign(
  { sub: String(user._id), ver: user.tokenVersion },
  jwtSecret, { algorithm: 'HS256', expiresIn: jwtExpiresIn }
);
const verifyToken = (token) => jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });

module.exports = { signToken, verifyToken };
