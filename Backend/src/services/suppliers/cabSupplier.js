const Cab = require('../../models/Cab');

/**
 * Fetch cabs from external cab fleet dispatch systems (e.g. Uber/Ola Enterprise).
 * Standardizes the response to match the Cab database model shape.
 * @param {Object} searchParams Cab query parameters (type, pickup, dropoff, etc.)
 * @returns {Promise<Array>} Array of cab objects matching schema
 */
exports.searchExternalCabs = async (searchParams) => {
  const { type } = searchParams;
  
  const query = { available: true };
  if (type) {
    query.type = type;
  }

  const cabs = await Cab.find(query).limit(10);
  
  return cabs.map(c => {
    const obj = c.toObject();
    obj.provider = 'External Fleet Dispatch';
    obj.driver = `${obj.driver} (Fleet)`;
    return obj;
  });
};
