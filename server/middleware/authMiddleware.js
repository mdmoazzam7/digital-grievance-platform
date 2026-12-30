const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { verifyToken } = require('../utils/token');

module.exports = async function protect(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new ApiError(401, 'Authentication required');

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new ApiError(401, 'Invalid or expired token');
  }

  // Loaded on every request so deleted accounts and old passwords lose access at once.
  const user = await User.findById(payload.sub);
  if (!user || user.tokenVersion !== payload.ver) throw new ApiError(401, 'Invalid or expired token');
  req.user = user;
  next();
};
