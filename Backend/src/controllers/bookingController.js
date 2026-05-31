const Booking = require('../models/Booking');
const Flight = require('../models/Flight');
const Hotel = require('../models/Hotel');
const Cab = require('../models/Cab');
const { getCancellationPolicy, getCancelledPaymentStatus } = require('../utils/bookingPolicy');

// @desc    Create booking
// @route   POST /api/bookings
exports.createBooking = async (req, res, next) => {
  try {
    const { type, itemId, date, returnDate, passengers, guestName, guestEmail, guestPhone, specialRequests, paymentMethod, paymentTransactionId, seats, seatPreference, cabinClass, returnCabinClass, returnFlightId, outboundSeats = [], returnSeats = [], idempotencyKey } = req.body;

    if (idempotencyKey) {
      const existingBooking = await Booking.findOne({ user: req.user.id, idempotencyKey });
      if (existingBooking) {
        return res.status(200).json({ success: true, data: existingBooking, idempotent: true });
      }
    }

    let title = req.body.title || '', subtitle = req.body.subtitle || '', amount = req.body.amount || 0;

    // Look up the item and calculate price if not provided
    if (type === 'flight') {
      const flight = await Flight.findById(itemId);
      if (!flight) return res.status(404).json({ success: false, message: 'Flight not found' });
      if (flight.seatsAvailable < (passengers || 1)) {
        return res.status(400).json({ success: false, message: 'Not enough seats available' });
      }
      
      const cabinClass = req.body.cabinClass || 'economy';
      if (!title) title = `${flight.fromCode || flight.from} → ${flight.toCode || flight.to}`;
      if (!subtitle) subtitle = `${flight.airline} ${flight.flightNumber} · ${cabinClass.charAt(0).toUpperCase() + cabinClass.slice(1)}`;
      
      if (!amount) {
        const pricePerPassenger = flight.prices?.[cabinClass] || flight.prices?.economy || flight.price || 0;
        amount = pricePerPassenger * (passengers || 1);
        
        // Add return flight if provided and roundtrip
        if (returnDate && req.body.returnFlightId) {
          const returnFlight = await Flight.findById(req.body.returnFlightId);
          if (returnFlight) {
            const returnCabinClass = req.body.returnCabinClass || cabinClass;
            const returnPrice = returnFlight.prices?.[returnCabinClass] || returnFlight.prices?.economy || returnFlight.price || 0;
            amount += returnPrice * (passengers || 1);
            title = `${flight.fromCode} ⇄ ${flight.toCode}`;
            subtitle = `${flight.airline} + ${returnFlight.airline}`;
          }
        }
      }
      
      const outboundUnassignedCount = Math.max((passengers || 1) - outboundSeats.length, 0);
      if (outboundUnassignedCount > 0) {
        const updatedFlight = await Flight.findOneAndUpdate(
          { _id: itemId, seatsAvailable: { $gte: outboundUnassignedCount } },
          { $inc: { seatsAvailable: -outboundUnassignedCount } },
          { new: true }
        );
        if (!updatedFlight) return res.status(409).json({ success: false, message: 'Not enough seats available' });
      }
      
      if (returnDate && req.body.returnFlightId) {
        const returnUnassignedCount = Math.max((passengers || 1) - returnSeats.length, 0);
        if (returnUnassignedCount > 0) {
          const updatedReturnFlight = await Flight.findOneAndUpdate(
            { _id: req.body.returnFlightId, seatsAvailable: { $gte: returnUnassignedCount } },
            { $inc: { seatsAvailable: -returnUnassignedCount } },
            { new: true }
          );
          if (!updatedReturnFlight) return res.status(409).json({ success: false, message: 'Not enough return seats available' });
        }
      }
      
      req.body.flight = itemId;
    } else if (type === 'hotel') {
      const hotel = await Hotel.findOneAndUpdate(
        { _id: itemId, available: true, availableRooms: { $gte: 1 } },
        { $inc: { availableRooms: -1 } },
        { new: true }
      );
      if (!hotel) return res.status(404).json({ success: false, message: 'Hotel not found' });
      if (!title) title = hotel.name;
      if (!subtitle) subtitle = `${hotel.city} · ${hotel.stars}★`;
      if (!amount) {
        const nights = returnDate ? Math.ceil((new Date(returnDate) - new Date(date)) / (1000 * 60 * 60 * 24)) : 1;
        amount = hotel.pricePerNight * Math.max(nights, 1);
      }
      req.body.hotel = itemId;
    } else if (type === 'cab') {
      const cab = await Cab.findOneAndUpdate(
        { _id: itemId, available: true },
        { $set: { available: false } },
        { new: true }
      );
      if (!cab) return res.status(409).json({ success: false, message: 'Cab is no longer available' });
      amount = req.body.amount || cab.baseFare || 0;
      title = req.body.title || 'Cab Ride';
      subtitle = req.body.subtitle || '';
      req.body.cab = itemId;
    }

    const taxes = Math.round(amount * 0.18);
    const totalAmount = amount + taxes;
    const finalPaymentMethod = paymentMethod || 'card';
    const deferredPaymentMethods = ['pay_at_property', 'cash'];

    const booking = await Booking.create({
      user: req.user.id,
      type,
      title,
      subtitle,
      date,
      returnDate,
      passengers: passengers || 1,
      guestName: guestName || req.user.name,
      guestEmail: guestEmail || req.user.email,
      guestPhone,
      amount,
      taxes,
      totalAmount,
      paymentMethod: finalPaymentMethod,
      paymentStatus: deferredPaymentMethods.includes(finalPaymentMethod) ? 'unpaid' : 'paid',
      paymentTransactionId,
      idempotencyKey,
      status: 'confirmed',
      specialRequests,
      seats,
      outboundSeats,
      returnSeats,
      seatPreference,
      cabinClass,
      returnCabinClass,
      flight: req.body.flight,
      returnFlight: returnFlightId,
      hotel: req.body.hotel,
      cab: req.body.cab,
    });

    // Auto-create ride tracking for cab bookings
    if (type === 'cab' && booking.cab) {
      try {
        const RideTracking = require('../models/RideTracking');
        const cabDoc = await Cab.findById(booking.cab);
        await RideTracking.create({
          booking: booking._id,
          driver: cabDoc?.driver || 'Assigned Driver',
          pickup: req.body.pickup || 'Selected Pickup',
          dropoff: req.body.dropoff || 'Selected Dropoff',
          driverLocation: { lat: 19.076, lng: 72.877 },
          etaMinutes: 7,
          status: 'approaching',
        });
      } catch (trackErr) {
        console.error('RideTracking auto-create failed (non-blocking):', trackErr.message);
      }
    }

    // Add reward points and auto-upgrade tier
    const User = require('../models/User');
    const userDoc = await User.findById(req.user.id);
    userDoc.rewardPoints += Math.floor(totalAmount / 100);
    await userDoc.save(); // triggers pre-save tier calculation

    res.status(201).json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's bookings
// @route   GET /api/bookings
exports.getMyBookings = async (req, res, next) => {
  try {
    const now = new Date();

    // ── Auto-complete past bookings ──────────────────────────────
    // Any confirmed booking whose travel/stay end date (returnDate or date)
    // is before right now gets transitioned to "completed" automatically.
    await Booking.updateMany(
      {
        user: req.user.id,
        status: 'confirmed',
        $or: [
          // If there's a returnDate (round-trip / hotel checkout), use it
          { returnDate: { $exists: true, $lt: now } },
          // Otherwise use the primary date
          { returnDate: { $exists: false }, date: { $lt: now } },
        ],
      },
      { $set: { status: 'completed' } }
    );

    const { status, type, page = 1, limit = 20 } = req.query;
    const query = { user: req.user.id };
    if (status && status !== 'all') query.status = status;
    if (type) query.type = type;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Booking.countDocuments(query);
    const bookings = await Booking.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('flight returnFlight hotel cab');

    res.json({ success: true, count: bookings.length, total, data: bookings });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
exports.getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id }).populate('flight returnFlight hotel cab');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const policy = getCancellationPolicy(booking);
    if (!policy.allowed) return res.status(400).json({ success: false, message: policy.message });

    booking.status = 'cancelled';
    booking.cancelledAt = new Date();
    booking.cancelReason = req.body.reason || 'User requested cancellation';
    booking.paymentStatus = getCancelledPaymentStatus(booking);
    await booking.save();

    // Restore seats for flights
    if (booking.type === 'flight' && booking.flight) {
      await Flight.findByIdAndUpdate(booking.flight, {
        $inc: { seatsAvailable: booking.passengers },
        $pull: { bookedSeats: { $in: booking.outboundSeats || [] } },
      });
      if (booking.returnFlight) {
        await Flight.findByIdAndUpdate(booking.returnFlight, {
          $inc: { seatsAvailable: booking.passengers },
          $pull: { bookedSeats: { $in: booking.returnSeats || [] } },
        });
      }
    }
    if (booking.type === 'hotel' && booking.hotel) {
      await Hotel.findByIdAndUpdate(booking.hotel, { $inc: { availableRooms: 1 } });
    }
    if (booking.type === 'cab' && booking.cab) {
      await Cab.findByIdAndUpdate(booking.cab, { $set: { available: true } });
    }
    // Process refund if the booking was paid online
    const refundEligible = booking.paymentStatus === 'refunded' || booking.paymentStatus === 'paid';
    const onlineMethods = ['card', 'upi', 'netbanking', 'wallet'];
    if (refundEligible && onlineMethods.includes(booking.paymentMethod) && booking.paymentTransactionId) {
      try {
        const { processRefund } = require('../services/payment/refundService');
        const amountPaise = Math.round((booking.totalAmount || booking.amount) * 100);
        const result = await processRefund(booking.paymentTransactionId, amountPaise, booking.cancelReason);
        booking.refundId = result.refundId || null;
        booking.refundAmount = booking.totalAmount || booking.amount;
        booking.refundStatus = result.success ? 'processed' : 'failed';
        booking.paymentStatus = result.success ? 'refunded' : booking.paymentStatus;
        await booking.save();
      } catch (refundErr) {
        console.error('Refund processing error (non-blocking):', refundErr.message);
        booking.refundStatus = 'failed';
        await booking.save();
      }
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bookings (admin)
// @route   GET /api/bookings/admin/all
exports.getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 }).populate('user', 'name email').populate('flight returnFlight hotel cab');
    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    next(error);
  }
};

// @desc    Update booking lifecycle fields (admin)
// @route   PUT /api/bookings/admin/:id
exports.updateBookingAdmin = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    const { status, paymentStatus, paymentTransactionId, note } = req.body;

    if (status) booking.status = status;
    if (paymentStatus) booking.paymentStatus = paymentStatus;
    if (paymentTransactionId) booking.paymentTransactionId = paymentTransactionId;
    if (note) {
      const previous = booking.specialRequests ? `${booking.specialRequests} | ` : '';
      booking.specialRequests = `${previous}[Admin] ${note}`;
    }

    if (booking.status === 'cancelled' && !booking.cancelledAt) {
      booking.cancelledAt = new Date();
      booking.cancelReason = note || 'Cancelled by admin';
    }

    await booking.save();
    const populated = await Booking.findById(booking._id).populate('user', 'name email').populate('flight returnFlight hotel cab');
    res.json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin refund a booking manually
// @route   POST /api/bookings/admin/:id/refund
exports.adminRefundBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (booking.paymentStatus === 'refunded') {
      return res.status(400).json({ success: false, message: 'Booking is already refunded' });
    }

    // Call refund service
    const { processRefund } = require('../services/payment/refundService');
    const amountPaise = Math.round((booking.totalAmount || booking.amount) * 100);
    const result = await processRefund(booking.paymentTransactionId || 'pay_manual_refund', amountPaise, 'Admin manual refund');

    booking.refundId = result.refundId || null;
    booking.refundAmount = booking.totalAmount || booking.amount;
    booking.refundStatus = result.success ? 'processed' : 'failed';
    booking.paymentStatus = result.success ? 'refunded' : booking.paymentStatus;
    
    const wasAlreadyCancelled = booking.status === 'cancelled';
    if (!wasAlreadyCancelled) {
      booking.status = 'cancelled';
      booking.cancelledAt = new Date();
      booking.cancelReason = 'Admin manual refund & cancellation';
    }

    await booking.save();

    // Restore inventory if not already done
    if (!wasAlreadyCancelled) {
      if (booking.type === 'flight' && booking.flight) {
        await Flight.findByIdAndUpdate(booking.flight, {
          $inc: { seatsAvailable: booking.passengers },
          $pull: { bookedSeats: { $in: booking.outboundSeats || [] } },
        });
        if (booking.returnFlight) {
          await Flight.findByIdAndUpdate(booking.returnFlight, {
            $inc: { seatsAvailable: booking.passengers },
            $pull: { bookedSeats: { $in: booking.returnSeats || [] } },
          });
        }
      }
      if (booking.type === 'hotel' && booking.hotel) {
        await Hotel.findByIdAndUpdate(booking.hotel, { $inc: { availableRooms: 1 } });
      }
      if (booking.type === 'cab' && booking.cab) {
        await Cab.findByIdAndUpdate(booking.cab, { $set: { available: true } });
      }
    }

    const populated = await Booking.findById(booking._id).populate('user', 'name email').populate('flight returnFlight hotel cab');
    
    // Add audit log
    const { recordAuditLog } = require('../utils/auditLogger');
    await recordAuditLog(req, 'UPDATE', 'Booking', booking._id, null, populated, 'Manual admin refund initiated');

    res.json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

