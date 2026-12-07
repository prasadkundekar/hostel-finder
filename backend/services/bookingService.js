import Booking from '../models/Booking.js';
import Hostel from '../models/Hostel.js';
import Notification from '../models/Notification.js';
import ApiError from '../utils/apiError.js';

export const createBooking = async (userId, { hostelId, roomType, checkIn, checkOut, guests = 1, specialRequests }) => {
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  if (Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime())) {
    throw new ApiError(400, 'Invalid check-in or check-out date');
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (checkInDate < today) {
    throw new ApiError(400, 'Check-in date cannot be in the past');
  }
  if (checkOutDate <= checkInDate) {
    throw new ApiError(400, 'Check-out date must be after check-in date');
  }

  const hostel = await Hostel.findById(hostelId);
  if (!hostel) {
    throw new ApiError(404, 'Hostel not found');
  }
  if (hostel.status !== 'active') {
    throw new ApiError(400, 'This hostel is not currently accepting bookings');
  }

  const room = hostel.roomTypes.find((r) => r.type === roomType);
  if (!room) {
    throw new ApiError(400, 'Room type not available');
  }
  if (guests < 1 || guests > room.capacity) {
    throw new ApiError(400, `Guests for ${roomType} room must be between 1 and ${room.capacity}`);
  }

  const months = Math.max(1, Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24 * 30)));
  const totalPrice = room.price * months;

  // Atomically reserve one room if available >= 1
  const updatedHostel = await Hostel.findOneAndUpdate(
    {
      _id: hostelId,
      status: 'active',
      roomTypes: { $elemMatch: { type: roomType, available: { $gte: 1 } } },
    },
    {
      $inc: {
        'roomTypes.$.available': -1,
        occupiedBeds: guests,
      },
    },
    { new: true }
  );

  if (!updatedHostel) {
    throw new ApiError(400, 'No rooms available for this type');
  }

  let booking;
  try {
    booking = await Booking.create({
      user: userId,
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
  } catch (err) {
    // Roll back room inventory if booking creation fails
    await Hostel.findOneAndUpdate(
      { _id: hostelId, 'roomTypes.type': roomType },
      {
        $inc: {
          'roomTypes.$.available': 1,
          occupiedBeds: -guests,
        },
      }
    );
    throw err;
  }

  await Notification.create({
    user: userId,
    type: 'booking_confirmed',
    title: 'Booking Confirmed!',
    message: `Your booking at ${hostel.name} has been confirmed.`,
    data: { bookingId: booking._id, hostelId },
  });

  return Booking.findById(booking._id)
    .populate('hostel', 'name images address')
    .populate('user', 'name email');
};

export const getUserBookings = async (userId) => {
  return Booking.find({ user: userId })
    .populate('hostel', 'name images address rating')
    .sort('-createdAt');
};

export const getBookingById = async (user, bookingId) => {
  const booking = await Booking.findById(bookingId)
    .populate('hostel', 'name images address contactPhone contactEmail owner')
    .populate('user', 'name email phone');

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  const isBookingUser = booking.user._id.toString() === user._id.toString();
  const isHostelOwner = booking.hostel?.owner?.toString() === user._id.toString();
  if (!isBookingUser && !isHostelOwner && user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized');
  }

  return booking;
};

export const cancelBooking = async (user, bookingId) => {
  const existing = await Booking.findById(bookingId);
  if (!existing) {
    throw new ApiError(404, 'Booking not found');
  }

  if (existing.user.toString() !== user._id.toString() && user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized');
  }

  if (existing.status === 'cancelled') {
    throw new ApiError(400, 'Booking is already cancelled');
  }
  if (existing.status === 'completed') {
    throw new ApiError(400, 'Completed bookings cannot be cancelled');
  }

  // Atomic transition prevents concurrent double cancellation and double inventory restoration
  const booking = await Booking.findOneAndUpdate(
    { _id: bookingId, status: { $in: ['pending', 'confirmed'] } },
    { $set: { status: 'cancelled', paymentStatus: 'refunded' } },
    { new: true }
  );

  if (!booking) {
    throw new ApiError(400, 'Booking cannot be cancelled in its current state');
  }

  await Hostel.findOneAndUpdate(
    { _id: booking.hostel, 'roomTypes.type': booking.roomType },
    {
      $inc: {
        'roomTypes.$.available': 1,
        occupiedBeds: -booking.guests,
      },
    }
  );
  await Hostel.updateOne(
    { _id: booking.hostel, occupiedBeds: { $lt: 0 } },
    { $set: { occupiedBeds: 0 } }
  );

  await Notification.create({
    user: booking.user,
    type: 'booking_cancelled',
    title: 'Booking Cancelled',
    message: 'Your booking has been cancelled. Refund will be processed.',
    data: { bookingId: booking._id },
  });

  return booking;
};

export const adminGetAllBookings = async ({ page = 1, limit = 20, status }) => {
  const boundedLimit = Math.min(Number(limit) || 20, 100);
  const currentPage = Number(page) || 1;
  const query = {};
  if (status) query.status = status;

  const skip = (currentPage - 1) * boundedLimit;
  const [total, bookings] = await Promise.all([
    Booking.countDocuments(query),
    Booking.find(query)
      .populate('hostel', 'name address')
      .populate('user', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(boundedLimit),
  ]);

  return {
    count: bookings.length,
    total,
    totalPages: Math.ceil(total / boundedLimit),
    currentPage,
    bookings,
  };
};

export const getBookingStats = async () => {
  const [totalBookings, confirmedBookings, cancelledBookings, totalRevenue] = await Promise.all([
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'confirmed' }),
    Booking.countDocuments({ status: 'cancelled' }),
    Booking.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
  ]);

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

  return {
    totalBookings,
    confirmedBookings,
    cancelledBookings,
    totalRevenue: totalRevenue[0]?.total || 0,
    monthlyRevenue,
  };
};

