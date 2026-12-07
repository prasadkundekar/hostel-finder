import * as userService from '../services/userService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const updateProfile = async (req, res, next) => {
  try {
    const user = await userService.updateProfile(req.user._id, req.body);
    return sendSuccess(res, { data: { user } });
  } catch (error) {
    return next(error);
  }
};

export const deleteOwnAccount = async (req, res, next) => {
  try {
    await userService.deleteOwnAccount(req.user._id);
    return sendSuccess(res, { message: 'Account deleted successfully' });
  } catch (error) {
    return next(error);
  }
};

export const applyForOwner = async (req, res, next) => {
  try {
    const user = await userService.applyForOwner(req.user._id, req.body);
    return sendSuccess(res, {
      message: 'Owner application submitted for admin verification',
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
};

export const getOwnerApplications = async (req, res, next) => {
  try {
    const result = await userService.getOwnerApplications(req.query);
    return sendSuccess(res, { data: result });
  } catch (error) {
    return next(error);
  }
};

export const reviewOwnerApplication = async (req, res, next) => {
  try {
    const user = await userService.reviewOwnerApplication(req.user._id, req.params.id, req.body);
    return sendSuccess(res, {
      message: `Owner application ${user.ownerStatus}`,
      data: { user },
    });
  } catch (error) {
    return next(error);
  }
};

export const addRecentlyViewed = async (req, res, next) => {
  try {
    await userService.addRecentlyViewed(req.user._id, req.params.hostelId);
    return sendSuccess(res);
  } catch (error) {
    return next(error);
  }
};

export const getRecentlyViewed = async (req, res, next) => {
  try {
    const recentlyViewed = await userService.getRecentlyViewed(req.user._id);
    return sendSuccess(res, { data: { recentlyViewed } });
  } catch (error) {
    return next(error);
  }
};

export const clearRecentlyViewed = async (req, res, next) => {
  try {
    await userService.clearRecentlyViewed(req.user._id);
    return sendSuccess(res, { message: 'Recently viewed cleared' });
  } catch (error) {
    return next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const result = await userService.adminGetAllUsers(req.query);
    return sendSuccess(res, { data: result });
  } catch (error) {
    return next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    await userService.adminDeleteUser(req.user._id, req.params.id);
    return sendSuccess(res, { message: 'User deleted' });
  } catch (error) {
    return next(error);
  }
};
