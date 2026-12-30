const Department = require('../models/Department');
const Grievance = require('../models/Grievance');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/apiResponse');

const CLOSED = ['Resolved', 'Rejected'];
const open = { status: { $nin: CLOSED } };

const find = async (id) => {
  const department = await Department.findById(id);
  if (!department) throw new ApiError(404, 'Department not found');
  return department;
};
const ensureNameFree = async (name, ownId) => {
  const clash = await Department.findOne({ name, _id: { $ne: ownId } }).collation({ locale: 'en', strength: 2 });
  if (clash) throw new ApiError(409, 'A department with this name already exists');
};
const ensureNoOpenWork = async (filter, what) => {
  const count = await Grievance.countDocuments({ ...filter, ...open });
  if (count) throw new ApiError(409, `Reassign the ${count} open grievance(s) before deactivating this ${what}`);
};
const send = (res, department, message, statusCode) =>
  sendSuccess(res, { statusCode, message, data: { department } });

exports.create = async (req, res) => {
  const { name, description } = req.body;
  await ensureNameFree(name);
  send(res, await Department.create({ name, description }), 'Department created', 201);
};

exports.list = async (req, res) => {
  const filter = req.query.active ? { isActive: req.query.active === 'true' } : {};
  sendSuccess(res, { data: { departments: await Department.find(filter).sort({ name: 1 }) } });
};

exports.getOne = async (req, res) => send(res, await find(req.params.id));

exports.update = async (req, res) => {
  const department = await find(req.params.id);
  const { name, description, isActive } = req.body;
  if (name !== undefined) await ensureNameFree(name, department._id);
  if (isActive === false) await ensureNoOpenWork({ assignedDepartment: department._id }, 'department');
  department.set(Object.fromEntries(
    Object.entries({ name, description, isActive }).filter(([, v]) => v !== undefined)));
  await department.save();
  send(res, department, 'Department updated');
};

// Deactivates instead of erasing, so old grievances keep their history.
exports.remove = async (req, res) => {
  const department = await find(req.params.id);
  await ensureNoOpenWork({ assignedDepartment: department._id }, 'department');
  department.isActive = false;
  await department.save();
  send(res, department, 'Department deactivated');
};

exports.addOfficer = async (req, res) => {
  const department = await find(req.params.id);
  const { name, designation, email } = req.body;
  department.officers.push({ name, designation, email });
  await department.save();
  send(res, department, 'Officer added', 201);
};

exports.updateOfficer = async (req, res) => {
  const department = await find(req.params.id);
  const officer = department.officers.id(req.params.officerId);
  if (!officer) throw new ApiError(404, 'Officer not found');
  if (req.body.isActive === false) await ensureNoOpenWork({ assignedOfficer: officer._id }, 'officer');
  officer.set(req.body); // validator allows only officer fields
  await department.save();
  send(res, department, 'Officer updated');
};

exports.workload = async (req, res) => {
  const countIf = (condition) => ({ $sum: { $cond: [condition, 1, 0] } });
  const isOpen = { $not: [{ $in: ['$status', CLOSED] }] };
  const [departments, rows] = await Promise.all([
    Department.find().sort({ name: 1 }).select('name isActive').lean(),
    Grievance.aggregate([{ $group: {
      _id: '$assignedDepartment',
      total: { $sum: 1 },
      open: countIf(isOpen),
      resolved: countIf({ $eq: ['$status', 'Resolved'] }),
      overdue: countIf({ $and: [isOpen, { $lt: ['$dueAt', new Date()] }] }),
    } }]),
  ]);
  const stats = new Map(rows.map(({ _id, ...counts }) => [String(_id), counts]));
  const zero = { total: 0, open: 0, resolved: 0, overdue: 0 };
  sendSuccess(res, { data: {
    departments: departments.map((d) => ({ ...d, ...zero, ...stats.get(String(d._id)) })),
    unassigned: { ...zero, ...stats.get('null') },
  } });
};
