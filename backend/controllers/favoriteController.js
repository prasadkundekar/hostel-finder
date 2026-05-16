import Favorite from '../models/Favorite.js';
import ApiError from '../utils/apiError.js';

// @desc    Toggle favorite (add/remove)
// @route   POST /api/favorites/:hostelId
export const toggleFavorite = async (req, res, next) => {
  try {
    const { hostelId } = req.params;
    const userId = req.user._id;

    const existing = await Favorite.findOne({ user: userId, hostel: hostelId });

    if (existing) {
      await Favorite.findByIdAndDelete(existing._id);
      res.json({ success: true, isFavorited: false, message: 'Removed from favorites' });
    } else {
      await Favorite.create({ user: userId, hostel: hostelId });
      res.json({ success: true, isFavorited: true, message: 'Added to favorites' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get my favorites
// @route   GET /api/favorites
export const getMyFavorites = async (req, res, next) => {
  try {
    const favorites = await Favorite.find({ user: req.user._id })
      .populate({
        path: 'hostel',
        select: 'name images address rating reviewCount roomTypes amenities type',
        populate: { path: 'owner', select: 'name' },
      })
      .sort('-createdAt');

    res.json({
      success: true,
      favorites: favorites.filter((f) => f.hostel), // filter out deleted hostels
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check if hostel is favorited
// @route   GET /api/favorites/check/:hostelId
export const checkFavorite = async (req, res, next) => {
  try {
    const exists = await Favorite.findOne({
      user: req.user._id,
      hostel: req.params.hostelId,
    });

    res.json({ success: true, isFavorited: !!exists });
  } catch (error) {
    next(error);
  }
};
