const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  action: { type: String, required: true }, // 'CREATE', 'UPDATE', 'DELETE'
  entityType: { type: String, required: true }, // 'Flight', 'Hotel', 'Cab', 'Deal', 'Airport', 'Booking'
  entityId: { type: String, required: true },
  before: { type: mongoose.Schema.Types.Mixed },
  after: { type: mongoose.Schema.Types.Mixed },
  note: { type: String },
}, {
  timestamps: { createdAt: true, updatedAt: false }, // only track creation
});

auditLogSchema.index({ entityType: 1, entityId: 1 });
auditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
