import express from 'express';
import {
  createReview,
  getHostelReviews,
  updateReview,
  deleteReview,
} from '../controllers/reviewController.js';
import protect from '../middleware/auth.js';

const router = express.Router();

router.post('/:hostelId', protect, createReview);
router.get('/:hostelId', getHostelReviews);
router.put('/:id', protect, updateReview);
router.delete('/:id', protect, deleteReview);

export default router;
