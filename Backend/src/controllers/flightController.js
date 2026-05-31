const Flight = require('../models/Flight');
const { recordAuditLog } = require('../utils/auditLogger');

// @desc    Search flights
// @route   GET /api/flights
exports.searchFlights = async (req, res, next) => {
  try {
    const { from, to, date, class: flightClass, minPrice, maxPrice, stops, sort, page = 1, limit = 20 } = req.query;

    if (process.env.FLIGHT_SUPPLIER_MODE === 'external') {
      const { searchExternalFlights } = require('../services/suppliers/flightSupplier');
      const extFlights = await searchExternalFlights({ from, to, date, class: flightClass });
      return res.json({
        success: true,
        count: extFlights.length,
        total: extFlights.length,
        page: 1,
        pages: 1,
        data: extFlights,
      });
    }

    const parseLocation = (str) => {
      if (!str) return null;
      const match = str.match(/\(([^)]+)\)/);
      return match ? { code: match[1], city: str.replace(/\([^)]+\)/g, '').trim() } : { code: null, city: str.trim() };
    };

    const query = {};
    
    if (from) {
      const parsed = parseLocation(from);
      query.$or = parsed.code 
        ? [{ fromCode: { $regex: `^${parsed.code}$`, $options: 'i' } }] 
        : [{ from: { $regex: parsed.city, $options: 'i' } }, { fromCode: { $regex: parsed.city, $options: 'i' } }];
    }
    
    if (to) {
      const parsed = parseLocation(to);
      const toFilter = parsed.code 
        ? [{ toCode: { $regex: `^${parsed.code}$`, $options: 'i' } }] 
        : [{ to: { $regex: parsed.city, $options: 'i' } }, { toCode: { $regex: parsed.city, $options: 'i' } }];
      query.$and = query.$and || [];
      query.$and.push({ $or: toFilter });
    }
    if (flightClass) query.class = flightClass;
    const queryClass = flightClass ? flightClass.toLowerCase() : 'economy';
    if (minPrice || maxPrice) {
      query[`prices.${queryClass}`] = {};
      if (minPrice) query[`prices.${queryClass}`].$gte = Number(minPrice);
      if (maxPrice) query[`prices.${queryClass}`].$lte = Number(maxPrice);
    }
    if (stops !== undefined && stops !== '') query.stops = Number(stops);

    // Sort
    let sortOption = { [`prices.${queryClass}`]: 1 };
    if (sort === 'rating') sortOption = { rating: -1 };
    if (sort === 'departure') sortOption = { departureTime: 1 };

    const skip = (Number(page) - 1) * Number(limit);
    let total = await Flight.countDocuments(query);
    let flights = await Flight.find(query).sort(sortOption).skip(skip).limit(Number(limit));

    // If no direct flights, search for single-stop connections
    if (flights.length === 0 && from && to) {
      // Get all flights from 'from'
      const fromQuery = { ...query };
      delete fromQuery.$and; // remove 'to' from the original query
      const flightsFromOrigin = await Flight.find(fromQuery);

      // Get all flights to 'to'
      const toQuery = { ...query };
      delete toQuery.$or; // remove 'from' from the original query
      const flightsToDest = await Flight.find(toQuery);

      const connections = [];
      const seenConnections = new Set();

      for (const f1 of flightsFromOrigin) {
        for (const f2 of flightsToDest) {
          // Check if there is a match at the layover city
          if (f1.toCode === f2.fromCode || f1.to.toLowerCase() === f2.from.toLowerCase()) {
            
            // Basic sanity check to ensure the connection makes logical sense 
            // In a real app we'd compare dates and times. Here we just rely on matching cities.
            const uniqueKey = `${f1._id}_${f2._id}`;
            if (!seenConnections.has(uniqueKey)) {
              seenConnections.add(uniqueKey);
              connections.push({
                _id: f1._id + '_' + f2._id,
                airline: f1.airline === f2.airline ? f1.airline : 'Multiple Airlines',
                airlineLogo: f1.airlineLogo,
                flightNumber: `${f1.flightNumber} / ${f2.flightNumber}`,
                from: f1.from,
                fromCode: f1.fromCode,
                to: f2.to,
                toCode: f2.toCode,
                departureTime: f1.departureTime,
                arrivalTime: f2.arrivalTime,
                duration: `${parseInt(f1.duration) + parseInt(f2.duration) + 2}h (Conn.)`, // Rough duration
                stops: 1,
                stopCity: f1.to,
                price: (f1.prices?.[queryClass] || f1.price || 0) + (f2.prices?.[queryClass] || f2.price || 0),
                prices: {
                  economy: (f1.prices?.economy || 0) + (f2.prices?.economy || 0),
                  premium: (f1.prices?.premium || 0) + (f2.prices?.premium || 0),
                  business: (f1.prices?.business || 0) + (f2.prices?.business || 0),
                  first: (f1.prices?.first || 0) + (f2.prices?.first || 0),
                },
                currency: f1.currency,
                class: f1.class,
                seatsAvailable: Math.min(f1.seatsAvailable, f2.seatsAvailable),
                amenities: f1.amenities,
                rating: Number(((f1.rating + f2.rating) / 2).toFixed(1)),
                status: 'scheduled'
              });
            }
          }
        }
      }

      if (connections.length > 0) {
        // Sort connections natively
        if (sortOption.price) {
          connections.sort((a, b) => a.price - b.price);
        } else if (sortOption.rating) {
          connections.sort((a, b) => b.rating - a.rating);
        }
        
        total = connections.length;
        flights = connections.slice(skip, skip + Number(limit));
      }
    }

    res.json({
      success: true,
      count: flights.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)) || 1,
      data: flights,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single flight
// @route   GET /api/flights/:id
exports.getFlight = async (req, res, next) => {
  try {
    const flight = await Flight.findById(req.params.id);
    if (!flight) return res.status(404).json({ success: false, message: 'Flight not found' });
    res.json({ success: true, data: flight });
  } catch (error) {
    next(error);
  }
};

// @desc    Create flight (admin)
// @route   POST /api/flights
exports.createFlight = async (req, res, next) => {
  try {
    const flight = await Flight.create(req.body);
    await recordAuditLog(req, 'CREATE', 'Flight', flight._id, null, flight);
    res.status(201).json({ success: true, data: flight });
  } catch (error) {
    next(error);
  }
};

// @desc    Update flight (admin)
// @route   PUT /api/flights/:id
exports.updateFlight = async (req, res, next) => {
  try {
    const before = await Flight.findById(req.params.id).lean();
    const flight = await Flight.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!flight) return res.status(404).json({ success: false, message: 'Flight not found' });
    await recordAuditLog(req, 'UPDATE', 'Flight', flight._id, before, flight);
    res.json({ success: true, data: flight });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete flight (admin)
// @route   DELETE /api/flights/:id
exports.deleteFlight = async (req, res, next) => {
  try {
    const before = await Flight.findById(req.params.id).lean();
    const flight = await Flight.findByIdAndDelete(req.params.id);
    if (!flight) return res.status(404).json({ success: false, message: 'Flight not found' });
    await recordAuditLog(req, 'DELETE', 'Flight', req.params.id, before, null);
    res.json({ success: true, message: 'Flight deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get booked seats for a flight
// @route   GET /api/flights/:id/seats
exports.getBookedSeats = async (req, res, next) => {
  try {
    const flight = await Flight.findById(req.params.id).select('bookedSeats');
    if (!flight) return res.status(404).json({ success: false, message: 'Flight not found' });
    res.json({ success: true, data: flight.bookedSeats || [] });
  } catch (error) {
    next(error);
  }
};

// @desc    Reserve seats atomically (race-condition safe)
// @route   POST /api/flights/:id/seats/reserve
// Uses MongoDB's findOneAndUpdate with $addToSet + a condition check
// to ensure no two users can book the same seat simultaneously.
exports.reserveSeats = async (req, res, next) => {
  try {
    const { seatIds } = req.body; // e.g. ["1A", "3C"]
    if (!seatIds || !Array.isArray(seatIds) || seatIds.length === 0) {
      return res.status(400).json({ success: false, message: 'seatIds array is required' });
    }

    // Atomic operation: only update if NONE of the requested seats are already booked
    // This prevents race conditions — if two users click the same seat at the same time,
    // only the first one's update will match the condition.
    const flight = await Flight.findOneAndUpdate(
      {
        _id: req.params.id,
        bookedSeats: { $nin: seatIds } // ONLY match if none of seatIds are in bookedSeats
      },
      {
        $addToSet: { bookedSeats: { $each: seatIds } }, // atomically add all seats
        $inc: { seatsAvailable: -seatIds.length }
      },
      { new: true }
    );

    if (!flight) {
      // Either flight not found or one of the seats is already booked
      const existing = await Flight.findById(req.params.id).select('bookedSeats');
      if (!existing) return res.status(404).json({ success: false, message: 'Flight not found' });

      const conflicting = seatIds.filter(s => existing.bookedSeats.includes(s));
      return res.status(409).json({
        success: false,
        message: `Seat(s) ${conflicting.join(', ')} already booked by another passenger. Please choose different seats.`,
        conflictingSeats: conflicting,
        bookedSeats: existing.bookedSeats,
      });
    }

    res.json({ success: true, message: 'Seats reserved successfully', data: { bookedSeats: flight.bookedSeats } });
  } catch (error) {
    next(error);
  }
};
