// ─────────────────────────────────────────────────────────
// FlyEasy — Razorpay Refund Service
// ─────────────────────────────────────────────────────────

let razorpayInstance = null;

const getRazorpay = () => {
  if (!razorpayInstance) {
    const Razorpay = require('razorpay');
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayInstance;
};

/**
 * Process a refund through Razorpay.
 * Falls back to a simulated refund when credentials are missing or in test mode.
 *
 * @param {string} paymentId - Razorpay payment ID (pay_xxx)
 * @param {number} amountInPaise - Amount to refund in paise (e.g. 50000 = ₹500)
 * @param {string} [reason] - Optional reason for the refund
 * @returns {Object} { success, refundId, status, simulated }
 */
const processRefund = async (paymentId, amountInPaise, reason = 'Customer cancellation') => {
  // If no real credentials, simulate
  if (
    !process.env.RAZORPAY_KEY_ID ||
    process.env.RAZORPAY_KEY_ID === 'rzp_test_placeholder' ||
    !paymentId
  ) {
    console.log(`[RefundService] Simulated refund: paymentId=${paymentId}, amount=${amountInPaise} paise, reason=${reason}`);
    return {
      success: true,
      refundId: `rfnd_sim_${Date.now()}`,
      status: 'processed',
      simulated: true,
    };
  }

  try {
    const razorpay = getRazorpay();
    const refund = await razorpay.payments.refund(paymentId, {
      amount: amountInPaise,
      speed: 'normal', // 'optimum' for instant refunds if enabled
      notes: { reason },
    });

    return {
      success: true,
      refundId: refund.id,
      status: refund.status, // 'processed' | 'pending'
      simulated: false,
    };
  } catch (error) {
    console.error('[RefundService] Razorpay refund failed:', error?.error || error.message);
    return {
      success: false,
      error: error?.error?.description || error.message || 'Refund failed',
      simulated: false,
    };
  }
};

module.exports = { processRefund };
