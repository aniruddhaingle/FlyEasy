const { cancelBooking, adminRefundBooking } = require('./bookingController');
const Booking = require('../models/Booking');
const Flight = require('../models/Flight');
const Hotel = require('../models/Hotel');
const Cab = require('../models/Cab');
const { processRefund } = require('../services/payment/refundService');
const { recordAuditLog } = require('../utils/auditLogger');

jest.mock('../models/Booking');
jest.mock('../models/Flight');
jest.mock('../models/Hotel');
jest.mock('../models/Cab');
jest.mock('../services/payment/refundService', () => ({
  processRefund: jest.fn(),
}));
jest.mock('../utils/auditLogger', () => ({
  recordAuditLog: jest.fn(),
}));

const mockResponse = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('Booking Controller Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('cancelBooking', () => {
    it('successfully cancels a paid flight and triggers a refund', async () => {
      const mockBooking = {
        _id: 'b123',
        user: 'u123',
        type: 'flight',
        flight: 'f123',
        passengers: 2,
        outboundSeats: ['1A', '1B'],
        amount: 8000,
        taxes: 1440,
        totalAmount: 9440,
        paymentMethod: 'card',
        paymentStatus: 'paid',
        paymentTransactionId: 'pay_txn_123',
        status: 'confirmed',
        save: jest.fn().mockResolvedValue(true),
      };

      Booking.findOne.mockResolvedValue(mockBooking);
      processRefund.mockResolvedValue({ success: true, refundId: 'rfnd_123' });

      const req = {
        params: { id: 'b123' },
        user: { id: 'u123' },
        body: { reason: 'Change of plans' },
      };
      const res = mockResponse();
      const next = jest.fn();

      await cancelBooking(req, res, next);

      expect(Booking.findOne).toHaveBeenCalledWith({ _id: 'b123', user: 'u123' });
      expect(mockBooking.status).toBe('cancelled');
      expect(mockBooking.refundStatus).toBe('processed');
      expect(mockBooking.paymentStatus).toBe('refunded');
      expect(mockBooking.refundAmount).toBe(9440);

      // Verify flight seats are restored
      expect(Flight.findByIdAndUpdate).toHaveBeenCalledWith('f123', {
        $inc: { seatsAvailable: 2 },
        $pull: { bookedSeats: { $in: ['1A', '1B'] } },
      });

      // Verify refund service is called
      expect(processRefund).toHaveBeenCalledWith('pay_txn_123', 944000, 'Change of plans');
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
      }));
    });

    it('cancels unpaid hotel booking and restores rooms without refund', async () => {
      const mockBooking = {
        _id: 'b456',
        user: 'u123',
        type: 'hotel',
        hotel: 'h123',
        amount: 5000,
        taxes: 900,
        totalAmount: 5900,
        paymentMethod: 'pay_at_property',
        paymentStatus: 'unpaid',
        status: 'confirmed',
        save: jest.fn().mockResolvedValue(true),
      };

      Booking.findOne.mockResolvedValue(mockBooking);

      const req = {
        params: { id: 'b456' },
        user: { id: 'u123' },
        body: { reason: 'Illness' },
      };
      const res = mockResponse();
      const next = jest.fn();

      await cancelBooking(req, res, next);

      expect(mockBooking.status).toBe('cancelled');
      expect(mockBooking.paymentStatus).toBe('unpaid');
      expect(processRefund).not.toHaveBeenCalled();

      // Verify hotel available rooms are incremented
      expect(Hotel.findByIdAndUpdate).toHaveBeenCalledWith('h123', {
        $inc: { availableRooms: 1 },
      });
      expect(res.json).toHaveBeenCalled();
    });
  });

  describe('adminRefundBooking', () => {
    it('allows an admin to manually refund a booking and log the audit trail', async () => {
      const mockBooking = {
        _id: 'b789',
        type: 'cab',
        cab: 'c123',
        amount: 1500,
        taxes: 75,
        totalAmount: 1575,
        paymentMethod: 'upi',
        paymentStatus: 'paid',
        paymentTransactionId: 'pay_upi_123',
        status: 'confirmed',
        save: jest.fn().mockResolvedValue(true),
        populate: jest.fn().mockReturnThis(),
      };

      Booking.findById.mockImplementation((id) => {
        if (id === 'b789') {
          return mockBooking;
        }
        
        // This handles the populated call: Booking.findById(booking._id).populate(...).populate(...)
        const chain = {
          populate: jest.fn().mockReturnThis(),
        };
        chain.then = (resolve) => resolve(mockBooking);
        return chain;
      });

      processRefund.mockResolvedValue({ success: true, refundId: 'rfnd_manual_123' });

      const req = {
        params: { id: 'b789' },
        user: { _id: 'admin123', role: 'admin' },
      };
      const res = mockResponse();
      const next = jest.fn();

      await adminRefundBooking(req, res, next);

      expect(Booking.findById).toHaveBeenCalledWith('b789');
      expect(mockBooking.paymentStatus).toBe('refunded');
      expect(mockBooking.status).toBe('cancelled');
      
      // Verify cab available is set to true
      expect(Cab.findByIdAndUpdate).toHaveBeenCalledWith('c123', {
        $set: { available: true },
      });

      // Verify audit log was recorded
      expect(recordAuditLog).toHaveBeenCalledWith(req, 'UPDATE', 'Booking', 'b789', null, expect.any(Object), 'Manual admin refund initiated');
      expect(res.json).toHaveBeenCalled();
    });
  });
});
