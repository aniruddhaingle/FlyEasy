const mongoose = require('mongoose');
require('dotenv').config();
const Flight = require('./src/models/Flight');

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const fromQuery = { $or: [{ from: /Pune/i }, { fromCode: /Pune/i }] };
  const flightsFromOrigin = await Flight.find(fromQuery);
  console.log('From Origin:', flightsFromOrigin.length);

  const toQuery = { $and: [{ $or: [{ to: /Mumbai/i }, { toCode: /Mumbai/i }] }] };
  const flightsToDest = await Flight.find(toQuery);
  console.log('To Dest:', flightsToDest.length);

  console.log('Matches:');
  for (const f1 of flightsFromOrigin) {
    for (const f2 of flightsToDest) {
      if (f1.toCode === f2.fromCode || f1.to.toLowerCase() === f2.from.toLowerCase()) {
        console.log(`Found: ${f1.from} -> ${f1.to} -> ${f2.to}`);
      }
    }
  }

  process.exit(0);
});
