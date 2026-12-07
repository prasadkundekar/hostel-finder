import express from 'express';
import {
  createReview,
  getHostelReviews,
  updateReview,
  deleteReview,
} from '../controllers/reviewController.js';
import protect from '../middleware/auth.js';
import validate, { validateObjectId } from '../middleware/validate.js';
import {
  createReviewValidator,
  updateReviewValidator,
  listReviewsValidator,
} from '../validators/reviewValidator.js';

const router = express.Router();

router.post('/:hostelId', protect, validateObjectId('hostelId'), createReviewValidator, validate, createReview);
router.get('/:hostelId', validateObjectId('hostelId'), listReviewsValidator, validate, getHostelReviews);
router.put('/:id', protect, validateObjectId('id'), updateReviewValidator, validate, updateReview);
router.delete('/:id', protect, validateObjectId('id'), deleteReview);

export default router;
