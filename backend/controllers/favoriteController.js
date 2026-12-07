import * as favoriteService from '../services/favoriteService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const toggleFavorite = async (req, res, next) => {
  try {
    const result = await favoriteService.toggleFavorite(req.user._id, req.params.hostelId);
    return sendSuccess(res, {
      message: result.message,
      data: { isFavorited: result.isFavorited },
    });
  } catch (error) {
    return next(error);
  }
};

export const removeFavorite = async (req, res, next) => {
  try {
    await favoriteService.removeFavorite(req.user._id, req.params.hostelId);
    return sendSuccess(res, { message: 'Removed from favorites' });
  } catch (error) {
    return next(error);
  }
};

export const getMyFavorites = async (req, res, next) => {
  try {
    const favorites = await favoriteService.getUserFavorites(req.user._id);
    return sendSuccess(res, { data: { favorites } });
  } catch (error) {
    return next(error);
  }
};

export const checkFavorite = async (req, res, next) => {
  try {
    const isFavorited = await favoriteService.checkFavorite(req.user._id, req.params.hostelId);
    return sendSuccess(res, { data: { isFavorited } });
  } catch (error) {
    return next(error);
  }
};
