const express = require('express');
const router = express.Router();
const { getCabs, getCab, estimateFare, createCab, updateCab, deleteCab, getRideTracking, updateRideLocation } = require('../controllers/cabController');
const { protect, authorize } = require('../middleware/auth');
const { validate, cabSchema } = require('../validators');

router.get('/', getCabs);
router.get('/rides/:bookingId/tracking', protect, getRideTracking);
router.put('/rides/:bookingId/location', protect, updateRideLocation);
router.get('/:id', getCab);
router.post('/estimate', estimateFare);
router.post('/', protect, authorize('admin'), validate(cabSchema), createCab);
router.put('/:id', protect, authorize('admin'), validate(cabSchema), updateCab);
router.delete('/:id', protect, authorize('admin'), deleteCab);

module.exports = router;
