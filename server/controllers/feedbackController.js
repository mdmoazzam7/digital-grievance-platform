const Feedback = require('../models/Feedback');
const Grievance = require('../models/Grievance');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/apiResponse');
const { idFilter } = require('../services/grievanceService');

exports.submit = async (req, res) => {
  const grievance = await Grievance.findOne({ ...idFilter(req.params.id), user: req.user._id }).select('status');
  if (!grievance) throw new ApiError(404, 'Grievance not found');
  if (grievance.status !== 'Resolved') throw new ApiError(409, 'Feedback is allowed only after resolution');

  let feedback;
  try {
    // The unique index blocks duplicates, even from simultaneous requests.
    feedback = await Feedback.create({
      grievance: grievance._id, user: req.user._id, rating: req.body.rating, comment: req.body.comment,
    });
  } catch (error) {
    if (error.code === 11000) throw new ApiError(409, 'Feedback was already submitted for this grievance');
    throw error;
  }
  sendSuccess(res, { statusCode: 201, message: 'Thank you for your feedback', data: { feedback } });
};

// Summary covers all feedback; the rating filter applies only to the list.
exports.list = async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const filter = req.query.rating ? { rating: Number(req.query.rating) } : {};

  const [feedback, total, counts] = await Promise.all([
    Feedback.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit)
      .populate('user', 'name email').populate('grievance', 'grievanceId title category'),
    Feedback.countDocuments(filter),
    Feedback.aggregate([{ $group: { _id: '$rating', count: { $sum: 1 } } }]),
  ]);
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  counts.forEach(({ _id, count }) => { distribution[_id] = count; });
  const count = counts.reduce((sum, c) => sum + c.count, 0);
  const average = count ? Math.round(counts.reduce((s, c) => s + c._id * c.count, 0) / count * 100) / 100 : null;

  sendSuccess(res, {
    data: { feedback, summary: { count, averageRating: average, distribution } },
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
};
