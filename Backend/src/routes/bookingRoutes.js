const express = require('express');
const router = express.Router();
const { createBooking, getMyBookings, getBooking, cancelBooking, getAllBookings, updateBookingAdmin, adminRefundBooking } = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createBookingValidator, bookingIdValidator, listBookingsValidator, adminUpdateBookingValidator } = require('../validators/bookingValidators');

router.use(protect); // All booking routes require auth

router.post('/', createBookingValidator, validate, createBooking);
router.get('/', listBookingsValidator, validate, getMyBookings);
router.get('/admin/all', authorize('admin'), getAllBookings);
router.get('/admin/audit-logs', authorize('admin'), async (req, res, next) => {
  try {
    const AuditLog = require('../models/AuditLog');
    const logs = await AuditLog.find().sort({ createdAt: -1 }).populate('actor', 'name email');
    res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    next(error);
  }
});
router.put('/admin/:id', authorize('admin'), adminUpdateBookingValidator, validate, updateBookingAdmin);
router.post('/admin/:id/refund', authorize('admin'), adminRefundBooking);
router.get('/:id', bookingIdValidator, validate, getBooking);
router.put('/:id/cancel', bookingIdValidator, validate, cancelBooking);

module.exports = router;

