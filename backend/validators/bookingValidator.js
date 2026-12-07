import { body, query } from 'express-validator';

export const createBookingValidator = [
  body('hostelId').isMongoId().withMessage('Valid hostelId is required'),
  body('roomType').isIn(['single', 'double', 'triple', 'dormitory']).withMessage('Invalid room type'),
  body('checkIn').isISO8601().withMessage('Valid check-in date is required'),
  body('checkOut').isISO8601().withMessage('Valid check-out date is required'),
  body('guests').optional().isInt({ min: 1, max: 10 }).withMessage('Guests must be between 1 and 10').toInt(),
  body('specialRequests').optional({ values: 'falsy' }).trim().isLength({ max: 500 }).withMessage('Special requests cannot exceed 500 characters'),
];

export const adminBookingsQueryValidator = [
  query('page').optional().isInt({ min: 1, max: 1000 }).withMessage('page must be between 1 and 1000').toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be between 1 and 100').toInt(),
  query('status').optional({ values: 'falsy' }).isIn(['pending', 'confirmed', 'cancelled', 'completed']).withMessage('Invalid status'),
];

