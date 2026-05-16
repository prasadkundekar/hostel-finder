import express from 'express';
import { toggleFavorite, getMyFavorites, checkFavorite } from '../controllers/favoriteController.js';
import protect from '../middleware/auth.js';

const router = express.Router();

router.post('/:hostelId', protect, toggleFavorite);
router.get('/', protect, getMyFavorites);
router.get('/check/:hostelId', protect, checkFavorite);

export default router;
