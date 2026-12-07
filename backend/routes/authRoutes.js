import express from 'express';
import {
  getCsrfToken,
  signup,
  login,
  refresh,
  logout,
  logoutAll,
  getMe,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  changePassword,
} from '../controllers/authController.js';
import protect, { optionalProtect } from '../middleware/auth.js';
import { verifyCsrf } from '../middleware/csrf.js';
import validate from '../middleware/validate.js';
import { authLimiter, loginLimiter, resendVerificationLimiter } from '../middleware/security.js';
import {
  signupValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  verifyEmailValidator,
  resendVerificationValidator,
  changePasswordValidator,
} from '../validators/authValidator.js';

const router = express.Router();

router.get('/csrf-token', getCsrfToken);
router.post('/signup', authLimiter, signupValidator, validate, signup);
router.post('/login', authLimiter, loginLimiter, loginValidator, validate, login);
router.post('/refresh', verifyCsrf, refresh);
router.post('/logout', verifyCsrf, logout);
router.post('/logout-all', protect, verifyCsrf, logoutAll);
router.get('/me', protect, getMe);
router.post('/forgot-password', authLimiter, forgotPasswordValidator, validate, forgotPassword);
router.post('/reset-password', authLimiter, resetPasswordValidator, validate, resetPassword);
router.post('/verify-email', authLimiter, verifyEmailValidator, validate, verifyEmail);
router.post(
  '/resend-verification',
  resendVerificationLimiter,
  optionalProtect,
  resendVerificationValidator,
  validate,
  resendVerification
);
router.put('/change-password', protect, changePasswordValidator, validate, changePassword);

export default router;
