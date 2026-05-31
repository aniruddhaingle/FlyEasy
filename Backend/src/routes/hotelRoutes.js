const express = require('express');
const router = express.Router();
const { searchHotels, getHotel, createHotel, updateHotel, deleteHotel } = require('../controllers/hotelController');
const { protect, authorize } = require('../middleware/auth');
const { validate, hotelSchema } = require('../validators');

router.get('/', searchHotels);
router.get('/:id', getHotel);
router.post('/', protect, authorize('admin'), validate(hotelSchema), createHotel);
router.put('/:id', protect, authorize('admin'), validate(hotelSchema), updateHotel);
router.delete('/:id', protect, authorize('admin'), deleteHotel);

module.exports = router;
