const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['flight', 'hotel', 'cab'], required: true },
  reference: { type: String, unique: true },

  // Polymorphic reference — one of these will be populated
  flight: { type: mongoose.Schema.Types.ObjectId, ref: 'Flight' },
  returnFlight: { type: mongoose.Schema.Types.ObjectId, ref: 'Flight' },
  hotel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel' },
  cab: { type: mongoose.Schema.Types.ObjectId, ref: 'Cab' },

  // Booking details
  title: { type: String, required: true },
  subtitle: { type: String },
  date: { type: Date, required: true },
  returnDate: { type: Date },

  // Passengers / Guests
  passengers: { type: Number, default: 1 },
  guestName: { type: String },
  guestEmail: { type: String },
  guestPhone: { type: String },

  // Financial
  amount: { type: Number, required: true },
  taxes: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  currency: { type: String, default: '₹' },
  paymentMethod: { type: String, enum: ['card', 'upi', 'netbanking', 'wallet', 'pay_at_property', 'cash'], default: 'card' },
  paymentStatus: { type: String, enum: ['pending', 'unpaid', 'paid', 'refunded', 'failed'], default: 'pending' },
  paymentTransactionId: { type: String },
  stripePaymentId: { type: String },
  idempotencyKey: { type: String },

  // Status
  status: { type: String, enum: ['confirmed', 'pending', 'cancelled', 'completed'], default: 'pending' },
  cancelledAt: { type: Date },
  cancelReason: { type: String },
  refundId: { type: String },
  refundAmount: { type: Number },
  refundStatus: { type: String, enum: ['none', 'pending', 'processed', 'failed'], default: 'none' },

  // Extra
  specialRequests: { type: String },
  seats: [{ type: String }], // e.g. ["1A", "1B"]
  outboundSeats: [{ type: String }],
  returnSeats: [{ type: String }],
  seatPreference: { type: String },
  cabinClass: { type: String },
  returnCabinClass: { type: String },
}, {
  timestamps: true,
});

// Generate unique reference before saving
bookingSchema.pre('save', function (next) {
  if (!this.reference) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let ref = 'FE-';
    for (let i = 0; i < 6; i++) ref += chars.charAt(Math.floor(Math.random() * chars.length));
    this.reference = ref;
  }
  next();
});

bookingSchema.index({ user: 1, status: 1 });
bookingSchema.index({ user: 1, idempotencyKey: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Booking', bookingSchema);
