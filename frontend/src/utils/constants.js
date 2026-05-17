// API Endpoints
export const API_ENDPOINTS = {
  AUTH: '/auth',
  HOSTELS: '/hostels',
  BOOKINGS: '/bookings',
  REVIEWS: '/reviews',
  FAVORITES: '/favorites',
  USERS: '/users',
  NOTIFICATIONS: '/notifications',
};

// Hostel Types
export const HOSTEL_TYPES = [
  { value: 'boys', label: 'Boys' },
  { value: 'girls', label: 'Girls' },
  { value: 'coed', label: 'Co-ed' },
];

// Room Types
export const ROOM_TYPES = [
  { value: 'single', label: 'Single', icon: '🛏️' },
  { value: 'double', label: 'Double', icon: '🛏️🛏️' },
  { value: 'triple', label: 'Triple', icon: '🛏️🛏️🛏️' },
  { value: 'dormitory', label: 'Dormitory', icon: '🏠' },
];

// Booking Status
export const BOOKING_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
};

export const BOOKING_STATUS_COLORS = {
  pending: 'warning',
  confirmed: 'success',
  cancelled: 'danger',
  completed: 'info',
};

// Payment Status
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  REFUNDED: 'refunded',
  FAILED: 'failed',
};

// User Roles
export const USER_ROLES = {
  STUDENT: 'student',
  OWNER: 'owner',
  ADMIN: 'admin',
};

// Amenities
export const AMENITIES = [
  { id: 'wifi', label: 'WiFi', icon: '📶' },
  { id: 'ac', label: 'AC', icon: '❄️' },
  { id: 'food', label: 'Meals', icon: '🍽️' },
  { id: 'laundry', label: 'Laundry', icon: '👕' },
  { id: 'parking', label: 'Parking', icon: '🅿️' },
  { id: 'gym', label: 'Gym', icon: '💪' },
  { id: 'library', label: 'Library', icon: '📚' },
  { id: 'cctv', label: 'CCTV', icon: '📹' },
  { id: 'power_backup', label: 'Power Backup', icon: '🔋' },
  { id: 'hot_water', label: 'Hot Water', icon: '🚿' },
  { id: 'study_room', label: 'Study Room', icon: '📖' },
  { id: 'attached_bathroom', label: 'Attached Bath', icon: '🛁' },
  { id: 'tv', label: 'TV', icon: '📺' },
  { id: 'refrigerator', label: 'Fridge', icon: '🧊' },
  { id: 'water_purifier', label: 'RO Water', icon: '💧' },
  { id: 'medical', label: 'Medical', icon: '🏥' },
];

// Pagination
export const ITEMS_PER_PAGE = 12;
export const ITEMS_PER_PAGE_ADMIN = 20;

// Validation Rules
export const VALIDATION_RULES = {
  MIN_PASSWORD_LENGTH: 6,
  MIN_REVIEW_LENGTH: 50,
  MAX_REVIEW_LENGTH: 500,
  MIN_PHONE_LENGTH: 10,
  MAX_PHONE_LENGTH: 15,
};

// Date Formats
export const DATE_FORMATS = {
  DISPLAY: 'MMM dd, yyyy',
  INPUT: 'yyyy-MM-dd',
  READABLE: 'EEEE, MMMM d, yyyy',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'hostel_finder_token',
  USER: 'hostel_finder_user',
  THEME: 'hostel_finder_theme',
  RECENT_SEARCHES: 'hostel_finder_recent_searches',
  FAVORITES: 'hostel_finder_favorites',
};
