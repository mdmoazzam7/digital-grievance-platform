const ApiError = require('../utils/ApiError');

// Use after protect.
module.exports = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) return next(new ApiError(403, 'You do not have access to this resource'));
  next();
};
