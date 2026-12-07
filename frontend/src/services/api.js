import axios from 'axios';

let accessToken = null;
let refreshPromise = null;
let csrfPromise = null;
let onSessionExpiredCallback = null;
let onSessionRefreshedCallback = null;

export const setAccessToken = (token) => {
  accessToken = token || null;
};

export const getAccessToken = () => accessToken;

export const registerSessionHandlers = ({ onRefreshed, onExpired } = {}) => {
  onSessionRefreshedCallback = onRefreshed || null;
  onSessionExpiredCallback = onExpired || null;
};

export const readCookie = (name) => {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : null;
};

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

export const ensureCsrfToken = async () => {
  const existing = readCookie('hh_csrf');
  if (existing) return existing;
  if (!csrfPromise) {
    csrfPromise = api
      .get('/auth/csrf-token')
      .then(({ data }) => readCookie('hh_csrf') || data.csrfToken)
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
};

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  const csrf = readCookie('hh_csrf');
  if (csrf) {
    config.headers['X-CSRF-Token'] = csrf;
  }
  return config;
});

const SKIP_REFRESH_PATHS = [
  '/auth/login',
  '/auth/signup',
  '/auth/refresh',
  '/auth/logout',
  '/auth/reset-password',
  '/auth/verify-email',
];

export const refreshAccessToken = async () => {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const csrf = await ensureCsrfToken();
      const { data } = await api.post(
        '/auth/refresh',
        {},
        { headers: csrf ? { 'X-CSRF-Token': csrf } : {} }
      );
      const nextToken = data.accessToken || data.token;
      setAccessToken(nextToken);
      onSessionRefreshedCallback?.(data.user, nextToken);
      return nextToken;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || '';

    const shouldSkip = SKIP_REFRESH_PATHS.some((path) => url.includes(path));

    if (status === 401 && originalRequest && !originalRequest._retry && !shouldSkip) {
      originalRequest._retry = true;
      try {
        const nextToken = await refreshAccessToken();
        if (nextToken) {
          originalRequest.headers.Authorization = `Bearer ${nextToken}`;
          return api(originalRequest);
        }
      } catch {
        setAccessToken(null);
        onSessionExpiredCallback?.();
      }
    }

    return Promise.reject(error);
  }
);

export default api;
