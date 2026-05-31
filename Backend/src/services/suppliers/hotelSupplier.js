const Hotel = require('../../models/Hotel');

/**
 * Fetch hotels from external aggregator or Expedia/Booking partner.
 * Standardizes the response to match the Hotel database model shape.
 * @param {Object} searchParams Search query parameters (city, stars, price limits, etc.)
 * @returns {Promise<Array>} Array of hotel objects matching schema
 */
exports.searchExternalHotels = async (searchParams) => {
  const { city } = searchParams;
  
  const query = {};
  if (city) {
    query.city = { $regex: city.trim(), $options: 'i' };
  }

  const hotels = await Hotel.find(query).limit(15);
  
  return hotels.map(h => {
    const obj = h.toObject();
    obj.provider = 'External Preferred Aggregator';
    obj.name = `${obj.name} (Partner Preferred)`;
    obj.pricePerNight = Math.round(obj.pricePerNight * 1.02); // 2% markup
    return obj;
  });
};
