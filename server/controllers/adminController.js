const Grievance = require('../models/Grievance');
const Feedback = require('../models/Feedback');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/apiResponse');
const service = require('../services/grievanceService');
const analytics = require('../services/analyticsService');
const escalation = require('../services/escalationService');
const assignment = require('../services/assignmentService');

const SORTS = { newest: { createdAt: -1, _id: -1 }, oldest: { createdAt: 1, _id: 1 }, due: { dueAt: 1, _id: 1 } };
const OPEN = { $nin: ['Resolved', 'Rejected'] };

const find = async (id) => {
  const grievance = await Grievance.findOne(service.idFilter(id));
  if (!grievance) throw new ApiError(404, 'Grievance not found');
  return grievance;
};

const sendDetail = async (res, grievance, message) => {
  await grievance.populate([
    { path: 'user', select: 'name email phone address' },
    { path: 'assignedDepartment', select: 'name officers' },
    { path: 'activity.by escalations.by resolutions.by', select: 'name' },
  ]);
  sendSuccess(res, { message, data: {
    grievance,
    allowedStatuses: service.nextStatuses(grievance),
    feedback: await Feedback.findOne({ grievance: grievance._id }).select('rating comment createdAt'),
  } });
};

exports.list = async (req, res) => {
  const { q, status, category, priority, department, from, to, overdue, sort = 'newest' } = req.query;
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);

  const and = [];
  for (const [field, value] of Object.entries({ status, category, priority, assignedDepartment: department })) {
    if (value) and.push({ [field]: value });
  }
  if (q) {
    // Escaped so the search text is never treated as a pattern.
    const pattern = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    and.push({ $or: [{ grievanceId: pattern }, { title: pattern }, { description: pattern }] });
  }
  if (from) and.push({ createdAt: { $gte: new Date(`${from}T00:00:00.000Z`) } });
  if (to) and.push({ createdAt: { $lte: new Date(`${to}T23:59:59.999Z`) } });
  if (overdue === 'true') and.push({ status: OPEN }, { dueAt: { $lt: new Date() } });
  const filter = and.length ? { $and: and } : {};

  const [grievances, total] = await Promise.all([
    Grievance.find(filter).sort(SORTS[sort]).skip((page - 1) * limit).limit(limit)
      .select('-activity -escalations -resolutions')
      .populate('user', 'name email').populate('assignedDepartment', 'name'),
    Grievance.countDocuments(filter),
  ]);
  sendSuccess(res, { data: { grievances }, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } });
};

exports.getOne = async (req, res) => sendDetail(res, await find(req.params.id));

exports.updateStatus = async (req, res) => {
  const grievance = await service.changeStatus(await find(req.params.id), req.body.status, req.body.remarks, req.user._id);
  await sendDetail(res, grievance, 'Status updated');
};

exports.updatePriority = async (req, res) => {
  const grievance = await service.changePriority(await find(req.params.id), req.body.priority, req.user._id);
  await sendDetail(res, grievance, 'Priority updated');
};

exports.assign = async (req, res) => {
  const grievance = await assignment.assign(await find(req.params.id), req.body, req.user._id);
  await sendDetail(res, grievance, 'Grievance assigned');
};

exports.escalate = async (req, res) => {
  const grievance = await escalation.escalate(await find(req.params.id), req.body, req.user._id);
  await sendDetail(res, grievance, 'Grievance escalated');
};

// Open grievances that have been escalated, even if work has since resumed.
exports.listEscalated = async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const filter = { status: OPEN, escalationLevel: req.query.level ? Number(req.query.level) : { $gt: 0 } };
  const [grievances, total] = await Promise.all([
    Grievance.find(filter).sort({ escalationLevel: -1, dueAt: 1, _id: 1 }).skip((page - 1) * limit).limit(limit)
      .select('-activity -resolutions')
      .populate('user', 'name email').populate('assignedDepartment', 'name'),
    Grievance.countDocuments(filter),
  ]);
  sendSuccess(res, { data: { grievances }, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } });
};

exports.runEscalations = async (req, res) => {
  const escalated = await escalation.runAutoEscalation();
  sendSuccess(res, { message: 'Escalation check complete', data: { escalated } });
};

exports.addResolutionNote = async (req, res) => {
  const grievance = await service.addResolutionNote(await find(req.params.id), req.body.description, req.user._id);
  await sendDetail(res, grievance, 'Resolution update added');
};

exports.dashboard = async (req, res) => sendSuccess(res, { data: await analytics.dashboard() });

exports.analytics = async (req, res) =>
  sendSuccess(res, { data: await analytics.analytics({ months: Number(req.query.months || 12) }) });
