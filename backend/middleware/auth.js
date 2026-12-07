import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/apiError.js';
import env from '../config/env.js';

const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new ApiError(401, 'Not authorized. Please log in.');
    }

    const decoded = jwt.verify(token, env.jwtSecret);

    const user = await User.findById(decoded.id).select('+passwordChangedAt');
    if (!user) {
      throw new ApiError(401, 'User no longer exists.');
    }

    if (user.isActive === false) {
      throw new ApiError(403, 'Your account has been deactivated.');
    }

    const currentTokenVersion = user.tokenVersion || 0;
    if (decoded.tv !== undefined && decoded.tv !== currentTokenVersion) {
      throw new ApiError(401, 'Session invalidated. Please log in again.');
    }
    if (decoded.tv === undefined && currentTokenVersion > 0) {
      throw new ApiError(401, 'Session invalidated. Please log in again.');
    }

    if (typeof user.changedPasswordAfter === 'function' && user.changedPasswordAfter(decoded.iat)) {
      throw new ApiError(401, 'Password was recently changed. Please log in again.');
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

export default protect;
