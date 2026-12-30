const Grievance = require('../models/Grievance');
const Feedback = require('../models/Feedback');
const Department = require('../models/Department');
const { STATUSES } = require('../constants');

const TIMEZONE = 'Asia/Kolkata';
const IST_OFFSET = 5.5 * 3600000; // no daylight saving
const CLOSED = ['Resolved', 'Rejected'];

const countIf = (condition) => ({ $sum: { $cond: [condition, 1, 0] } });
const isOpen = { $not: [{ $in: ['$status', CLOSED] }] };
const isResolved = { $eq: ['$status', 'Resolved'] };
// $avg ignores the nulls of unresolved grievances.
const resolutionMs = { $avg: { $cond: [isResolved, { $subtract: ['$resolvedAt', '$createdAt'] }, null] } };

const round = (n, places = 2) => (n == null ? null : Number(n.toFixed(places)));
const hours = (ms) => (ms == null ? null : round(ms / 3600000));
const percent = (part, whole) => (whole ? round((part / whole) * 100) : 0);

exports.dashboard = async (now = new Date()) => {
  const [rows, [extra], [rating]] = await Promise.all([
    Grievance.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Grievance.aggregate([{ $group: {
      _id: null,
      escalated: countIf({ $and: [isOpen, { $gt: ['$escalationLevel', 0] }] }),
      overdue: countIf({ $and: [isOpen, { $lt: ['$dueAt', now] }] }),
      avgMs: resolutionMs,
    } }]),
    Feedback.aggregate([{ $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } }]),
  ]);
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  rows.forEach(({ _id, count }) => { byStatus[_id] = count; });
  const total = rows.reduce((sum, r) => sum + r.count, 0);

  return {
    total,
    pending: total - byStatus.Resolved - byStatus.Rejected,
    inProgress: byStatus['In Progress'],
    resolved: byStatus.Resolved,
    rejected: byStatus.Rejected,
    escalated: extra?.escalated || 0,
    overdue: extra?.overdue || 0,
    byStatus,
    resolutionRate: percent(byStatus.Resolved, total),
    averageResolutionHours: hours(extra?.avgMs),
    averageRating: round(rating?.average),
    feedbackCount: rating?.count || 0,
  };
};

const monthly = async (months, now) => {
  const local = new Date(now.getTime() + IST_OFFSET);
  const firstOfMonth = (back) => new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth() - back, 1));
  const start = new Date(firstOfMonth(months - 1).getTime() - IST_OFFSET);
  const byMonth = (field) => Grievance.aggregate([
    { $match: { [field]: { $gte: start } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m', date: `$${field}`, timezone: TIMEZONE } }, count: { $sum: 1 } } },
  ]);
  const [submitted, resolved] = (await Promise.all([byMonth('createdAt'), byMonth('resolvedAt')]))
    .map((rows) => new Map(rows.map((r) => [r._id, r.count])));

  return Array.from({ length: months }, (_, i) => {
    const month = firstOfMonth(months - 1 - i).toISOString().slice(0, 7);
    return { month, submitted: submitted.get(month) || 0, resolved: resolved.get(month) || 0 };
  });
};

const departmentPerformance = async (now) => {
  const [departments, rows, ratings] = await Promise.all([
    Department.find().select('name').sort({ name: 1 }).lean(),
    Grievance.aggregate([
      { $match: { assignedDepartment: { $ne: null } } },
      { $group: {
        _id: '$assignedDepartment',
        total: { $sum: 1 },
        open: countIf(isOpen),
        resolved: countIf(isResolved),
        overdue: countIf({ $and: [isOpen, { $lt: ['$dueAt', now] }] }),
        onTime: countIf({ $and: [isResolved, { $lte: ['$resolvedAt', '$dueAt'] }] }),
        avgMs: resolutionMs,
      } },
    ]),
    Feedback.aggregate([
      { $lookup: { from: Grievance.collection.name, localField: 'grievance', foreignField: '_id', as: 'g' } },
      { $unwind: '$g' },
      { $group: { _id: '$g.assignedDepartment', average: { $avg: '$rating' } } },
    ]),
  ]);
  const stats = new Map(rows.map((r) => [String(r._id), r]));
  const rating = new Map(ratings.map((r) => [String(r._id), r.average]));

  return departments.map(({ _id, name }) => {
    const s = stats.get(String(_id)) || { total: 0, open: 0, resolved: 0, overdue: 0, onTime: 0 };
    return {
      _id, name, total: s.total, open: s.open, resolved: s.resolved, overdue: s.overdue,
      resolutionRate: percent(s.resolved, s.total),
      onTimeRate: s.resolved ? percent(s.onTime, s.resolved) : null,
      averageResolutionHours: hours(s.avgMs),
      averageRating: round(rating.get(String(_id))),
    };
  });
};

exports.analytics = async ({ months = 12, now = new Date() } = {}) => {
  const [summary, departments, monthlyStats, categories] = await Promise.all([
    exports.dashboard(now),
    departmentPerformance(now),
    monthly(months, now),
    Grievance.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1, _id: 1 } }]),
  ]);
  const assigned = departments.reduce((sum, d) => sum + d.total, 0);

  return {
    overall: {
      resolutionRate: summary.resolutionRate,
      averageResolutionHours: summary.averageResolutionHours,
      averageRating: summary.averageRating,
      feedbackCount: summary.feedbackCount,
    },
    departmentDistribution: [
      ...departments.map((d) => ({ department: d.name, count: d.total })),
      { department: 'Unassigned', count: summary.total - assigned },
    ],
    categoryDistribution: categories.map((c) => ({ category: c._id, count: c.count })),
    monthly: monthlyStats,
    departmentPerformance: departments,
  };
};
