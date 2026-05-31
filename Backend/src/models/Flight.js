const mongoose = require('mongoose');

const flightSchema = new mongoose.Schema({
  airline: { type: String, required: true },
  airlineLogo: { type: String },
  flightNumber: { type: String, required: true, unique: true },
  from: { type: String, required: true },
  fromCode: { type: String, required: true },
  to: { type: String, required: true },
  toCode: { type: String, required: true },
  departureTime: { type: String, required: true },
  arrivalTime: { type: String, required: true },
  duration: { type: String, required: true },
  stops: { type: Number, default: 0 },
  stopCity: { type: String },
  prices: {
    economy: { type: Number, required: true },
    premium: { type: Number, required: true },
    business: { type: Number, required: true },
    first: { type: Number, required: true },
  },
  currency: { type: String, default: '₹' },
  seatsAvailable: { type: Number, required: true },
  totalSeats: { type: Number, default: 180 },
  amenities: [{ type: String }],
  rating: { type: Number, min: 0, max: 5, default: 4.0 },
  departureDate: { type: Date },
  status: { type: String, enum: ['scheduled', 'delayed', 'cancelled', 'landed'], default: 'scheduled' },
  bookedSeats: [{ type: String }], // e.g. ["1A", "3C", "11F"]
}, {
  timestamps: true,
});

// Index for search performance
flightSchema.index({ fromCode: 1, toCode: 1, departureDate: 1 });
flightSchema.index({ 'prices.economy': 1 });

module.exports = mongoose.model('Flight', flightSchema);
