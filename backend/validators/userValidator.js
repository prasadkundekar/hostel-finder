import { body, query } from 'express-validator';

export const updateProfileValidator = [
  body('name').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('phone').optional({ values: 'falsy' }).trim().isLength({ min: 7, max: 20 }).withMessage('Phone must be 7-20 characters'),
  body('avatar').optional({ values: 'falsy' }).trim().isLength({ max: 500 }).withMessage('Avatar URL too long'),
];

export const applyOwnerValidator = [
  body('businessName').trim().isLength({ min: 2, max: 100 }).withMessage('Business/property name must be 2-100 characters'),
  body('phone').optional({ values: 'falsy' }).trim().isLength({ min: 7, max: 20 }).withMessage('Phone must be 7-20 characters'),
  body('notes').optional({ values: 'falsy' }).trim().isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters'),
];

export const reviewOwnerApplicationValidator = [
  body('status').isIn(['approved', 'rejected']).withMessage('Status must be approved or rejected'),
  body('rejectionReason').optional({ values: 'falsy' }).trim().isLength({ max: 300 }).withMessage('Rejection reason cannot exceed 300 characters'),
];

export const adminUsersQueryValidator = [
  query('page').optional().isInt({ min: 1, max: 1000 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('role').optional({ values: 'falsy' }).isIn(['student', 'owner', 'admin']).withMessage('Invalid role filter'),
  query('ownerStatus').optional({ values: 'falsy' }).isIn(['none', 'pending', 'approved', 'rejected']).withMessage('Invalid ownerStatus filter'),
  query('search').optional({ values: 'falsy' }).trim().isLength({ max: 100 }).withMessage('Search query cannot exceed 100 characters'),
];

