import * as authService from '../services/authService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const signup = async (req, res, next) => {
  try {
    const result = await authService.signupUser(req.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: result.message,
      data: { token: result.token, user: result.user },
    });
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const result = await authService.loginUser(req.body);
    return sendSuccess(res, {
      data: { token: result.token, user: result.user },
    });
  } catch (error) {
    return next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await authService.getCurrentUser(req.user._id);
    return sendSuccess(res, { data: { user } });
  } catch (error) {
    return next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const result = await authService.requestPasswordReset(req.body.email);
    return sendSuccess(res, { message: result.message });
  } catch (error) {
    return next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    await authService.changeUserPassword(req.user._id, req.body);
    return sendSuccess(res, { message: 'Password changed successfully' });
  } catch (error) {
    return next(error);
  }
};
