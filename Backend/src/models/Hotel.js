const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  city: { type: String, required: true },
  image: { type: String },
  rating: { type: Number, min: 0, max: 5, default: 4.0 },
  reviews: { type: Number, default: 0 },
  pricePerNight: { type: Number, required: true },
  currency: { type: String, default: '₹' },
  stars: { type: Number, min: 1, max: 5, default: 3 },
  amenities: [{ type: String }],
  roomTypes: [{ type: String }],
  propertyType: { type: String, enum: ['Hotel', 'Resort', 'Villa', 'Apartment', 'Homestay'], default: 'Hotel' },
  roomViews: [{ type: String }],
  dealTags: [{ type: String }],
  description: { type: String },
  available: { type: Boolean, default: true },
  totalRooms: { type: Number, default: 100 },
  availableRooms: { type: Number, default: 50 },
  checkInTime: { type: String, default: '14:00' },
  checkOutTime: { type: String, default: '11:00' },
  policies: {
    cancellation: { type: String, default: 'Free cancellation up to 24 hours before check-in' },
    pets: { type: Boolean, default: false },
    smoking: { type: Boolean, default: false },
  },
}, {
  timestamps: true,
});

hotelSchema.index({ city: 1, pricePerNight: 1 });
hotelSchema.index({ stars: 1, rating: -1 });

module.exports = mongoose.model('Hotel', hotelSchema);
