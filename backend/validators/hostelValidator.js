import { body, query } from 'express-validator';

const ALLOWED_SORTS = [
  '-createdAt',
  'createdAt',
  '-rating',
  'rating',
  '-reviewCount',
  'roomTypes.price',
  '-roomTypes.price',
];

const ALLOWED_TYPES = ['boys', 'girls', 'coed'];
const ALLOWED_ROOM_TYPES = ['single', 'double', 'triple', 'dormitory'];
const ALLOWED_AMENITIES = [
  'wifi', 'ac', 'food', 'laundry', 'parking', 'gym', 'library', 'cctv',
  'power_backup', 'water_purifier', 'tv', 'refrigerator', 'hot_water',
  'attached_bathroom', 'study_room', 'medical',
];

export const listHostelsValidator = [
  query('page').optional().isInt({ min: 1, max: 1000 }).withMessage('page must be between 1 and 1000').toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('limit must be between 1 and 50').toInt(),
  query('sort').optional().isIn(ALLOWED_SORTS).withMessage('Invalid sort parameter'),
  query('type').optional({ values: 'falsy' }).isIn(ALLOWED_TYPES).withMessage('Invalid hostel type'),
  query('city').optional({ values: 'falsy' }).trim().isLength({ max: 100 }).withMessage('City filter too long'),
  query('search').optional({ values: 'falsy' }).trim().isLength({ max: 100 }).withMessage('Search query cannot exceed 100 characters'),
  query('minPrice').optional({ values: 'falsy' }).isFloat({ min: 0, max: 1000000 }).withMessage('Invalid minPrice').toFloat(),
  query('maxPrice').optional({ values: 'falsy' }).isFloat({ min: 0, max: 1000000 }).withMessage('Invalid maxPrice').toFloat(),
  query('rating').optional({ values: 'falsy' }).isFloat({ min: 0, max: 5 }).withMessage('Rating must be between 0 and 5').toFloat(),
  query('amenities').optional({ values: 'falsy' }).trim().isLength({ max: 300 }).withMessage('Amenities filter too long'),
];

export const adminHostelsQueryValidator = [
  query('page').optional().isInt({ min: 1, max: 1000 }).withMessage('page must be between 1 and 1000').toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be between 1 and 100').toInt(),
  query('status').optional({ values: 'falsy' }).isIn(['active', 'pending', 'inactive']).withMessage('Invalid status'),
  query('search').optional({ values: 'falsy' }).trim().isLength({ max: 100 }).withMessage('Search query cannot exceed 100 characters'),
];

export const createHostelValidator = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Hostel name must be 2-100 characters'),
  body('description').trim().isLength({ min: 10, max: 2000 }).withMessage('Description must be 10-2000 characters'),
  body('type').isIn(ALLOWED_TYPES).withMessage('Type must be boys, girls, or coed'),
  body('address.street').trim().notEmpty().withMessage('Street address is required'),
  body('address.city').trim().notEmpty().withMessage('City is required'),
  body('address.state').trim().notEmpty().withMessage('State is required'),
  body('address.pincode').trim().notEmpty().withMessage('Pincode is required'),
  body('address.coordinates.lat').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required').toFloat(),
  body('address.coordinates.lng').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required').toFloat(),
  body('roomTypes').isArray({ min: 1, max: 10 }).withMessage('At least one room type is required'),
  body('roomTypes.*.type').isIn(ALLOWED_ROOM_TYPES).withMessage('Invalid room type'),
  body('roomTypes.*.price').isFloat({ min: 0, max: 1000000 }).withMessage('Room price must be >= 0').toFloat(),
  body('roomTypes.*.capacity').isInt({ min: 1, max: 20 }).withMessage('Room capacity must be >= 1').toInt(),
  body('roomTypes.*.available').isInt({ min: 0, max: 1000 }).withMessage('Room availability must be >= 0').toInt(),
  body('amenities').optional().isArray({ max: 20 }),
  body('amenities.*').optional().isIn(ALLOWED_AMENITIES).withMessage('Invalid amenity'),
  body('images').optional().isArray({ max: 15 }),
  body('images.*').optional().isString().trim().isLength({ max: 1000 }),
  body('rules').optional().isArray({ max: 20 }),
  body('rules.*').optional().isString().trim().isLength({ max: 200 }),
  body('totalBeds').optional().isInt({ min: 0, max: 10000 }).toInt(),
  body('contactPhone').optional({ values: 'falsy' }).trim().isLength({ max: 20 }),
  body('contactEmail').optional({ values: 'falsy' }).trim().isEmail().withMessage('Invalid contact email'),
];

export const updateHostelValidator = [
  body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Hostel name must be 2-100 characters'),
  body('description').optional().trim().isLength({ min: 10, max: 2000 }).withMessage('Description must be 10-2000 characters'),
  body('type').optional().isIn(ALLOWED_TYPES).withMessage('Type must be boys, girls, or coed'),
  body('address.street').optional().trim().notEmpty(),
  body('address.city').optional().trim().notEmpty(),
  body('address.state').optional().trim().notEmpty(),
  body('address.pincode').optional().trim().notEmpty(),
  body('address.coordinates.lat').optional().isFloat({ min: -90, max: 90 }).toFloat(),
  body('address.coordinates.lng').optional().isFloat({ min: -180, max: 180 }).toFloat(),
  body('roomTypes').optional().isArray({ min: 1, max: 10 }),
  body('roomTypes.*.type').optional().isIn(ALLOWED_ROOM_TYPES),
  body('roomTypes.*.price').optional().isFloat({ min: 0, max: 1000000 }).toFloat(),
  body('roomTypes.*.capacity').optional().isInt({ min: 1, max: 20 }).toInt(),
  body('roomTypes.*.available').optional().isInt({ min: 0, max: 1000 }).toInt(),
  body('amenities').optional().isArray({ max: 20 }),
  body('amenities.*').optional().isIn(ALLOWED_AMENITIES),
  body('images').optional().isArray({ max: 15 }),
  body('rules').optional().isArray({ max: 20 }),
  body('totalBeds').optional().isInt({ min: 0, max: 10000 }).toInt(),
  body('contactPhone').optional({ values: 'falsy' }).trim().isLength({ max: 20 }),
  body('contactEmail').optional({ values: 'falsy' }).trim().isEmail(),
];

export const updateHostelStatusValidator = [
  body('status').isIn(['active', 'pending', 'inactive']).withMessage('Status must be active, pending, or inactive'),
  body('isVerified').optional().isBoolean().toBoolean(),
  body('isFeatured').optional().isBoolean().toBoolean(),
];

