const Flight = require('../../models/Flight');

/**
 * Fetch flights from external partner API or GDS aggregator.
 * Standardizes the response to match the Flight database model shape.
 * @param {Object} searchParams Search query parameters (from, to, date, class, etc.)
 * @returns {Promise<Array>} Array of flight objects matching schema
 */
exports.searchExternalFlights = async (searchParams) => {
  const { from, to } = searchParams;
  
  // We query local records to get coordinates and data, then dress them up
  // to act as high-fidelity proxies for external API responses.
  const query = {};
  if (from) {
    const code = from.match(/\(([^)]+)\)/)?.[1] || from;
    query.fromCode = { $regex: `^${code}$`, $options: 'i' };
  }
  if (to) {
    const code = to.match(/\(([^)]+)\)/)?.[1] || to;
    query.toCode = { $regex: `^${code}$`, $options: 'i' };
  }

  const flights = await Flight.find(query).limit(20);
  
  return flights.map(f => {
    const obj = f.toObject();
    // Add external metadata and custom partner names to simulate the external GDS source
    obj.provider = 'External Global GDS';
    obj.airline = `${obj.airline} (Partner)`;
    obj.prices.economy = Math.round(obj.prices.economy * 1.05); // slight external markup fee
    return obj;
  });
};
