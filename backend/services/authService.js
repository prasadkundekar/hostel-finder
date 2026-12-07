import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import ApiError from '../utils/apiError.js';
import logger from '../utils/logger.js';

export const signupUser = async ({ name, email, password, phone, role, ownerApplication }) => {
  if (role === 'admin') {
    throw new ApiError(403, 'Public admin registration is strictly prohibited.');
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'User already exists with this email');
  }

  const isOwnerApplicant = role === 'owner';

  const user = await User.create({
    name,
    email,
    password,
    phone,
    role: 'student',
    ownerStatus: isOwnerApplicant ? 'pending' : 'none',
    ...(isOwnerApplicant
      ? {
          ownerApplication: {
            businessName: ownerApplication?.businessName || name,
            phone: ownerApplication?.phone || phone || '',
            notes: ownerApplication?.notes || '',
            appliedAt: new Date(),
          },
        }
      : {}),
  });

  const token = generateToken(user._id, user.tokenVersion);

  return {
    token,
    user: user.toSafeJSON(),
    message: isOwnerApplicant
      ? 'Account created. Your owner application is pending admin verification.'
      : 'Account created successfully',
  };
};

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.isActive === false) {
    throw new ApiError(403, 'Your account has been deactivated.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user._id, user.tokenVersion);

  return {
    token,
    user: user.toSafeJSON(),
  };
};

export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return user.toSafeJSON();
};

export const requestPasswordReset = async (email) => {
  const user = await User.findOne({ email });
  // Intentionally return a generic response to avoid user enumeration
  logger.info('Password reset requested', { accountMatched: Boolean(user) });

  return {
    message: 'If an account exists for that email, a password reset link will be sent.',
  };
};

export const changeUserPassword = async (userId, { currentPassword, newPassword }) => {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();
};
