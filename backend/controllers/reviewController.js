import * as reviewService from '../services/reviewService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const createReview = async (req, res, next) => {
  try {
    const review = await reviewService.createReview(req.user, req.params.hostelId, req.body);
    return sendSuccess(res, { statusCode: 201, data: { review } });
  } catch (error) {
    return next(error);
  }
};

export const getHostelReviews = async (req, res, next) => {
  try {
    const result = await reviewService.getHostelReviews(req.params.hostelId, req.query);
    return sendSuccess(res, { data: result });
  } catch (error) {
    return next(error);
  }
};

export const updateReview = async (req, res, next) => {
  try {
    const review = await reviewService.updateReview(req.user, req.params.id, req.body);
    return sendSuccess(res, { data: { review } });
  } catch (error) {
    return next(error);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    await reviewService.deleteReview(req.user, req.params.id);
    return sendSuccess(res, { message: 'Review deleted' });
  } catch (error) {
    return next(error);
  }
};
