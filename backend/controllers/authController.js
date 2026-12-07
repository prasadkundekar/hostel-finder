import * as authService from '../services/authService.js';
import { sendSuccess } from '../utils/apiResponse.js';
import {
  REFRESH_COOKIE_NAME,
  setRefreshCookie,
  issueCsrfCookie,
  clearAuthCookies,
} from '../middleware/csrf.js';

const getRequestMeta = (req) => ({
  userAgent: req.get('user-agent') || '',
  ipAddress: req.ip || '',
});

export const getCsrfToken = (req, res) => {
  const csrfToken = issueCsrfCookie(res);
  return sendSuccess(res, { data: { csrfToken } });
};

export const signup = async (req, res, next) => {
  try {
    const result = await authService.signupUser(req.body, getRequestMeta(req));
    setRefreshCookie(res, result.rawRefreshToken);
    const csrfToken = issueCsrfCookie(res);

    return sendSuccess(res, {
      statusCode: 201,
      message: result.message,
      data: {
        token: result.accessToken,
        accessToken: result.accessToken,
        csrfToken,
        user: result.user,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const result = await authService.loginUser(req.body, getRequestMeta(req));
    setRefreshCookie(res, result.rawRefreshToken);
    const csrfToken = issueCsrfCookie(res);

    return sendSuccess(res, {
      data: {
        token: result.accessToken,
        accessToken: result.accessToken,
        csrfToken,
        user: result.user,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    const result = await authService.refreshUserSession(rawRefreshToken, getRequestMeta(req));
    setRefreshCookie(res, result.rawRefreshToken);
    const csrfToken = issueCsrfCookie(res);

    return sendSuccess(res, {
      data: {
        token: result.accessToken,
        accessToken: result.accessToken,
        csrfToken,
        user: result.user,
      },
    });
  } catch (error) {
    clearAuthCookies(res);
    return next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    await authService.logoutSession(rawRefreshToken);
    clearAuthCookies(res);
    return sendSuccess(res, { message: 'Logged out successfully' });
  } catch (error) {
    return next(error);
  }
};

export const logoutAll = async (req, res, next) => {
  try {
    await authService.logoutAllSessions(req.user._id);
    clearAuthCookies(res);
    return sendSuccess(res, { message: 'Logged out from all devices successfully' });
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

export const resetPassword = async (req, res, next) => {
  try {
    const result = await authService.resetUserPassword(req.body);
    clearAuthCookies(res);
    return sendSuccess(res, { message: result.message });
  } catch (error) {
    return next(error);
  }
};

export const verifyEmail = async (req, res, next) => {
  try {
    const result = await authService.verifyUserEmail(req.body.token);
    return sendSuccess(res, {
      message: result.message,
      data: { user: result.user },
    });
  } catch (error) {
    return next(error);
  }
};

export const resendVerification = async (req, res, next) => {
  try {
    const result = await authService.resendVerificationEmail({
      authUser: req.user,
      email: req.body.email,
    });
    return sendSuccess(res, { message: result.message });
  } catch (error) {
    return next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    await authService.changeUserPassword(req.user._id, req.body);
    clearAuthCookies(res);
    return sendSuccess(res, { message: 'Password changed successfully' });
  } catch (error) {
    return next(error);
  }
};
