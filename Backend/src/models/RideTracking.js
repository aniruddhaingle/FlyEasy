const mongoose = require('mongoose');

const rideTrackingSchema = new mongoose.Schema({
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
  driver: { type: String, required: true },
  pickup: { type: String, required: true },
  dropoff: { type: String, required: true },
  driverLocation: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  etaMinutes: { type: Number, default: 7 },
  status: {
    type: String,
    enum: ['approaching', 'arrived', 'in_transit', 'completed'],
    default: 'approaching'
  }
}, {
  timestamps: true,
});

rideTrackingSchema.index({ booking: 1 });

module.exports = mongoose.model('RideTracking', rideTrackingSchema);
