const { body, param, query } = require('express-validator');

const objectId = value => /^[0-9a-fA-F]{24}$/.test(value);

const createBookingValidator = [
  body('type').isIn(['flight', 'hotel', 'cab']).withMessage('Booking type must be flight, hotel, or cab'),
  body('itemId').custom(objectId).withMessage('A valid itemId is required'),
  body('date').isISO8601().withMessage('A valid booking date is required'),
  body('returnDate').optional({ nullable: true }).isISO8601().withMessage('returnDate must be a valid date'),
  body('passengers').optional().isInt({ min: 1, max: 9 }).withMessage('Passengers must be between 1 and 9'),
  body('amount').optional().isFloat({ min: 0 }).withMessage('Amount must be zero or greater'),
  body('guestEmail').optional({ values: 'falsy' }).isEmail().withMessage('Guest email must be valid'),
  body('guestPhone').optional({ values: 'falsy' }).isLength({ min: 6, max: 20 }).withMessage('Guest phone must be valid'),
  body('paymentMethod').optional().isIn(['card', 'upi', 'netbanking', 'wallet', 'pay_at_property', 'cash']).withMessage('Unsupported payment method'),
  body('paymentTransactionId').optional().isLength({ max: 120 }).withMessage('Payment reference is too long'),
  body('idempotencyKey').optional().isLength({ min: 8, max: 120 }).withMessage('Idempotency key must be 8 to 120 characters'),
  body('outboundSeats').optional().isArray().withMessage('outboundSeats must be an array'),
  body('returnSeats').optional().isArray().withMessage('returnSeats must be an array'),
];

const bookingIdValidator = [
  param('id').custom(objectId).withMessage('A valid booking id is required'),
];

const listBookingsValidator = [
  query('status').optional().isIn(['all', 'confirmed', 'pending', 'cancelled', 'completed']).withMessage('Unsupported status filter'),
  query('type').optional().isIn(['flight', 'hotel', 'cab']).withMessage('Unsupported booking type filter'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be positive'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1 to 100'),
];

const adminUpdateBookingValidator = [
  param('id').custom(objectId).withMessage('A valid booking id is required'),
  body('status').optional().isIn(['confirmed', 'pending', 'cancelled', 'completed']).withMessage('Unsupported booking status'),
  body('paymentStatus').optional().isIn(['pending', 'unpaid', 'paid', 'refunded', 'failed']).withMessage('Unsupported payment status'),
  body('paymentTransactionId').optional().isLength({ max: 120 }).withMessage('Payment reference is too long'),
  body('note').optional().isLength({ max: 300 }).withMessage('Admin note is too long'),
];

module.exports = {
  createBookingValidator,
  bookingIdValidator,
  listBookingsValidator,
  adminUpdateBookingValidator,
};
