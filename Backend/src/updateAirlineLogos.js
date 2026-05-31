require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Flight = require('./models/Flight');

const AIRLINE_LOGOS = {
  IndiGo: 'https://images.kiwi.com/airlines/64/6E.png',
  'Air India': 'https://images.kiwi.com/airlines/64/AI.png',
  Vistara: 'https://images.kiwi.com/airlines/64/UK.png',
  SpiceJet: 'https://images.kiwi.com/airlines/64/SG.png',
  Emirates: 'https://images.kiwi.com/airlines/64/EK.png',
  'Singapore Airlines': 'https://images.kiwi.com/airlines/64/SQ.png',
  'British Airways': 'https://images.kiwi.com/airlines/64/BA.png',
  United: 'https://images.kiwi.com/airlines/64/UA.png',
  'United Airlines': 'https://images.kiwi.com/airlines/64/UA.png'
};

const updateAirlineLogos = async () => {
  await connectDB();

  const result = await Flight.bulkWrite(
    Object.entries(AIRLINE_LOGOS).map(([airline, logo]) => ({
      updateMany: {
        filter: { airline },
        update: { $set: { airlineLogo: logo } }
      }
    })),
    { ordered: false }
  );

  console.log(`Matched flights: ${result.matchedCount}`);
  console.log(`Updated airline logos on ${result.modifiedCount} flights.`);
};

updateAirlineLogos()
  .catch(error => {
    console.error('Airline logo update failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
