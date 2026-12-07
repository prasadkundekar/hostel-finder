import express from 'express';
import { signup, login, getMe, forgotPassword, changePassword } from '../controllers/authController.js';
import protect from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { authLimiter } from '../middleware/security.js';
import {
  signupValidator,
  loginValidator,
  forgotPasswordValidator,
  changePasswordValidator,
} from '../validators/authValidator.js';

const router = express.Router();

router.post('/signup', authLimiter, signupValidator, validate, signup);
router.post('/login', authLimiter, loginValidator, validate, login);
router.get('/me', protect, getMe);
router.post('/forgot-password', authLimiter, forgotPasswordValidator, validate, forgotPassword);
router.put('/change-password', protect, changePasswordValidator, validate, changePassword);

export default router;
