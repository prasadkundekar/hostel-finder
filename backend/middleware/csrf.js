import crypto from 'crypto';
import env from '../config/env.js';
import ApiError from '../utils/apiError.js';

export const REFRESH_COOKIE_NAME = 'hh_refresh_token';
export const CSRF_COOKIE_NAME = 'hh_csrf';
export const CSRF_HEADER_NAME = 'x-csrf-token';

const isSecureCookie = () => env.isProduction || env.cookieSameSite === 'none';

export const setRefreshCookie = (res, rawRefreshToken) => {
  res.cookie(REFRESH_COOKIE_NAME, rawRefreshToken, {
    httpOnly: true,
    secure: isSecureCookie(),
    sameSite: env.cookieSameSite,
    path: '/api/auth',
    maxAge: env.refreshTokenExpireDays * 24 * 60 * 60 * 1000,
  });
};

export const issueCsrfCookie = (res) => {
  const csrfToken = crypto.randomBytes(24).toString('hex');
  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    secure: isSecureCookie(),
    sameSite: env.cookieSameSite,
    path: '/',
    maxAge: env.refreshTokenExpireDays * 24 * 60 * 60 * 1000,
  });
  return csrfToken;
};

export const clearAuthCookies = (res) => {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: isSecureCookie(),
    sameSite: env.cookieSameSite,
    path: '/api/auth',
  });
  res.clearCookie(CSRF_COOKIE_NAME, {
    httpOnly: false,
    secure: isSecureCookie(),
    sameSite: env.cookieSameSite,
    path: '/',
  });
};

const extractOrigin = (value) => {
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
};

export const verifyCsrf = (req, res, next) => {
  const originHeader = req.get('origin');
  const refererHeader = req.get('referer');

  if (originHeader && !env.corsOrigins.includes(originHeader)) {
    return next(new ApiError(403, 'CSRF check failed: untrusted origin'));
  }
  if (!originHeader && refererHeader) {
    const refOrigin = extractOrigin(refererHeader);
    if (!refOrigin || !env.corsOrigins.includes(refOrigin)) {
      return next(new ApiError(403, 'CSRF check failed: untrusted referer'));
    }
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.get(CSRF_HEADER_NAME);

  if (!cookieToken || !headerToken) {
    return next(new ApiError(403, 'Missing CSRF token'));
  }

  const cookieBuf = Buffer.from(String(cookieToken));
  const headerBuf = Buffer.from(String(headerToken));
  if (cookieBuf.length !== headerBuf.length || !crypto.timingSafeEqual(cookieBuf, headerBuf)) {
    return next(new ApiError(403, 'Invalid CSRF token'));
  }

  return next();
};

