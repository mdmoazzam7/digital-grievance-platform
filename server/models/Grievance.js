const mongoose = require('mongoose');
const { CATEGORIES, PRIORITIES, STATUSES } = require('../constants');
const generateGrievanceId = require('../utils/generateGrievanceId');

const { ObjectId } = mongoose.Schema.Types;
const by = { type: ObjectId, ref: 'User' }; // empty means done by the system
const at = { type: Date, default: Date.now };

const activitySchema = new mongoose.Schema({
  action: { type: String, required: true },
  fromStatus: { type: String, enum: STATUSES },
  toStatus: { type: String, enum: STATUSES },
  remarks: { type: String, maxlength: 3000 },
  by, at,
}, { _id: false });

const escalationSchema = new mongoose.Schema({
  level: { type: Number, required: true, min: 1, max: 3 },
  reason: { type: String, required: true, trim: true, maxlength: 1000 },
  isAutomatic: { type: Boolean, default: false },
  by, at,
}, { _id: false });

const resolutionSchema = new mongoose.Schema({
  description: { type: String, required: true, trim: true, maxlength: 3000 },
  by, at,
}, { _id: false });

const grievanceSchema = new mongoose.Schema({
  grievanceId: { type: String, unique: true, immutable: true, default: () => generateGrievanceId() },
  user: { type: ObjectId, ref: 'User', required: true, immutable: true },
  title: { type: String, required: true, trim: true, minlength: 5, maxlength: 150 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 3000 },
  category: { type: String, enum: CATEGORIES, required: true },
  priority: { type: String, enum: PRIORITIES, default: 'Medium' },
  status: { type: String, enum: STATUSES, default: 'Submitted' },
  assignedDepartment: { type: ObjectId, ref: 'Department' },
  assignedOfficer: ObjectId, // id of an officer inside that department
  dueAt: Date,
  escalationLevel: { type: Number, default: 0, min: 0, max: 3 },
  resolutionDetails: { type: String, trim: true, maxlength: 3000 },
  resolvedAt: Date,
  activity: [activitySchema],
  escalations: [escalationSchema],
  resolutions: [resolutionSchema],
}, {
  // createdAt is the submission date
  timestamps: true,
  optimisticConcurrency: true, // stops two admins silently overwriting each other
});

grievanceSchema.index({ user: 1, createdAt: -1 });
grievanceSchema.index({ status: 1, dueAt: 1 });
grievanceSchema.index({ assignedDepartment: 1, status: 1 });
grievanceSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Grievance', grievanceSchema);
