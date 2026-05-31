const Joi = require('joi');

const flightSchema = Joi.object({
  airline: Joi.string().required().max(100),
  flightNumber: Joi.string().required().max(20),
  from: Joi.string().required().max(100),
  fromCode: Joi.string().required().max(10),
  to: Joi.string().required().max(100),
  toCode: Joi.string().required().max(10),
  departureTime: Joi.string().required(),
  arrivalTime: Joi.string().required(),
  duration: Joi.string().required(),
  stops: Joi.number().integer().min(0).default(0),
  price: Joi.number().min(0),
  prices: Joi.object({
    economy: Joi.number().min(0),
    premium: Joi.number().min(0),
    business: Joi.number().min(0),
    first: Joi.number().min(0),
  }),
  currency: Joi.string().max(5).default('₹'),
  seatsAvailable: Joi.number().integer().min(0).default(60),
  amenities: Joi.array().items(Joi.string()),
  rating: Joi.number().min(0).max(5),
  status: Joi.string().valid('scheduled', 'delayed', 'cancelled'),
  airlineLogo: Joi.string().allow(''),
}).options({ stripUnknown: false });

const hotelSchema = Joi.object({
  name: Joi.string().required().max(200),
  city: Joi.string().required().max(100),
  location: Joi.string().max(200),
  stars: Joi.number().integer().min(1).max(5).required(),
  pricePerNight: Joi.number().min(0).required(),
  rating: Joi.number().min(0).max(5),
  amenities: Joi.array().items(Joi.string()),
  available: Joi.boolean().default(true),
  availableRooms: Joi.number().integer().min(0).default(10),
  image: Joi.string().allow(''),
  description: Joi.string().max(2000),
  currency: Joi.string().max(5).default('₹'),
}).options({ stripUnknown: false });

const cabSchema = Joi.object({
  name: Joi.string().required().max(100),
  type: Joi.string().valid('mini', 'sedan', 'suv', 'premium', 'auto').required(),
  baseFare: Joi.number().min(0).required(),
  pricePerKm: Joi.number().min(0).required(),
  capacity: Joi.number().integer().min(1).max(20).default(4),
  driver: Joi.string().max(100),
  driverPhone: Joi.string().max(20),
  licensePlate: Joi.string().max(20),
  rating: Joi.number().min(0).max(5),
  available: Joi.boolean().default(true),
  image: Joi.string().allow(''),
  features: Joi.array().items(Joi.string()),
  currency: Joi.string().max(5).default('₹'),
}).options({ stripUnknown: false });

const dealSchema = Joi.object({
  title: Joi.string().required().max(200),
  description: Joi.string().required().max(2000),
  category: Joi.string().valid('flight', 'hotel', 'cab', 'general').required(),
  discount: Joi.string().max(50),
  code: Joi.string().max(30),
  validUntil: Joi.date(),
  active: Joi.boolean().default(true),
  image: Joi.string().allow(''),
}).options({ stripUnknown: false });

const airportSchema = Joi.object({
  code: Joi.string().required().max(10),
  name: Joi.string().required().max(200),
  city: Joi.string().required().max(100),
  state: Joi.string().max(100),
  country: Joi.string().max(100).default('India'),
  popular: Joi.boolean().default(false),
  active: Joi.boolean().default(true),
}).options({ stripUnknown: false });

const bookingSchema = Joi.object({
  type: Joi.string().valid('flight', 'hotel', 'cab').required(),
  itemId: Joi.string().required(),
  date: Joi.date().required(),
  returnDate: Joi.date().allow(null),
  passengers: Joi.number().integer().min(1).max(9).default(1),
  guestName: Joi.string().max(100),
  guestEmail: Joi.string().email(),
  guestPhone: Joi.string().max(20),
  specialRequests: Joi.string().max(500),
  paymentMethod: Joi.string().valid('card', 'upi', 'netbanking', 'wallet', 'pay_at_property', 'cash'),
  paymentTransactionId: Joi.string(),
  cabinClass: Joi.string().valid('economy', 'premium', 'business', 'first'),
  returnCabinClass: Joi.string().valid('economy', 'premium', 'business', 'first'),
  returnFlightId: Joi.string(),
  seatPreference: Joi.string(),
  seats: Joi.array().items(Joi.string()),
  outboundSeats: Joi.array().items(Joi.string()),
  returnSeats: Joi.array().items(Joi.string()),
  idempotencyKey: Joi.string(),
  title: Joi.string().max(200),
  subtitle: Joi.string().max(200),
  amount: Joi.number().min(0),
  pickup: Joi.string().max(200),
  dropoff: Joi.string().max(200),
}).options({ stripUnknown: false });

/**
 * Express middleware factory for Joi validation
 * @param {Joi.ObjectSchema} schema
 * @param {'body'|'query'|'params'} source
 */
const validate = (schema, source = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[source], { abortEarly: false });
  if (error) {
    const messages = error.details.map(d => d.message).join('; ');
    return res.status(400).json({ success: false, message: `Validation error: ${messages}` });
  }
  req[source] = value;
  next();
};

module.exports = {
  flightSchema,
  hotelSchema,
  cabSchema,
  dealSchema,
  airportSchema,
  bookingSchema,
  validate,
};
