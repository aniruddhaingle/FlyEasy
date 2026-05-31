const express = require('express');
const router = express.Router();
const { getDeals, getDeal, createDeal, updateDeal, deleteDeal } = require('../controllers/dealController');
const { protect, authorize } = require('../middleware/auth');
const { validate, dealSchema } = require('../validators');

router.get('/', getDeals);
router.get('/:id', getDeal);
router.post('/', protect, authorize('admin'), validate(dealSchema), createDeal);
router.put('/:id', protect, authorize('admin'), validate(dealSchema), updateDeal);
router.delete('/:id', protect, authorize('admin'), deleteDeal);

module.exports = router;
