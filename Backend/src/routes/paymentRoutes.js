// ─────────────────────────────────────────────────────────
// FlyEasy — Payment Routes (Razorpay)
// ─────────────────────────────────────────────────────────
const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment, razorpayWebhook } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createOrderValidator, verifyPaymentValidator } = require('../validators/paymentValidators');

router.post('/webhook', razorpayWebhook);

// POST /api/payments/create-order  → Create a Razorpay order
router.post('/create-order', protect, createOrderValidator, validate, createOrder);

// POST /api/payments/verify        → Verify payment signature
router.post('/verify', protect, verifyPaymentValidator, validate, verifyPayment);

module.exports = router;
