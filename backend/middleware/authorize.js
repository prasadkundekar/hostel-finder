import ApiError from '../utils/apiError.js';

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Not authorized. Please log in.'));
  }

  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, 'Access denied. Insufficient permissions.'));
  }

  return next();
};

export const requireApprovedOwner = (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Not authorized. Please log in.'));
  }

  if (req.user.role === 'admin') {
    return next();
  }

  if (req.user.role === 'owner' && req.user.ownerStatus === 'approved') {
    return next();
  }

  return next(new ApiError(403, 'Access denied. Approved owner or admin privileges required.'));
};

export default authorize;

