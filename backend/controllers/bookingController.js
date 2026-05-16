import Booking from '../models/Booking.js';
import Hostel from '../models/Hostel.js';
import Notification from '../models/Notification.js';
import ApiError from '../utils/apiError.js';

// @desc    Create booking
// @route   POST /api/bookings
export const createBooking = async (req, res, next) => {
  try {
    const { hostelId, roomType, checkIn, checkOut, guests, specialRequests } = req.body;

    const hostel = await Hostel.findById(hostelId);
    if (!hostel) {
      throw new ApiError(404, 'Hostel not found');
    }

    // Find the room type and check availability
    const room = hostel.roomTypes.find((r) => r.type === roomType);
    if (!room) {
      throw new ApiError(400, 'Room type not available');
    }
    if (room.available <= 0) {
      throw new ApiError(400, 'No rooms available for this type');
    }

    // Calculate total price (price per month * number of months)
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const months = Math.max(1, Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24 * 30)));
    const totalPrice = room.price * months;

    const booking = await Booking.create({
      user: req.user._id,
      hostel: hostelId,
      roomType,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      guests,
      totalPrice,
      specialRequests,
      status: 'confirmed',
      paymentStatus: 'paid',
    });

    // Update room availability
    room.available -= 1;
    hostel.occupiedBeds += guests;
    await hostel.save();

    // Create notification
    await Notification.create({
      user: req.user._id,
      type: 'booking_confirmed',
      title: 'Booking Confirmed!',
      message: `Your booking at ${hostel.name} has been confirmed.`,
      data: { bookingId: booking._id, hostelId },
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('hostel', 'name images address')
      .populate('user', 'name email');

    res.status(201).json({ success: true, booking: populatedBooking });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my bookings
// @route   GET /api/bookings/my
export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('hostel', 'name images address rating')
      .sort('-createdAt');

    res.json({ success: true, bookings });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
export const getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('hostel', 'name images address contactPhone contactEmail')
      .populate('user', 'name email phone');

    if (!booking) {
      throw new ApiError(404, 'Booking not found');
    }

    // Only the user or admin can view
    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new ApiError(403, 'Not authorized');
    }

    res.json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      throw new ApiError(404, 'Booking not found');
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new ApiError(403, 'Not authorized');
    }

    if (booking.status === 'cancelled') {
      throw new ApiError(400, 'Booking is already cancelled');
    }

    booking.status = 'cancelled';
    booking.paymentStatus = 'refunded';
    await booking.save();

    // Restore room availability
    const hostel = await Hostel.findById(booking.hostel);
    if (hostel) {
      const room = hostel.roomTypes.find((r) => r.type === booking.roomType);
      if (room) room.available += 1;
      hostel.occupiedBeds = Math.max(0, hostel.occupiedBeds - booking.guests);
      await hostel.save();
    }

    // Create notification
    await Notification.create({
      user: req.user._id,
      type: 'booking_cancelled',
      title: 'Booking Cancelled',
      message: `Your booking has been cancelled. Refund will be processed.`,
      data: { bookingId: booking._id },
    });

    res.json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bookings (admin)
// @route   GET /api/bookings
export const getAllBookings = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = {};
    if (status) query.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Booking.countDocuments(query);

    const bookings = await Booking.find(query)
      .populate('hostel', 'name address')
      .populate('user', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      count: bookings.length,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get booking stats (admin)
// @route   GET /api/bookings/stats
export const getBookingStats = async (req, res, next) => {
  try {
    const totalBookings = await Booking.countDocuments();
    const confirmedBookings = await Booking.countDocuments({ status: 'confirmed' });
    const cancelledBookings = await Booking.countDocuments({ status: 'cancelled' });
    const totalRevenue = await Booking.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]);

    // Monthly revenue for last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Booking.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo }, paymentStatus: 'paid' } },
      {
        $group: {
          _id: { $month: '$createdAt' },
          revenue: { $sum: '$totalPrice' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      stats: {
        totalBookings,
        confirmedBookings,
        cancelledBookings,
        totalRevenue: totalRevenue[0]?.total || 0,
        monthlyRevenue,
      },
    });
  } catch (error) {
    next(error);
  }
};
