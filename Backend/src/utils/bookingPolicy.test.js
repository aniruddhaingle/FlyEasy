const { getCancellationPolicy, getCancelledPaymentStatus } = require('./bookingPolicy');

const futureDate = hours => new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();

describe('bookingPolicy', () => {
  it('blocks hotel cancellation inside 24 hours', () => {
    const policy = getCancellationPolicy({
      type: 'hotel',
      status: 'confirmed',
      date: futureDate(12),
    });

    expect(policy.allowed).toBe(false);
    expect(policy.message).toContain('24 hours');
  });

  it('allows flight cancellation outside 2 hours', () => {
    const policy = getCancellationPolicy({
      type: 'flight',
      status: 'confirmed',
      date: futureDate(3),
    });

    expect(policy.allowed).toBe(true);
  });

  it('keeps unpaid bookings unpaid when cancelled', () => {
    expect(getCancelledPaymentStatus({ paymentStatus: 'unpaid' })).toBe('unpaid');
    expect(getCancelledPaymentStatus({ paymentStatus: 'paid' })).toBe('refunded');
  });
});
