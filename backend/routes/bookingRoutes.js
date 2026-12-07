import express from 'express';
import {
  createBooking,
  getMyBookings,
  getBooking,
  cancelBooking,
  getAllBookings,
  getBookingStats,
} from '../controllers/bookingController.js';
import protect from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';
import validate, { validateObjectId } from '../middleware/validate.js';
import { createBookingValidator, adminBookingsQueryValidator } from '../validators/bookingValidator.js';

const router = express.Router();

router.post('/', protect, createBookingValidator, validate, createBooking);
router.get('/my', protect, getMyBookings);
router.get('/stats', protect, authorize('admin'), getBookingStats);
router.get('/:id', protect, validateObjectId('id'), getBooking);
router.put('/:id/cancel', protect, validateObjectId('id'), cancelBooking);
router.get('/', protect, authorize('admin'), adminBookingsQueryValidator, validate, getAllBookings);

export default router;
