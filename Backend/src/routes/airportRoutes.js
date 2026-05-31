const express = require('express');
const router = express.Router();
const { getAirports, getAirport, createAirport, updateAirport, deleteAirport } = require('../controllers/airportController');
const { protect, authorize } = require('../middleware/auth');
const { validate, airportSchema } = require('../validators');

router.get('/', getAirports);
router.get('/:id', getAirport);
router.post('/', protect, authorize('admin'), validate(airportSchema), createAirport);
router.put('/:id', protect, authorize('admin'), validate(airportSchema), updateAirport);
router.delete('/:id', protect, authorize('admin'), deleteAirport);

module.exports = router;
