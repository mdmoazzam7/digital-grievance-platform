const Department = require('../models/Department');
const ApiError = require('../utils/ApiError');
const { STATUS_TRANSITIONS } = require('../constants');

exports.assign = async (g, { departmentId, officerId, remarks }, adminId) => {
  if (!STATUS_TRANSITIONS[g.status].length) throw new ApiError(409, `A ${g.status} grievance cannot be assigned`);
  const department = await Department.findById(departmentId);
  if (!department) throw new ApiError(404, 'Department not found');
  if (!department.isActive) throw new ApiError(409, 'Department is inactive');
  const officer = officerId ? department.officers.id(officerId) : null;
  if (officerId && !officer) throw new ApiError(404, 'Officer not found in this department');
  if (officer && !officer.isActive) throw new ApiError(409, 'Officer is inactive');

  const reassigned = Boolean(g.assignedDepartment);
  const sameDepartment = Boolean(g.assignedDepartment?.equals(department._id));
  if (sameDepartment && String(g.assignedOfficer ?? '') === String(officer?._id ?? '')) {
    throw new ApiError(409, 'Already assigned this way');
  }

  // Escalated stays Escalated. A change of officer alone keeps the current status.
  const fromStatus = g.status;
  if (g.status !== 'Escalated' && !(sameDepartment && g.status === 'In Progress')) g.status = 'Assigned';
  g.assignedDepartment = department._id;
  g.assignedOfficer = officer?._id;
  g.activity.push({
    action: `${reassigned ? 'Reassigned' : 'Assigned'} to ${department.name}${officer ? ` (${officer.name})` : ''}`,
    fromStatus, toStatus: g.status, remarks, by: adminId,
  });
  return g.save();
};
