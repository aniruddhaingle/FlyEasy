require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Flight = require('./models/Flight');
const { airportsList, generateAllFlights, routeFlightsPerDirection } = require('./seed');

const routeKey = (flight) => `${flight.fromCode}->${flight.toCode}`;

const ensureAllAirportFlights = async () => {
  await connectDB();

  const existingRoutes = new Set(
    (await Flight.find({}, 'fromCode toCode').lean()).map(routeKey)
  );
  const existingFlightNumbers = new Set(
    (await Flight.find({}, 'flightNumber').lean()).map(flight => flight.flightNumber)
  );

  const expectedRouteCount = airportsList.length * (airportsList.length - 1);
  const generatedFlights = generateAllFlights();
  const missingFlights = [];
  let counter = 1;

  for (const flight of generatedFlights) {
    const key = routeKey(flight);
    if (existingRoutes.has(key)) continue;

    let flightNumber;
    do {
      flightNumber = `FE-${flight.fromCode}${flight.toCode}-${String(counter).padStart(5, '0')}`;
      counter += 1;
    } while (existingFlightNumbers.has(flightNumber));

    existingFlightNumbers.add(flightNumber);
    missingFlights.push({ ...flight, flightNumber });
  }

  if (missingFlights.length > 0) {
    await Flight.insertMany(missingFlights);
  }

  const finalRouteCount = await Flight.distinct('fromCode').then(async () => {
    const routes = await Flight.find({}, 'fromCode toCode').lean();
    return new Set(routes.map(routeKey)).size;
  });

  console.log(`Airports covered: ${airportsList.length}`);
  console.log(`Expected route pairs: ${expectedRouteCount}`);
  console.log(`Route pairs now present: ${finalRouteCount}`);
  console.log(`Inserted flights: ${missingFlights.length}`);
  console.log(`Target flights per new route: ${routeFlightsPerDirection}`);
};

ensureAllAirportFlights()
  .catch(error => {
    console.error('Flight coverage seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
