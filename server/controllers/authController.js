const bcrypt = require('bcryptjs');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { signToken } = require('../utils/token');
const { sendSuccess } = require('../utils/apiResponse');

// Compared when no account matches, so response time does not reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync('no-such-account', 12);

const session = (res, user, message, statusCode) =>
  sendSuccess(res, { statusCode, message, data: { token: signToken(user), user } });

exports.register = async (req, res) => {
  const { name, email, password, phone, address } = req.body;
  if (await User.exists({ email })) throw new ApiError(409, 'Email is already registered');
  const user = await User.create({ name, email, password, phone, address, role: 'user' });
  session(res, user, 'Registration successful', 201);
};

const loginAs = (role) => async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+password');
  const matches = await bcrypt.compare(req.body.password, user?.password || DUMMY_HASH);
  if (!user || !matches || user.role !== role) throw new ApiError(401, 'Invalid email or password');
  session(res, user, 'Login successful');
};

exports.login = loginAs('user');
exports.adminLogin = loginAs('admin');
exports.me = (req, res) => sendSuccess(res, { data: { user: req.user } });
