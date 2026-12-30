require('../config/env');
const Grievance = require('../models/Grievance');
const deadlines = require('../config/deadlines');

exports.createGrievance = async (userId, { title, description, category, priority = 'Medium' }) => {
  const data = {
    user: userId, title, description, category, priority,
    dueAt: new Date(Date.now() + deadlines[priority] * 3600 * 1000),
    activity: [{ action: 'Submitted', toStatus: 'Submitted', by: userId }],
  };
  // A clash of random IDs is very unlikely; each retry generates a new one.
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await Grievance.create(data);
    } catch (error) {
      if (error.code !== 11000 || attempt === 3) throw error;
    }
  }
};

// What a citizen may see: no staff account ids or internal escalation reasons.
// Expects assignedDepartment populated with "name officers".
exports.toCitizenView = (g) => {
  const department = g.assignedDepartment;
  const officer = department?.officers?.find((o) => o._id.equals(g.assignedOfficer));
  return {
    _id: g._id, grievanceId: g.grievanceId, title: g.title, description: g.description,
    category: g.category, priority: g.priority, status: g.status,
    escalationLevel: g.escalationLevel,
    assignedDepartment: department ? { _id: department._id, name: department.name } : null,
    assignedOfficer: officer ? { name: officer.name, designation: officer.designation } : null,
    submittedAt: g.createdAt, updatedAt: g.updatedAt, dueAt: g.dueAt,
    resolutionDetails: g.resolutionDetails ?? null, resolvedAt: g.resolvedAt ?? null,
    timeline: g.activity.map(({ action, fromStatus, toStatus, remarks, at }) =>
      ({ action, fromStatus, toStatus, remarks, at })),
    resolutions: g.resolutions.map(({ description, at }) => ({ description, at })),
  };
};

const ApiError = require('../utils/ApiError');
const { STATUS_TRANSITIONS } = require('../constants');

// Accepts the database _id or the GRV-... number.
exports.idFilter = (id) => (/^[a-f\d]{24}$/i.test(id) ? { _id: id } : { grievanceId: id.toUpperCase() });

// Statuses set directly. Assigned and Escalated need their own data and endpoints.
const DIRECT_STATUSES = ['Under Review', 'In Progress', 'Resolved', 'Rejected'];
exports.DIRECT_STATUSES = DIRECT_STATUSES;

const NEEDS_DEPARTMENT = ['In Progress', 'Resolved'];

exports.nextStatuses = (g) => STATUS_TRANSITIONS[g.status].filter((s) =>
  DIRECT_STATUSES.includes(s) && (!NEEDS_DEPARTMENT.includes(s) || g.assignedDepartment));

exports.changeStatus = async (g, status, remarks, adminId) => {
  if (!STATUS_TRANSITIONS[g.status].includes(status)) {
    throw new ApiError(409, `Cannot change status from ${g.status} to ${status}`);
  }
  if (NEEDS_DEPARTMENT.includes(status) && !g.assignedDepartment) {
    throw new ApiError(409, 'Assign a department first');
  }
  if (status === 'Rejected' && !remarks) throw new ApiError(400, 'Remarks are required to reject a grievance');
  if (status === 'Resolved') {
    if (!remarks) throw new ApiError(400, 'Remarks are required to describe the resolution');
    g.resolutionDetails = remarks;
    g.resolvedAt = new Date();
    g.resolutions.push({ description: remarks, by: adminId });
  }
  g.activity.push({ action: 'Status changed', fromStatus: g.status, toStatus: status, remarks, by: adminId });
  g.status = status;
  return g.save();
};

exports.changePriority = async (g, priority, adminId) => {
  if (!STATUS_TRANSITIONS[g.status].length) throw new ApiError(409, `A ${g.status} grievance cannot be changed`);
  if (g.priority === priority) throw new ApiError(409, `Priority is already ${priority}`);
  g.activity.push({ action: 'Priority changed', remarks: `${g.priority} to ${priority}`, by: adminId });
  g.priority = priority;
  // The deadline is always counted from submission.
  g.dueAt = new Date(g.createdAt.getTime() + deadlines[priority] * 3600 * 1000);
  return g.save();
};

// A progress update the citizen can read; the status does not change.
exports.addResolutionNote = (g, description, adminId) => {
  if (!STATUS_TRANSITIONS[g.status].length) throw new ApiError(409, `A ${g.status} grievance cannot be changed`);
  g.resolutions.push({ description, by: adminId });
  g.activity.push({ action: 'Resolution update added', by: adminId });
  return g.save();
};
