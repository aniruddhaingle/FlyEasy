const express = require('express');

const authRoutes = require('./authRoutes');
const flightRoutes = require('./flightRoutes');
const hotelRoutes = require('./hotelRoutes');
const cabRoutes = require('./cabRoutes');
const bookingRoutes = require('./bookingRoutes');
const paymentRoutes = require('./paymentRoutes');
const aiRoutes = require('./aiRoutes');
const dealRoutes = require('./dealRoutes');
const airportRoutes = require('./airportRoutes');
const auditLogRoutes = require('./auditLogRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/flights', flightRoutes);
router.use('/hotels', hotelRoutes);
router.use('/cabs', cabRoutes);
router.use('/bookings', bookingRoutes);
router.use('/payments', paymentRoutes);
router.use('/ai', aiRoutes);
router.use('/deals', dealRoutes);
router.use('/airports', airportRoutes);
router.use('/audit-logs', auditLogRoutes);

module.exports = router;

