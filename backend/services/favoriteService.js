import Favorite from '../models/Favorite.js';
import Hostel from '../models/Hostel.js';
import ApiError from '../utils/apiError.js';

export const toggleFavorite = async (userId, hostelId) => {
  const hostelExists = await Hostel.exists({ _id: hostelId });
  if (!hostelExists) {
    throw new ApiError(404, 'Hostel not found');
  }

  const existing = await Favorite.findOne({ user: userId, hostel: hostelId });
  if (existing) {
    await Favorite.findByIdAndDelete(existing._id);
    return { isFavorited: false, message: 'Removed from favorites' };
  }

  await Favorite.create({ user: userId, hostel: hostelId });
  return { isFavorited: true, message: 'Added to favorites' };
};

export const removeFavorite = async (userId, hostelId) => {
  const deleted = await Favorite.findOneAndDelete({ user: userId, hostel: hostelId });
  if (!deleted) {
    throw new ApiError(404, 'Favorite not found');
  }
};

export const getUserFavorites = async (userId) => {
  const favorites = await Favorite.find({ user: userId })
    .populate({
      path: 'hostel',
      select: 'name images address rating reviewCount roomTypes amenities type totalBeds occupiedBeds isVerified',
      populate: { path: 'owner', select: 'name' },
    })
    .sort('-createdAt');

  return favorites.filter((f) => f.hostel);
};

export const checkFavorite = async (userId, hostelId) => {
  const exists = await Favorite.exists({ user: userId, hostel: hostelId });
  return Boolean(exists);
};

