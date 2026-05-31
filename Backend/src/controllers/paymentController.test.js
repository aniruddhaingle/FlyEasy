const crypto = require('crypto');

jest.mock('../models/Booking', () => ({
  findOneAndUpdate: jest.fn(),
}));

const Booking = require('../models/Booking');
const { razorpayWebhook } = require('./paymentController');

const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('razorpayWebhook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.RAZORPAY_WEBHOOK_SECRET = 'test_webhook_secret';
  });

  it('rejects invalid webhook signatures', async () => {
    const body = Buffer.from(JSON.stringify({ event: 'payment.captured' }));
    const req = { body, headers: { 'x-razorpay-signature': 'bad' } };
    const res = mockResponse();

    await razorpayWebhook(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(Booking.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it('marks captured payments as paid', async () => {
    const payload = {
      event: 'payment.captured',
      payload: { payment: { entity: { id: 'pay_123' } } },
    };
    const body = Buffer.from(JSON.stringify(payload));
    const signature = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(body)
      .digest('hex');
    const req = { body, headers: { 'x-razorpay-signature': signature } };
    const res = mockResponse();

    await razorpayWebhook(req, res);

    expect(Booking.findOneAndUpdate).toHaveBeenCalledWith(
      { paymentTransactionId: 'pay_123' },
      { $set: { paymentStatus: 'paid' } }
    );
    expect(res.json).toHaveBeenCalledWith({ success: true });
  });
});
