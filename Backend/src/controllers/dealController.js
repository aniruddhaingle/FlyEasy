const Deal = require('../models/Deal');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { sendList, sendSuccess } = require('../utils/responses');
const { recordAuditLog } = require('../utils/auditLogger');

// @desc    Get active deals
// @route   GET /api/deals
exports.getDeals = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const query = { active: true };
  if (category) query.category = category;

  const deals = await Deal.find(query).sort({ createdAt: -1 });
  sendList(res, deals);
});

// @desc    Get single deal
// @route   GET /api/deals/:id
exports.getDeal = asyncHandler(async (req, res) => {
  const deal = await Deal.findById(req.params.id);
  if (!deal) throw httpError('Deal not found', 404);
  sendSuccess(res, deal);
});

// @desc    Create deal (admin)
// @route   POST /api/deals
exports.createDeal = asyncHandler(async (req, res) => {
  const deal = await Deal.create(req.body);
  await recordAuditLog(req, 'CREATE', 'Deal', deal._id, null, deal);
  sendSuccess(res, deal, 201);
});

// @desc    Update deal (admin)
// @route   PUT /api/deals/:id
exports.updateDeal = asyncHandler(async (req, res) => {
  const before = await Deal.findById(req.params.id).lean();
  const deal = await Deal.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!deal) throw httpError('Deal not found', 404);
  await recordAuditLog(req, 'UPDATE', 'Deal', deal._id, before, deal);
  sendSuccess(res, deal);
});

// @desc    Delete deal (admin)
// @route   DELETE /api/deals/:id
exports.deleteDeal = asyncHandler(async (req, res) => {
  const before = await Deal.findById(req.params.id).lean();
  const deal = await Deal.findByIdAndDelete(req.params.id);
  if (!deal) throw httpError('Deal not found', 404);
  await recordAuditLog(req, 'DELETE', 'Deal', req.params.id, before, null);
  res.json({ success: true, message: 'Deal deleted' });
});
