const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const AuditLog = require('../models/AuditLog');

// @desc    Get audit logs (admin)
// @route   GET /api/audit-logs
router.get('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { entityType, page = 1, limit = 50 } = req.query;
    const query = {};
    if (entityType) query.entityType = entityType;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await AuditLog.countDocuments(query);
    const logs = await AuditLog.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('actor', 'name email');

    res.json({ success: true, count: logs.length, total, data: logs });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
