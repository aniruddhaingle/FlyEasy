const env = require('../config/env');

const apiDocs = {
  name: 'FlyEasy API',
  version: env.apiVersion,
  description: 'Travel booking platform API',
  endpoints: {
    health: 'GET /api/health',
    auth: {
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      me: 'GET /api/auth/me',
      profile: 'PUT /api/auth/profile',
      logout: 'POST /api/auth/logout',
    },
    flights: {
      search: 'GET /api/flights',
      getOne: 'GET /api/flights/:id',
      bookedSeats: 'GET /api/flights/:id/seats',
      reserveSeats: 'POST /api/flights/:id/seats/reserve',
    },
    hotels: {
      search: 'GET /api/hotels',
      getOne: 'GET /api/hotels/:id',
    },
    cabs: {
      list: 'GET /api/cabs',
      getOne: 'GET /api/cabs/:id',
      estimate: 'POST /api/cabs/estimate',
    },
    bookings: {
      create: 'POST /api/bookings',
      myBookings: 'GET /api/bookings',
      getOne: 'GET /api/bookings/:id',
      cancel: 'PUT /api/bookings/:id/cancel',
    },
    payments: {
      createOrder: 'POST /api/payments/create-order',
      verify: 'POST /api/payments/verify',
    },
    ai: {
      chat: 'POST /api/ai/chat',
    },
    deals: {
      list: 'GET /api/deals',
      getOne: 'GET /api/deals/:id',
    },
  },
};

module.exports = apiDocs;
