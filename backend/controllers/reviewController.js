import Review from '../models/Review.js';
import Hostel from '../models/Hostel.js';
import ApiError from '../utils/apiError.js';

// @desc    Create review
// @route   POST /api/reviews/:hostelId
export const createReview = async (req, res, next) => {
  try {
    const { hostelId } = req.params;
    const { rating, title, comment } = req.body;

    const hostel = await Hostel.findById(hostelId);
    if (!hostel) {
      throw new ApiError(404, 'Hostel not found');
    }

    // Check if user already reviewed
    const existingReview = await Review.findOne({ user: req.user._id, hostel: hostelId });
    if (existingReview) {
      throw new ApiError(400, 'You have already reviewed this hostel');
    }

    const review = await Review.create({
      user: req.user._id,
      hostel: hostelId,
      rating,
      title,
      comment,
    });

    const populatedReview = await Review.findById(review._id).populate('user', 'name avatar');

    res.status(201).json({ success: true, review: populatedReview });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a hostel
// @route   GET /api/reviews/:hostelId
export const getHostelReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const total = await Review.countDocuments({ hostel: req.params.hostelId });
    const reviews = await Review.find({ hostel: req.params.hostelId })
      .populate('user', 'name avatar')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      count: reviews.length,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
export const updateReview = async (req, res, next) => {
  try {
    let review = await Review.findById(req.params.id);

    if (!review) {
      throw new ApiError(404, 'Review not found');
    }

    if (review.user.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Not authorized to update this review');
    }

    review = await Review.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('user', 'name avatar');

    res.json({ success: true, review });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      throw new ApiError(404, 'Review not found');
    }

    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new ApiError(403, 'Not authorized to delete this review');
    }

    await Review.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Review deleted' });
  } catch (error) {
    next(error);
  }
};
