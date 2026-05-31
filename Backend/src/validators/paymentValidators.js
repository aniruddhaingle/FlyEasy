const { body } = require('express-validator');

const createOrderValidator = [
  body('amount').isFloat({ min: 1, max: 10000000 }).withMessage('Amount must be between 1 and 10000000'),
  body('currency').optional().isIn(['INR']).withMessage('Only INR is supported'),
  body('receipt').optional().isLength({ min: 1, max: 80 }).withMessage('Receipt is too long'),
];

const verifyPaymentValidator = [
  body('razorpay_order_id').isLength({ min: 5, max: 120 }).withMessage('Razorpay order id is required'),
  body('razorpay_payment_id').isLength({ min: 5, max: 120 }).withMessage('Razorpay payment id is required'),
  body('razorpay_signature').isHexadecimal().withMessage('Razorpay signature must be hexadecimal'),
];

module.exports = {
  createOrderValidator,
  verifyPaymentValidator,
};
