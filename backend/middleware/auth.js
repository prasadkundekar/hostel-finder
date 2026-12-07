import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/apiError.js';
import env from '../config/env.js';

const verifyBearerToken = async (authHeader) => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Not authorized. Please log in.');
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    throw new ApiError(401, 'Not authorized. Please log in.');
  }

  const decoded = jwt.verify(token, env.jwtSecret);
  if (decoded.typ && decoded.typ !== 'access') {
    throw new ApiError(401, 'Invalid token type.');
  }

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

  return user;
};

const protect = async (req, res, next) => {
  try {
    req.user = await verifyBearerToken(req.headers.authorization);
    next();
  } catch (error) {
    next(error);
  }
};

export const optionalProtect = async (req, res, next) => {
  try {
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      req.user = await verifyBearerToken(req.headers.authorization);
    }
    next();
  } catch {
    next();
  }
};

export default protect;
