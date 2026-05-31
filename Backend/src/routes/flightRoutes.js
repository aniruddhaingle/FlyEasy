const express = require('express');
const router = express.Router();
const { searchFlights, getFlight, createFlight, updateFlight, deleteFlight, getBookedSeats, reserveSeats } = require('../controllers/flightController');
const { protect, authorize } = require('../middleware/auth');
const { flightSchema, validate } = require('../validators');

router.get('/', searchFlights);
router.get('/:id', getFlight);
router.get('/:id/seats', getBookedSeats);
router.post('/:id/seats/reserve', reserveSeats);
router.post('/', protect, authorize('admin'), validate(flightSchema), createFlight);
router.put('/:id', protect, authorize('admin'), validate(flightSchema), updateFlight);
router.delete('/:id', protect, authorize('admin'), deleteFlight);

module.exports = router;
