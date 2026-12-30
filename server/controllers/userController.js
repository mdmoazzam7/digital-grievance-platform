const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { signToken } = require('../utils/token');
const { sendSuccess } = require('../utils/apiResponse');

exports.changePassword = async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  // 400, not 401, so the frontend does not treat this as an expired session.
  if (!(await user.comparePassword(req.body.currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect');
  }
  user.password = req.body.newPassword;
  user.tokenVersion += 1;
  await user.save();
  sendSuccess(res, { message: 'Password changed', data: { token: signToken(user) } });
};

exports.getProfile = (req, res) => sendSuccess(res, { data: { user: req.user } });

exports.updateProfile = async (req, res) => {
  for (const field of ['name', 'phone', 'address']) {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  }
  await req.user.save();
  sendSuccess(res, { message: 'Profile updated', data: { user: req.user } });
};
