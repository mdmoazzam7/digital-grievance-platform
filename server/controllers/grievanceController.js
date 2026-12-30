const Grievance = require('../models/Grievance');
const Feedback = require('../models/Feedback');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/apiResponse');
const { createGrievance, toCitizenView, idFilter } = require('../services/grievanceService');

const DEPARTMENT = { path: 'assignedDepartment', select: 'name officers' };

exports.create = async (req, res) => {
  const grievance = await createGrievance(req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Grievance submitted', data: { grievance: toCitizenView(grievance) } });
};

exports.listMine = async (req, res) => {
  const { status, category } = req.query;
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const filter = { user: req.user._id, ...(status && { status }), ...(category && { category }) };

  const [items, total] = await Promise.all([
    Grievance.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).populate(DEPARTMENT),
    Grievance.countDocuments(filter),
  ]);
  const grievances = items.map((g) => {
    const { timeline, resolutions, ...summary } = toCitizenView(g);
    return summary;
  });
  sendSuccess(res, { data: { grievances }, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } });
};

exports.getOne = async (req, res) => {
  // Filtering by owner gives 404 for other people's records, so their existence is not revealed.
  const grievance = await Grievance.findOne({ ...idFilter(req.params.id), user: req.user._id }).populate(DEPARTMENT);
  if (!grievance) throw new ApiError(404, 'Grievance not found');
  const feedback = await Feedback.findOne({ grievance: grievance._id }).select('rating comment createdAt');
  sendSuccess(res, { data: { grievance: { ...toCitizenView(grievance), feedback } } });
};
