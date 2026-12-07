import Review from '../models/Review.js';
import Hostel from '../models/Hostel.js';
import Booking from '../models/Booking.js';
import ApiError from '../utils/apiError.js';

export const createReview = async (user, hostelId, { rating, title, comment }) => {
  const hostel = await Hostel.findById(hostelId);
  if (!hostel) {
    throw new ApiError(404, 'Hostel not found');
  }
  if (hostel.status !== 'active') {
    throw new ApiError(400, 'Cannot review an inactive hostel');
  }

  if (hostel.owner.toString() === user._id.toString()) {
    throw new ApiError(403, 'Property owners cannot review their own hostel');
  }

  const eligibleBooking = await Booking.exists({
    user: user._id,
    hostel: hostelId,
    status: { $in: ['confirmed', 'completed'] },
  });
  if (!eligibleBooking) {
    throw new ApiError(403, 'Only students with a confirmed or completed booking at this hostel can leave a review');
  }

  const existingReview = await Review.findOne({ user: user._id, hostel: hostelId });
  if (existingReview) {
    throw new ApiError(409, 'You have already reviewed this hostel');
  }

  const review = await Review.create({
    user: user._id,
    hostel: hostelId,
    rating,
    title,
    comment,
  });

  return Review.findById(review._id).populate('user', 'name avatar');
};

export const getHostelReviews = async (hostelId, { page = 1, limit = 10 }) => {
  const boundedLimit = Math.min(Number(limit) || 10, 50);
  const currentPage = Number(page) || 1;
  const skip = (currentPage - 1) * boundedLimit;

  const [total, reviews] = await Promise.all([
    Review.countDocuments({ hostel: hostelId }),
    Review.find({ hostel: hostelId })
      .populate('user', 'name avatar')
      .sort('-createdAt')
      .skip(skip)
      .limit(boundedLimit),
  ]);

  return {
    count: reviews.length,
    total,
    totalPages: Math.ceil(total / boundedLimit),
    currentPage,
    reviews,
  };
};

export const updateReview = async (user, reviewId, { rating, title, comment }) => {
  const review = await Review.findById(reviewId);
  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  if (review.user.toString() !== user._id.toString()) {
    throw new ApiError(403, 'Not authorized to update this review');
  }

  if (rating !== undefined) review.rating = rating;
  if (title !== undefined) review.title = title;
  if (comment !== undefined) review.comment = comment;

  // Save triggers Review post('save') hook to recalculate Hostel average rating
  await review.save();

  return Review.findById(review._id).populate('user', 'name avatar');
};

export const deleteReview = async (user, reviewId) => {
  const review = await Review.findById(reviewId);
  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  if (review.user.toString() !== user._id.toString() && user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to delete this review');
  }

  await Review.findByIdAndDelete(reviewId);
};

