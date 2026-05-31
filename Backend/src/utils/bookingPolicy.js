const hoursUntil = date => (new Date(date).getTime() - Date.now()) / (1000 * 60 * 60);

const getCancellationPolicy = booking => {
  if (booking.status === 'cancelled') {
    return { allowed: false, message: 'Booking already cancelled' };
  }
  if (booking.status === 'completed') {
    return { allowed: false, message: 'Cannot cancel a completed booking' };
  }

  const hoursToTrip = hoursUntil(booking.date);
  if (booking.type === 'hotel' && hoursToTrip < 24) {
    return { allowed: false, message: 'Hotel bookings can be cancelled only up to 24 hours before check-in' };
  }
  if (booking.type === 'flight' && hoursToTrip < 2) {
    return { allowed: false, message: 'Flight bookings can be cancelled only up to 2 hours before departure' };
  }
  if (booking.type === 'cab' && hoursToTrip < 0) {
    return { allowed: false, message: 'Cab rides cannot be cancelled after pickup time' };
  }

  return { allowed: true };
};

const getCancelledPaymentStatus = booking => {
  if (booking.paymentStatus === 'paid') return 'refunded';
  if (booking.paymentStatus === 'refunded') return 'refunded';
  if (booking.paymentStatus === 'failed') return 'failed';
  return 'unpaid';
};

module.exports = {
  getCancellationPolicy,
  getCancelledPaymentStatus,
};
