const AuditLog = require('../models/AuditLog');

/**
 * Record an audit log for an administrative action
 * @param {Object} req Express request object (used to retrieve logged-in user)
 * @param {String} action Action name (CREATE, UPDATE, DELETE)
 * @param {String} entityType Type of resource (Flight, Hotel, Cab, Deal, Airport, Booking)
 * @param {String|ObjectId} entityId ID of the resource
 * @param {Object} [before] Document state before action
 * @param {Object} [after] Document state after action
 * @param {String} [note] Optional note or explanation
 */
const recordAuditLog = async (req, action, entityType, entityId, before = null, after = null, note = '') => {
  try {
    const actor = req && req.user ? req.user._id : null;
    
    // Standardize documents to plain objects for JSON serialization, stripping sensitive or recursive details
    const cleanDoc = (doc) => {
      if (!doc) return null;
      const plain = typeof doc.toObject === 'function' ? doc.toObject() : doc;
      // Strip passwords or sensitive fields if any
      delete plain.password;
      return plain;
    };

    await AuditLog.create({
      actor,
      action,
      entityType,
      entityId: String(entityId),
      before: cleanDoc(before),
      after: cleanDoc(after),
      note,
    });
  } catch (error) {
    console.error('Failed to record audit log:', error);
  }
};

module.exports = { recordAuditLog };
