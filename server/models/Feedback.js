const mongoose = require('mongoose');

const { ObjectId } = mongoose.Schema.Types;

const feedbackSchema = new mongoose.Schema({
  grievance: { type: ObjectId, ref: 'Grievance', required: true, unique: true },
  user: { type: ObjectId, ref: 'User', required: true, index: true },
  rating: { type: Number, required: true, min: 1, max: 5,
    validate: { validator: Number.isInteger, message: 'Rating must be a whole number' } },
  comment: { type: String, trim: true, maxlength: 1000 },
}, { timestamps: true });

module.exports = mongoose.model('Feedback', feedbackSchema);
