import { VALIDATION_RULES } from './constants';

// Email validation
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// Password validation
export const validatePassword = (password) => {
  if (password.length < VALIDATION_RULES.MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${VALIDATION_RULES.MIN_PASSWORD_LENGTH} characters`;
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least one number';
  }
  return null;
};

// Phone validation
export const validatePhone = (phone) => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length < VALIDATION_RULES.MIN_PHONE_LENGTH) {
    return `Phone number must be at least ${VALIDATION_RULES.MIN_PHONE_LENGTH} digits`;
  }
  if (cleaned.length > VALIDATION_RULES.MAX_PHONE_LENGTH) {
    return `Phone number cannot exceed ${VALIDATION_RULES.MAX_PHONE_LENGTH} digits`;
  }
  return null;
};

// Booking form validation
export const validateBookingForm = (formData) => {
  const errors = {};

  if (!formData.checkIn) {
    errors.checkIn = 'Check-in date is required';
  }

  if (!formData.checkOut) {
    errors.checkOut = 'Check-out date is required';
  }

  if (formData.checkIn && formData.checkOut) {
    const checkIn = new Date(formData.checkIn);
    const checkOut = new Date(formData.checkOut);

    if (checkIn >= checkOut) {
      errors.checkOut = 'Check-out date must be after check-in date';
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (checkIn < today) {
      errors.checkIn = 'Check-in date cannot be in the past';
    }
  }

  if (!formData.guests || formData.guests < 1) {
    errors.guests = 'Number of guests must be at least 1';
  }

  return errors;
};

// Review validation
export const validateReview = (review) => {
  const errors = {};

  if (!review.rating || review.rating < 1 || review.rating > 5) {
    errors.rating = 'Rating must be between 1 and 5';
  }

  if (!review.title || review.title.trim().length < 3) {
    errors.title = 'Review title must be at least 3 characters';
  }

  if (!review.comment || review.comment.length < VALIDATION_RULES.MIN_REVIEW_LENGTH) {
    errors.comment = `Review must be at least ${VALIDATION_RULES.MIN_REVIEW_LENGTH} characters`;
  }

  if (review.comment && review.comment.length > VALIDATION_RULES.MAX_REVIEW_LENGTH) {
    errors.comment = `Review cannot exceed ${VALIDATION_RULES.MAX_REVIEW_LENGTH} characters`;
  }

  return errors;
};

// Profile update validation
export const validateProfileUpdate = (profile) => {
  const errors = {};

  if (!profile.name || profile.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters';
  }

  if (profile.phone && validatePhone(profile.phone)) {
    errors.phone = validatePhone(profile.phone);
  }

  return errors;
};

// File validation
export const validateImageFile = (file) => {
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

  if (!file) return 'File is required';
  if (file.size > MAX_SIZE) return 'File size must be less than 5MB';
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Only JPEG, PNG, and WebP images are allowed';
  }
  return null;
};

// Search validation
export const validateSearchQuery = (query) => {
  if (!query || query.trim().length === 0) {
    return 'Search query is required';
  }
  if (query.length > 100) {
    return 'Search query cannot exceed 100 characters';
  }
  return null;
};

// Form field validators
export const createValidator = (rules) => {
  return (value) => {
    for (const rule of rules) {
      const error = rule(value);
      if (error) return error;
    }
    return null;
  };
};

export const required = (message = 'This field is required') => (value) => {
  return value ? null : message;
};

export const minLength = (length, message = null) => (value) => {
  if (!value) return null;
  return value.length >= length ? null : message || `Must be at least ${length} characters`;
};

export const maxLength = (length, message = null) => (value) => {
  if (!value) return null;
  return value.length <= length ? null : message || `Cannot exceed ${length} characters`;
};

export const pattern = (regex, message = 'Invalid format') => (value) => {
  if (!value) return null;
  return regex.test(value) ? null : message;
};

export const custom = (fn, message) => (value) => {
  return fn(value) ? null : message;
};
