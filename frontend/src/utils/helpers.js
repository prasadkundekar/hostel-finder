// Date formatting
export const formatDate = (date, format = 'MMM dd, yyyy') => {
  const d = new Date(date);
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return d.toLocaleDateString('en-IN', options);
};

export const formatDateRange = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  return `${formatDate(startDate)} to ${formatDate(endDate)} (${days} nights)`;
};

export const getDaysDifference = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
};

// Price formatting
export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

export const formatPriceCompact = (price) => {
  if (price >= 1000000) return `₹${(price / 1000000).toFixed(1)}M`;
  if (price >= 1000) return `₹${(price / 1000).toFixed(1)}K`;
  return `₹${price}`;
};

// Status badges
export const getStatusColor = (status) => {
  const colors = {
    confirmed: 'success',
    pending: 'warning',
    cancelled: 'danger',
    completed: 'info',
    active: 'success',
    inactive: 'danger',
    approved: 'success',
    rejected: 'danger',
  };
  return colors[status] || 'primary';
};

export const getStatusLabel = (status) => {
  const labels = {
    confirmed: 'Confirmed',
    pending: 'Pending',
    cancelled: 'Cancelled',
    completed: 'Completed',
    active: 'Active',
    inactive: 'Inactive',
    approved: 'Approved',
    rejected: 'Rejected',
  };
  return labels[status] || status.charAt(0).toUpperCase() + status.slice(1);
};

// Rating formatting
export const formatRating = (rating) => {
  return rating ? rating.toFixed(1) : 'No ratings';
};

export const getRatingColor = (rating) => {
  if (rating >= 4.5) return 'text-green-600';
  if (rating >= 3.5) return 'text-blue-600';
  if (rating >= 2.5) return 'text-amber-600';
  return 'text-red-600';
};

// Text truncation
export const truncateText = (text, length = 100) => {
  if (!text) return '';
  return text.length > length ? text.substring(0, length) + '...' : text;
};

// Slug generation
export const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// Array helpers
export const groupBy = (array, key) => {
  return array.reduce((group, item) => {
    const groupKey = item[key];
    group[groupKey] = group[groupKey] ?? [];
    group[groupKey].push(item);
    return group;
  }, {});
};

export const uniqueBy = (array, key) => {
  return [...new Map(array.map(item => [item[key], item])).values()];
};

// Number formatting
export const formatNumber = (num) => {
  return new Intl.NumberFormat('en-IN').format(num);
};

export const getOrdinalNumber = (num) => {
  const suffixes = ['th', 'st', 'nd', 'rd'];
  const v = num % 100;
  return num + (suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]);
};

// Currency conversion (future use)
export const convertCurrency = (amount, from = 'INR', to = 'USD') => {
  // Placeholder for real conversion API
  const rates = { 'INR': 1, 'USD': 0.012 };
  return (amount * rates[to]) / rates[from];
};

// Distance formatter
export const formatDistance = (km) => {
  return km < 1 ? `${(km * 1000).toFixed(0)}m` : `${km.toFixed(1)}km`;
};

// Time difference
export const getTimeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + ' years ago';
  
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + ' months ago';
  
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + ' days ago';
  
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + ' hours ago';
  
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + ' minutes ago';
  
  return 'Just now';
};
