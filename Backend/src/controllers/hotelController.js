const Hotel = require('../models/Hotel');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { sendList, sendSuccess } = require('../utils/responses');
const { recordAuditLog } = require('../utils/auditLogger');

// @desc    Search hotels
// @route   GET /api/hotels
exports.searchHotels = asyncHandler(async (req, res) => {
  const { city, stars, maxPrice, minRating, sort, page = 1, limit = 20 } = req.query;

  if (process.env.HOTEL_SUPPLIER_MODE === 'external') {
    const { searchExternalHotels } = require('../services/suppliers/hotelSupplier');
    const extHotels = await searchExternalHotels({ city });
    return sendList(res, extHotels, {
      total: extHotels.length,
      page: 1,
      pages: 1,
    });
  }

  const query = { available: true };
  if (city) query.$or = [
    { city: { $regex: city, $options: 'i' } },
    { name: { $regex: city, $options: 'i' } },
    { location: { $regex: city, $options: 'i' } },
  ];
  if (stars) query.stars = { $gte: Number(stars) };
  if (maxPrice) query.pricePerNight = { $lte: Number(maxPrice) };
  if (minRating) query.rating = { $gte: Number(minRating) };

  let sortOption = { pricePerNight: 1 };
  if (sort === 'rating') sortOption = { rating: -1 };
  if (sort === 'stars') sortOption = { stars: -1 };
  if (sort === 'price-desc') sortOption = { pricePerNight: -1 };

  const pageNumber = Number(page);
  const limitNumber = Number(limit);
  const skip = (pageNumber - 1) * limitNumber;
  const total = await Hotel.countDocuments(query);
  const hotels = await Hotel.find(query).sort(sortOption).skip(skip).limit(limitNumber);

  sendList(res, hotels, {
    total,
    page: pageNumber,
    pages: Math.ceil(total / limitNumber),
  });
});

// @desc    Get single hotel
// @route   GET /api/hotels/:id
exports.getHotel = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);
  if (!hotel) throw httpError('Hotel not found', 404);
  sendSuccess(res, hotel);
});

// @desc    Create hotel (admin)
// @route   POST /api/hotels
exports.createHotel = asyncHandler(async (req, res) => {
  const hotel = await Hotel.create(req.body);
  await recordAuditLog(req, 'CREATE', 'Hotel', hotel._id, null, hotel);
  sendSuccess(res, hotel, 201);
});

// @desc    Update hotel (admin)
// @route   PUT /api/hotels/:id
exports.updateHotel = asyncHandler(async (req, res) => {
  const before = await Hotel.findById(req.params.id).lean();
  const hotel = await Hotel.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!hotel) throw httpError('Hotel not found', 404);
  await recordAuditLog(req, 'UPDATE', 'Hotel', hotel._id, before, hotel);
  sendSuccess(res, hotel);
});

// @desc    Delete hotel (admin)
// @route   DELETE /api/hotels/:id
exports.deleteHotel = asyncHandler(async (req, res) => {
  const before = await Hotel.findById(req.params.id).lean();
  const hotel = await Hotel.findByIdAndDelete(req.params.id);
  if (!hotel) throw httpError('Hotel not found', 404);
  await recordAuditLog(req, 'DELETE', 'Hotel', req.params.id, before, null);
  res.json({ success: true, message: 'Hotel deleted' });
});
