import ApiError from '../utils/apiError.js';

const adminAuth = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    next(new ApiError(403, 'Access denied. Admin only.'));
  }
};

export default adminAuth;
