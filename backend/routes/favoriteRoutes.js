import express from 'express';
import {
  toggleFavorite,
  removeFavorite,
  getMyFavorites,
  checkFavorite,
} from '../controllers/favoriteController.js';
import protect from '../middleware/auth.js';
import { validateObjectId } from '../middleware/validate.js';

const router = express.Router();

router.post('/:hostelId', protect, validateObjectId('hostelId'), toggleFavorite);
router.delete('/:hostelId', protect, validateObjectId('hostelId'), removeFavorite);
router.get('/', protect, getMyFavorites);
router.get('/check/:hostelId', protect, validateObjectId('hostelId'), checkFavorite);

export default router;
