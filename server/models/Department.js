const mongoose = require('mongoose');

const officerSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  designation: { type: String, trim: true, maxlength: 80 },
  email: { type: String, trim: true, lowercase: true },
  isActive: { type: Boolean, default: true },
});

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
  description: { type: String, trim: true, maxlength: 500 },
  officers: [officerSchema],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Department', departmentSchema);
