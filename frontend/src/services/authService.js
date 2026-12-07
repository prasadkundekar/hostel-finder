import api, { ensureCsrfToken, setAccessToken } from './api';

export const authService = {
  getCsrfToken: () => api.get('/auth/csrf-token'),
  signup: (data) => api.post('/auth/signup', data),
  login: (email, password) => api.post('/auth/login', { email, password }),
  refresh: async () => {
    const csrf = await ensureCsrfToken();
    return api.post('/auth/refresh', {}, { headers: csrf ? { 'X-CSRF-Token': csrf } : {} });
  },
  logout: async () => {
    try {
      const csrf = await ensureCsrfToken();
      await api.post('/auth/logout', {}, { headers: csrf ? { 'X-CSRF-Token': csrf } : {} });
    } finally {
      setAccessToken(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },
  logoutAll: async () => {
    try {
      const csrf = await ensureCsrfToken();
      await api.post('/auth/logout-all', {}, { headers: csrf ? { 'X-CSRF-Token': csrf } : {} });
    } finally {
      setAccessToken(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
  verifyEmail: (token) => api.post('/auth/verify-email', { token }),
  resendVerification: (email) =>
    api.post('/auth/resend-verification', email ? { email } : {}),
  changePassword: (currentPassword, newPassword) =>
    api.put('/auth/change-password', { currentPassword, newPassword }),
  getMe: () => api.get('/auth/me'),
};
