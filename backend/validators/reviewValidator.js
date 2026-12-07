import { body, query } from 'express-validator';

export const createReviewValidator = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be an integer between 1 and 5').toInt(),
  body('title').optional({ values: 'falsy' }).trim().isLength({ max: 100 }).withMessage('Title cannot exceed 100 characters'),
  body('comment').trim().isLength({ min: 5, max: 1000 }).withMessage('Comment must be between 5 and 1000 characters'),
];

export const updateReviewValidator = [
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be an integer between 1 and 5').toInt(),
  body('title').optional({ values: 'falsy' }).trim().isLength({ max: 100 }).withMessage('Title cannot exceed 100 characters'),
  body('comment').optional().trim().isLength({ min: 5, max: 1000 }).withMessage('Comment must be between 5 and 1000 characters'),
];

export const listReviewsValidator = [
  query('page').optional().isInt({ min: 1, max: 1000 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
];
