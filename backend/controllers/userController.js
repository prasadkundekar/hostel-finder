import User from '../models/User.js';
import Hostel from '../models/Hostel.js';
import ApiError from '../utils/apiError.js';

// @desc    Update profile
// @route   PUT /api/users/profile
export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, avatar } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, avatar },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        phone: user.phone,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add to recently viewed
// @route   POST /api/users/recently-viewed/:hostelId
export const addRecentlyViewed = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const hostelId = req.params.hostelId;

    // Remove if already in list
    user.recentlyViewed = user.recentlyViewed.filter(
      (rv) => rv.hostel.toString() !== hostelId
    );

    // Add to front
    user.recentlyViewed.unshift({ hostel: hostelId, viewedAt: new Date() });

    // Keep only last 20
    if (user.recentlyViewed.length > 20) {
      user.recentlyViewed = user.recentlyViewed.slice(0, 20);
    }

    await user.save();

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recently viewed hostels
// @route   GET /api/users/recently-viewed
export const getRecentlyViewed = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'recentlyViewed.hostel',
      select: 'name images address rating reviewCount roomTypes type',
    });

    const recentlyViewed = user.recentlyViewed
      .filter((rv) => rv.hostel)
      .slice(0, 10);

    res.json({ success: true, recentlyViewed });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (admin)
// @route   GET /api/users
export const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const query = {};

    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(query);

    const users = await User.find(query)
      .select('-password')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      count: users.length,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user (admin)
// @route   DELETE /api/users/:id
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};
