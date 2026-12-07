import crypto from 'crypto';
import User from '../models/User.js';
import RefreshSession from '../models/RefreshSession.js';
import generateToken from '../utils/generateToken.js';
import { generateOpaqueToken, hashToken } from '../utils/cryptoTokens.js';
import { sendPasswordResetEmail, sendVerificationEmail } from './emailService.js';
import env from '../config/env.js';
import ApiError from '../utils/apiError.js';

const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const ACCOUNT_LOCK_MS = 15 * 60 * 1000;
const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;
const EMAIL_VERIFY_TTL_MS = 24 * 60 * 60 * 1000;

const buildSessionExpiry = () =>
  new Date(Date.now() + env.refreshTokenExpireDays * 24 * 60 * 60 * 1000);

const createRefreshSession = async (userId, { familyId = crypto.randomUUID(), userAgent = '', ipAddress = '' } = {}) => {
  const { rawToken, tokenHash } = generateOpaqueToken(48);
  await RefreshSession.create({
    user: userId,
    tokenHash,
    familyId,
    expiresAt: buildSessionExpiry(),
    userAgent: String(userAgent).slice(0, 300),
    ipAddress: String(ipAddress).slice(0, 100),
  });
  return { rawRefreshToken: rawToken, tokenHash, familyId };
};

const revokeAllUserSessions = async (userId, reason) => {
  await RefreshSession.updateMany(
    { user: userId, revokedAt: null },
    { $set: { revokedAt: new Date(), revokedReason: reason } }
  );
};

export const signupUser = async ({ name, email, password, phone, role, ownerApplication }, meta = {}) => {
  if (role === 'admin') {
    throw new ApiError(403, 'Public admin registration is strictly prohibited.');
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'User already exists with this email');
  }

  const isOwnerApplicant = role === 'owner';
  const { rawToken: rawVerifyToken, tokenHash: verifyHash } = generateOpaqueToken(32);

  const user = await User.create({
    name,
    email,
    password,
    phone,
    role: 'student',
    ownerStatus: isOwnerApplicant ? 'pending' : 'none',
    isEmailVerified: false,
    emailVerificationToken: verifyHash,
    emailVerificationExpire: new Date(Date.now() + EMAIL_VERIFY_TTL_MS),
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

  await sendVerificationEmail({
    to: user.email,
    name: user.name,
    token: rawVerifyToken,
  }).catch(() => {});

  const accessToken = generateToken(user._id, user.tokenVersion);
  const { rawRefreshToken } = await createRefreshSession(user._id, meta);

  return {
    token: accessToken,
    accessToken,
    rawRefreshToken,
    user: user.toSafeJSON(),
    message: isOwnerApplicant
      ? 'Account created. Please verify your email. Your owner application is pending admin verification.'
      : 'Account created successfully. Please verify your email.',
  };
};

export const loginUser = async ({ email, password }, meta = {}) => {
  const user = await User.findOne({ email }).select('+password +failedLoginAttempts +lockUntil');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.isActive === false) {
    throw new ApiError(403, 'Your account has been deactivated.');
  }

  if (user.isLocked()) {
    throw new ApiError(429, 'Account temporarily locked due to multiple failed login attempts. Try again later.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const nextAttempts = (user.failedLoginAttempts || 0) + 1;
    const updates = { failedLoginAttempts: nextAttempts };
    if (nextAttempts >= MAX_FAILED_LOGIN_ATTEMPTS) {
      updates.lockUntil = new Date(Date.now() + ACCOUNT_LOCK_MS);
    }
    await User.updateOne({ _id: user._id }, { $set: updates });
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.failedLoginAttempts > 0 || user.lockUntil) {
    await User.updateOne(
      { _id: user._id },
      { $set: { failedLoginAttempts: 0 }, $unset: { lockUntil: 1 } }
    );
  }

  const accessToken = generateToken(user._id, user.tokenVersion);
  const { rawRefreshToken } = await createRefreshSession(user._id, meta);

  return {
    token: accessToken,
    accessToken,
    rawRefreshToken,
    user: user.toSafeJSON(),
  };
};

export const refreshUserSession = async (rawRefreshToken, meta = {}) => {
  if (!rawRefreshToken) {
    throw new ApiError(401, 'Refresh token missing. Please log in.');
  }

  const tokenHash = hashToken(rawRefreshToken);
  const existingSession = await RefreshSession.findOne({ tokenHash });
  if (!existingSession) {
    throw new ApiError(401, 'Invalid refresh session. Please log in.');
  }

  // Reuse detection: if an already-revoked token is replayed, revoke the entire token family
  if (existingSession.revokedAt) {
    await RefreshSession.updateMany(
      { familyId: existingSession.familyId, revokedAt: null },
      { $set: { revokedAt: new Date(), revokedReason: 'reuse_detected' } }
    );
    throw new ApiError(401, 'Refresh token reuse detected. Session family revoked. Please log in again.');
  }

  if (existingSession.expiresAt <= new Date()) {
    existingSession.revokedAt = new Date();
    existingSession.revokedReason = 'expired';
    await existingSession.save();
    throw new ApiError(401, 'Refresh session expired. Please log in again.');
  }

  const user = await User.findById(existingSession.user);
  if (!user || user.isActive === false) {
    existingSession.revokedAt = new Date();
    existingSession.revokedReason = 'user_unavailable';
    await existingSession.save();
    throw new ApiError(401, 'User account is unavailable.');
  }

  // Rotate token atomically so concurrent requests cannot rotate the same token twice
  const { rawToken: nextRawRefreshToken, tokenHash: nextTokenHash } = generateOpaqueToken(48);
  const rotated = await RefreshSession.findOneAndUpdate(
    { _id: existingSession._id, revokedAt: null },
    {
      $set: {
        revokedAt: new Date(),
        revokedReason: 'rotated',
        replacedByHash: nextTokenHash,
      },
    },
    { new: true }
  );

  if (!rotated) {
    await RefreshSession.updateMany(
      { familyId: existingSession.familyId, revokedAt: null },
      { $set: { revokedAt: new Date(), revokedReason: 'reuse_detected' } }
    );
    throw new ApiError(401, 'Refresh token reuse detected. Please log in again.');
  }

  await RefreshSession.create({
    user: user._id,
    tokenHash: nextTokenHash,
    familyId: existingSession.familyId,
    expiresAt: buildSessionExpiry(),
    userAgent: String(meta.userAgent || '').slice(0, 300),
    ipAddress: String(meta.ipAddress || '').slice(0, 100),
  });

  const accessToken = generateToken(user._id, user.tokenVersion);

  return {
    token: accessToken,
    accessToken,
    rawRefreshToken: nextRawRefreshToken,
    user: user.toSafeJSON(),
  };
};

export const logoutSession = async (rawRefreshToken) => {
  if (!rawRefreshToken) return;
  const tokenHash = hashToken(rawRefreshToken);
  await RefreshSession.updateOne(
    { tokenHash, revokedAt: null },
    { $set: { revokedAt: new Date(), revokedReason: 'logout' } }
  );
};

export const logoutAllSessions = async (userId) => {
  await Promise.all([
    revokeAllUserSessions(userId, 'logout_all'),
    User.updateOne({ _id: userId }, { $inc: { tokenVersion: 1 } }),
  ]);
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

  if (user && user.isActive !== false) {
    const { rawToken, tokenHash } = generateOpaqueToken(32);
    user.resetPasswordToken = tokenHash;
    user.resetPasswordExpire = new Date(Date.now() + RESET_TOKEN_TTL_MS);
    await user.save({ validateBeforeSave: false });

    await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      token: rawToken,
    });
  }

  return {
    message: 'If an account exists for that email, a password reset link has been sent.',
  };
};

export const resetUserPassword = async ({ token, password }) => {
  const tokenHash = hashToken(token);
  const user = await User.findOne({
    resetPasswordToken: tokenHash,
    resetPasswordExpire: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpire');

  if (!user) {
    throw new ApiError(400, 'Password reset token is invalid or has expired');
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  user.failedLoginAttempts = 0;
  user.lockUntil = undefined;
  await user.save();

  await revokeAllUserSessions(user._id, 'password_reset');

  return {
    message: 'Password reset successful. Please sign in with your new password.',
  };
};

export const verifyUserEmail = async (token) => {
  const tokenHash = hashToken(token);
  const user = await User.findOne({
    emailVerificationToken: tokenHash,
    emailVerificationExpire: { $gt: new Date() },
  }).select('+emailVerificationToken +emailVerificationExpire');

  if (!user) {
    throw new ApiError(400, 'Email verification token is invalid or has expired');
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpire = undefined;
  await user.save({ validateBeforeSave: false });

  return {
    user: user.toSafeJSON(),
    message: 'Email verified successfully.',
  };
};

export const resendVerificationEmail = async ({ authUser, email }) => {
  const targetEmail = authUser?.email || email;
  if (!targetEmail) {
    throw new ApiError(400, 'Email address is required');
  }

  const user = await User.findOne({ email: targetEmail });
  if (user && user.isActive !== false && !user.isEmailVerified) {
    const { rawToken, tokenHash } = generateOpaqueToken(32);
    user.emailVerificationToken = tokenHash;
    user.emailVerificationExpire = new Date(Date.now() + EMAIL_VERIFY_TTL_MS);
    await user.save({ validateBeforeSave: false });

    await sendVerificationEmail({
      to: user.email,
      name: user.name,
      token: rawToken,
    });
  }

  return {
    message: 'If the account requires verification, a new verification link has been sent.',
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

  await revokeAllUserSessions(userId, 'password_changed');
};
