const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subtitle: { type: String },
  discount: { type: String, required: true },
  image: { type: String },
  category: { type: String, enum: ['flight', 'hotel', 'package', 'cab'], required: true },
  validUntil: { type: Date },
  code: { type: String, required: true, unique: true },
  active: { type: Boolean, default: true },
}, {
  timestamps: true,
});

dealSchema.index({ category: 1, active: 1 });

module.exports = mongoose.model('Deal', dealSchema);
