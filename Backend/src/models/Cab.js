const mongoose = require('mongoose');

const cabSchema = new mongoose.Schema({
  type: { type: String, enum: ['Mini', 'Sedan', 'SUV', 'Luxury', 'Auto', 'Bike'], required: true },
  name: { type: String, required: true },
  image: { type: String, default: '🚗' },
  capacity: { type: Number, required: true },
  pricePerKm: { type: Number, required: true },
  baseFare: { type: Number, required: true },
  currency: { type: String, default: '₹' },
  rating: { type: Number, min: 0, max: 5, default: 4.0 },
  driver: { type: String, required: true },
  driverPhone: { type: String },
  licensePlate: { type: String },
  eta: { type: String, default: '5 min' },
  features: [{ type: String }],
  available: { type: Boolean, default: true },
  currentLocation: {
    lat: { type: Number },
    lng: { type: Number },
  },
}, {
  timestamps: true,
});

cabSchema.index({ type: 1, available: 1 });

module.exports = mongoose.model('Cab', cabSchema);
