const Cab = require('../models/Cab');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { sendList, sendSuccess } = require('../utils/responses');
const { geocodeAddress, getRouteDistanceAndDuration, getSurgeDetails } = require('../utils/mapsService');
const { recordAuditLog } = require('../utils/auditLogger');

// @desc    Get available cabs
// @route   GET /api/cabs
exports.getCabs = asyncHandler(async (req, res) => {
  const { type, maxPrice, sort, pickup, dropoff } = req.query;

  if (process.env.CAB_SUPPLIER_MODE === 'external') {
    const { searchExternalCabs } = require('../services/suppliers/cabSupplier');
    const extCabs = await searchExternalCabs({ type });
    
    // Maintain high visual fidelity: dress with dynamicPricing mock if pickup and dropoff are active
    const cabsResult = (pickup && dropoff) ? extCabs.map(cab => {
      const distance = 15;
      const baseFare = cab.baseFare || 80;
      const distanceFare = (cab.pricePerKm || 15) * distance;
      const subtotal = baseFare + distanceFare;
      const taxes = Math.round(subtotal * 0.05);
      const totalFare = subtotal + taxes;
      return {
        ...cab,
        dynamicPricing: {
          distance: `${distance} km`,
          duration: '35 mins',
          baseFare,
          distanceFare,
          surgeMultiplier: 1.0,
          surgeReason: 'Normal traffic',
          surgeFare: 0,
          subtotal,
          taxes,
          totalFare,
          currency: cab.currency || '₹',
        }
      };
    }) : extCabs;

    return sendSuccess(res, (pickup && dropoff) ? {
      route: {
        pickup,
        dropoff,
        pickupCoords: [19.076, 72.877],
        dropoffCoords: [19.218, 72.978],
        distance: 15,
        duration: 35,
        routingSource: 'external'
      },
      cabs: cabsResult
    } : cabsResult);
  }

  const query = { available: true };
  if (type) query.type = type;

  const cabs = await Cab.find(query);

  if (pickup && dropoff) {
    // 1. Geocode pickup and dropoff locations (use provided coords if available)
    let pickupLoc;
    if (req.query.pickupCoords) {
      const [lat, lng] = req.query.pickupCoords.split(',').map(Number);
      pickupLoc = { lat, lng, displayName: pickup };
    } else {
      pickupLoc = await geocodeAddress(pickup);
    }

    let dropoffLoc;
    if (req.query.dropoffCoords) {
      const [lat, lng] = req.query.dropoffCoords.split(',').map(Number);
      dropoffLoc = { lat, lng, displayName: dropoff };
    } else {
      dropoffLoc = await geocodeAddress(dropoff);
    }

    // 2. Fetch routing distance & duration
    const route = await getRouteDistanceAndDuration(pickupLoc, dropoffLoc);

    // 3. Retrieve surge multipliers based on current time
    const surge = getSurgeDetails();

    // 4. Calculate dynamic pricing for each cab
    const cabsWithDynamicPricing = cabs.map(cab => {
      const distance = route.distance;
      const baseFare = cab.baseFare;
      const distanceFare = Math.round(cab.pricePerKm * distance);
      const subtotal = baseFare + distanceFare;
      
      const surgeMultiplier = surge.multiplier;
      const dynamicSubtotal = Math.round(subtotal * surgeMultiplier);
      const surgeFare = dynamicSubtotal - subtotal;
      
      const taxes = Math.round(dynamicSubtotal * 0.05); // 5% GST for cabs
      const totalFare = dynamicSubtotal + taxes;

      // Construct estimated time of arrival (randomized slightly but consistent)
      const hash = cab.name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
      const etaMins = Math.max(2, (hash % 6) + 1); // 2 to 7 mins

      return {
        _id: cab._id,
        name: cab.name,
        type: cab.type,
        image: cab.image || '🚗',
        capacity: cab.capacity,
        baseFare: cab.baseFare,
        pricePerKm: cab.pricePerKm,
        rating: cab.rating,
        driver: cab.driver,
        driverPhone: cab.driverPhone,
        licensePlate: cab.licensePlate || 'DL 3C AB 9876',
        eta: `${etaMins} mins away`,
        features: cab.features,
        available: cab.available,
        dynamicPricing: {
          distance: `${distance} km`,
          duration: `${route.duration} mins`,
          baseFare,
          distanceFare,
          surgeMultiplier,
          surgeReason: surge.reason,
          surgeFare,
          subtotal: dynamicSubtotal,
          taxes,
          totalFare,
          currency: cab.currency || '₹',
        }
      };
    });

    // Filter by maxPrice if provided
    let filteredCabs = cabsWithDynamicPricing;
    if (maxPrice) {
      filteredCabs = filteredCabs.filter(c => c.dynamicPricing.totalFare <= Number(maxPrice));
    }

    // Sort cabs by pricing or rating
    if (sort === 'rating') {
      filteredCabs.sort((a, b) => b.rating - a.rating);
    } else {
      filteredCabs.sort((a, b) => a.dynamicPricing.totalFare - b.dynamicPricing.totalFare);
    }

    return sendSuccess(res, {
      route: {
        pickup: pickupLoc.displayName,
        dropoff: dropoffLoc.displayName,
        pickupCoords: [pickupLoc.lat, pickupLoc.lng],
        dropoffCoords: [dropoffLoc.lat, dropoffLoc.lng],
        distance: route.distance,
        duration: route.duration,
        routingSource: route.source
      },
      cabs: filteredCabs
    });
  }

  // Fallback: If no pickup & dropoff queries, return normal cabs sorted by baseFare
  let sortOption = { baseFare: 1 };
  if (sort === 'rating') sortOption = { rating: -1 };
  const basicCabs = await Cab.find(query).sort(sortOption);
  sendList(res, basicCabs);
});

// @desc    Get single cab
// @route   GET /api/cabs/:id
exports.getCab = asyncHandler(async (req, res) => {
  const cab = await Cab.findById(req.params.id);
  if (!cab) throw httpError('Cab not found', 404);
  sendSuccess(res, cab);
});

// @desc    Estimate fare
// @route   POST /api/cabs/estimate
exports.estimateFare = asyncHandler(async (req, res) => {
  const { cabId, distance } = req.body;
  const cab = await Cab.findById(cabId);
  if (!cab) throw httpError('Cab not found', 404);

  const fare = cab.baseFare + (cab.pricePerKm * Number(distance));
  const taxes = Math.round(fare * 0.05);

  sendSuccess(res, {
    cab: cab.name,
    type: cab.type,
    distance: `${distance} km`,
    baseFare: cab.baseFare,
    perKmCharge: cab.pricePerKm * Number(distance),
    subtotal: fare,
    taxes,
    total: fare + taxes,
    currency: cab.currency,
    eta: cab.eta,
  });
});

// @desc    Create cab (admin)
// @route   POST /api/cabs
exports.createCab = asyncHandler(async (req, res) => {
  const cab = await Cab.create(req.body);
  await recordAuditLog(req, 'CREATE', 'Cab', cab._id, null, cab);
  sendSuccess(res, cab, 201);
});

// @desc    Update cab (admin)
// @route   PUT /api/cabs/:id
exports.updateCab = asyncHandler(async (req, res) => {
  const before = await Cab.findById(req.params.id).lean();
  const cab = await Cab.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!cab) throw httpError('Cab not found', 404);
  await recordAuditLog(req, 'UPDATE', 'Cab', cab._id, before, cab);
  sendSuccess(res, cab);
});

// @desc    Delete cab (admin)
// @route   DELETE /api/cabs/:id
exports.deleteCab = asyncHandler(async (req, res) => {
  const before = await Cab.findById(req.params.id).lean();
  const cab = await Cab.findByIdAndDelete(req.params.id);
  if (!cab) throw httpError('Cab not found', 404);
  await recordAuditLog(req, 'DELETE', 'Cab', req.params.id, before, null);
  res.json({ success: true, message: 'Cab deleted' });
});

// @desc    Get ride tracking details
// @route   GET /api/cabs/rides/:bookingId/tracking
exports.getRideTracking = asyncHandler(async (req, res) => {
  const RideTracking = require('../models/RideTracking');
  const tracking = await RideTracking.findOne({ booking: req.params.bookingId });
  if (!tracking) {
    const Booking = require('../models/Booking');
    const booking = await Booking.findById(req.params.bookingId).populate('cab');
    if (!booking) throw httpError('Booking not found', 404);
    
    const newTracking = await RideTracking.create({
      booking: booking._id,
      driver: booking.cab?.driver || 'Rajesh K.',
      pickup: booking.specialRequests || 'Selected Pickup Address',
      dropoff: 'Selected Dropoff Address',
      driverLocation: { lat: 19.076, lng: 72.877 },
      etaMinutes: 7,
      status: 'approaching'
    });
    return sendSuccess(res, newTracking);
  }
  sendSuccess(res, tracking);
});

// @desc    Update cab driver location
// @route   PUT /api/cabs/rides/:bookingId/location
exports.updateRideLocation = asyncHandler(async (req, res) => {
  const { lat, lng, etaMinutes, status } = req.body;
  const RideTracking = require('../models/RideTracking');
  const tracking = await RideTracking.findOne({ booking: req.params.bookingId });
  if (!tracking) throw httpError('Tracking details not found for this ride', 404);

  if (lat !== undefined && lng !== undefined) {
    tracking.driverLocation = { lat, lng };
  }
  if (etaMinutes !== undefined) tracking.etaMinutes = Number(etaMinutes);
  if (status) tracking.status = status;

  await tracking.save();
  sendSuccess(res, tracking);
});
