import { body } from 'express-validator';

const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/;

export const signupValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .matches(PASSWORD_REGEX)
    .withMessage('Password must be 8-128 characters and include at least one letter and one number'),
  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 7, max: 20 })
    .withMessage('Phone number must be between 7 and 20 characters'),
  body('role')
    .optional()
    .isIn(['student', 'owner', 'admin'])
    .withMessage('Invalid role'),
  body('ownerApplication.businessName')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Business name cannot exceed 100 characters'),
  body('ownerApplication.notes')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Application notes cannot exceed 500 characters'),
];

export const loginValidator = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

export const forgotPasswordValidator = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
];

export const resetPasswordValidator = [
  body('token')
    .trim()
    .isLength({ min: 32, max: 256 })
    .withMessage('Valid reset token is required'),
  body('password')
    .matches(PASSWORD_REGEX)
    .withMessage('Password must be 8-128 characters and include at least one letter and one number'),
];

export const verifyEmailValidator = [
  body('token')
    .trim()
    .isLength({ min: 32, max: 256 })
    .withMessage('Valid verification token is required'),
];

export const resendVerificationValidator = [
  body('email')
    .optional({ values: 'falsy' })
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
];

export const changePasswordValidator = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .matches(PASSWORD_REGEX)
    .withMessage('New password must be 8-128 characters and include at least one letter and one number'),
];
