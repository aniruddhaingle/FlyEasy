const Airport = require('../models/Airport');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { sendList, sendSuccess } = require('../utils/responses');
const { recordAuditLog } = require('../utils/auditLogger');

// @desc    Get active airports
// @route   GET /api/airports
exports.getAirports = asyncHandler(async (req, res) => {
  const { popular, search } = req.query;
  const query = {}; // return both active & inactive for admin, active-only handled if needed, or by default active: true
  
  // By default, filter active-only for non-admin search, or allow active override
  if (req.query.active !== undefined) {
    query.active = req.query.active === 'true';
  } else if (!req.user || req.user.role !== 'admin') {
    query.active = true;
  }

  if (popular !== undefined) {
    query.popular = popular === 'true';
  }
  
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { code: { $regex: search, $options: 'i' } },
      { city: { $regex: search, $options: 'i' } },
    ];
  }

  const airports = await Airport.find(query).sort({ city: 1 });
  sendList(res, airports);
});

// @desc    Get single airport
// @route   GET /api/airports/:id
exports.getAirport = asyncHandler(async (req, res) => {
  const airport = await Airport.findById(req.params.id);
  if (!airport) throw httpError('Airport not found', 404);
  sendSuccess(res, airport);
});

// @desc    Create airport (admin)
// @route   POST /api/airports
exports.createAirport = asyncHandler(async (req, res) => {
  const airport = await Airport.create(req.body);
  
  // Audit log
  await recordAuditLog(req, 'CREATE', 'Airport', airport._id, null, airport);

  sendSuccess(res, airport, 201);
});

// @desc    Update airport (admin)
// @route   PUT /api/airports/:id
exports.updateAirport = asyncHandler(async (req, res) => {
  const before = await Airport.findById(req.params.id);
  if (!before) throw httpError('Airport not found', 404);

  const airport = await Airport.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  
  // Audit log
  await recordAuditLog(req, 'UPDATE', 'Airport', airport._id, before, airport);

  sendSuccess(res, airport);
});

// @desc    Delete airport (admin)
// @route   DELETE /api/airports/:id
exports.deleteAirport = asyncHandler(async (req, res) => {
  const before = await Airport.findById(req.params.id);
  if (!before) throw httpError('Airport not found', 404);

  await Airport.findByIdAndDelete(req.params.id);
  
  // Audit log
  await recordAuditLog(req, 'DELETE', 'Airport', req.params.id, before, null);

  res.json({ success: true, message: 'Airport deleted' });
});
