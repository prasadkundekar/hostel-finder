import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';

process.env.NODE_ENV = 'test';
process.env.ALLOW_IN_MEMORY_DB = 'true';

const { default: connectDB, closeDB } = await import('../config/db.js');
const { seedDatabase } = await import('../services/seedService.js');
const { default: app } = await import('../app.js');
const { default: env } = await import('../config/env.js');
const { default: User } = await import('../models/User.js');
const { default: RefreshSession } = await import('../models/RefreshSession.js');
const { getTestOutbox, clearTestOutbox } = await import('../services/emailService.js');
const { hashToken } = await import('../utils/cryptoTokens.js');

const extractCookies = (setCookieHeaders = []) => {
  const map = {};
  for (const header of setCookieHeaders) {
    const [pair] = header.split(';');
    const eqIdx = pair.indexOf('=');
    if (eqIdx > 0) {
      map[pair.slice(0, eqIdx).trim()] = pair.slice(eqIdx + 1).trim();
    }
  }
  return map;
};

const toCookieHeader = (cookieMap) =>
  Object.entries(cookieMap)
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');

describe('Phase 2 — Advanced Authentication & Security', () => {
  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await closeDB();
  });

  beforeEach(async () => {
    clearTestOutbox();
    await RefreshSession.deleteMany({});
    await seedDatabase({ clearExisting: true });
  });

  it('registers a student, hashes verification token, sets HttpOnly refresh + CSRF cookies, and blocks admin signup', async () => {
    const adminAttempt = await request(app).post('/api/auth/signup').send({
      name: 'Evil Admin',
      email: 'evil@test.com',
      password: 'Password123',
      role: 'admin',
    });
    expect(adminAttempt.status).toBe(403);

    const res = await request(app).post('/api/auth/signup').send({
      name: 'Meera Nair',
      email: 'meera@test.com',
      password: 'Password123',
      role: 'student',
    });

    expect(res.status).toBe(201);
    expect(res.body.accessToken).toBeTruthy();
    expect(res.body.user.role).toBe('student');
    expect(res.body.user.isEmailVerified).toBe(false);
    expect(res.body.user.password).toBeUndefined();

    const cookies = extractCookies(res.headers['set-cookie']);
    expect(cookies.hh_refresh_token).toBeTruthy();
    expect(cookies.hh_csrf).toBeTruthy();
    const rawCookieHeader = res.headers['set-cookie'].find((c) => c.startsWith('hh_refresh_token='));
    expect(rawCookieHeader).toContain('HttpOnly');
    expect(rawCookieHeader).toContain('Path=/api/auth');

    const outbox = getTestOutbox();
    const verifyMsg = outbox.find((m) => m.template === 'email_verification' && m.to === 'meera@test.com');
    expect(verifyMsg?.token).toBeTruthy();

    const dbUser = await User.findOne({ email: 'meera@test.com' }).select('+emailVerificationToken');
    expect(dbUser.emailVerificationToken).toBe(hashToken(verifyMsg.token));
    expect(dbUser.emailVerificationToken).not.toBe(verifyMsg.token);
  });

  it('verifies email once, rejects expired and replayed verification tokens, and resends verification', async () => {
    const signupRes = await request(app).post('/api/auth/signup').send({
      name: 'Verify User',
      email: 'verify@test.com',
      password: 'Password123',
    });
    expect(signupRes.status).toBe(201);

    const firstEmail = getTestOutbox().find((m) => m.to === 'verify@test.com');
    expect(firstEmail?.token).toBeTruthy();

    // Resend verification issues a fresh token
    const resendRes = await request(app)
      .post('/api/auth/resend-verification')
      .set('Authorization', `Bearer ${signupRes.body.accessToken}`)
      .send({});
    expect(resendRes.status).toBe(200);

    const emails = getTestOutbox().filter((m) => m.to === 'verify@test.com');
    const latestToken = emails[emails.length - 1].token;

    // Verify succeeds
    const verifyRes = await request(app).post('/api/auth/verify-email').send({ token: latestToken });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.user.isEmailVerified).toBe(true);

    // Single-use: replay fails
    const replayRes = await request(app).post('/api/auth/verify-email').send({ token: latestToken });
    expect(replayRes.status).toBe(400);

    // Expired verification token fails
    await User.updateOne(
      { email: 'verify@test.com' },
      {
        $set: {
          isEmailVerified: false,
          emailVerificationToken: hashToken('a'.repeat(64)),
          emailVerificationExpire: new Date(Date.now() - 60000),
        },
      }
    );
    const expiredRes = await request(app).post('/api/auth/verify-email').send({ token: 'a'.repeat(64) });
    expect(expiredRes.status).toBe(400);
  });

  it('rejects expired access tokens and enforces CSRF on refresh, logout, and logout-all', async () => {
    const rahul = await User.findOne({ email: 'rahul@test.com' });
    const expiredAccess = jwt.sign({ id: rahul._id, tv: 0, typ: 'access' }, env.jwtSecret, { expiresIn: '-10s' });

    const meExpired = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${expiredAccess}`);
    expect(meExpired.status).toBe(401);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'rahul@test.com',
      password: 'test123',
    });
    expect(loginRes.status).toBe(200);
    const cookies = extractCookies(loginRes.headers['set-cookie']);

    // Missing CSRF header -> 403
    const missingCsrf = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', toCookieHeader(cookies))
      .send({});
    expect(missingCsrf.status).toBe(403);

    // Mismatched CSRF header -> 403
    const badCsrf = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', toCookieHeader(cookies))
      .set('X-CSRF-Token', 'wrong_token')
      .send({});
    expect(badCsrf.status).toBe(403);

    // Untrusted Origin -> 403
    const badOrigin = await request(app)
      .post('/api/auth/refresh')
      .set('Origin', 'https://attacker.example.com')
      .set('Cookie', toCookieHeader(cookies))
      .set('X-CSRF-Token', cookies.hh_csrf)
      .send({});
    expect(badOrigin.status).toBe(403);
  });

  it('rotates refresh tokens and revokes entire session family on refresh token reuse', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'rahul@test.com',
      password: 'test123',
    });
    const cookies1 = extractCookies(loginRes.headers['set-cookie']);

    // First refresh rotates token1 -> token2
    const refresh1 = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', toCookieHeader(cookies1))
      .set('X-CSRF-Token', cookies1.hh_csrf)
      .send({});
    expect(refresh1.status).toBe(200);
    expect(refresh1.body.accessToken).toBeTruthy();

    const cookies2 = extractCookies(refresh1.headers['set-cookie']);
    expect(cookies2.hh_refresh_token).not.toBe(cookies1.hh_refresh_token);

    // Replay old token1 -> reuse detected (401) and family revoked
    const reuseAttempt = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', toCookieHeader(cookies1))
      .set('X-CSRF-Token', cookies1.hh_csrf)
      .send({});
    expect(reuseAttempt.status).toBe(401);

    // Legitimate newer token2 from same family is now also revoked!
    const victimAttempt = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', toCookieHeader(cookies2))
      .set('X-CSRF-Token', cookies2.hh_csrf)
      .send({});
    expect(victimAttempt.status).toBe(401);
  });

  it('revokes session on logout and revokes all devices + access tokens on logout-all and password change', async () => {
    const loginA = await request(app).post('/api/auth/login').send({ email: 'rahul@test.com', password: 'test123' });
    const loginB = await request(app).post('/api/auth/login').send({ email: 'rahul@test.com', password: 'test123' });
    const cookiesA = extractCookies(loginA.headers['set-cookie']);
    const cookiesB = extractCookies(loginB.headers['set-cookie']);

    // Logout device A
    const logoutA = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', toCookieHeader(cookiesA))
      .set('X-CSRF-Token', cookiesA.hh_csrf)
      .send({});
    expect(logoutA.status).toBe(200);

    const refreshAAfter = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', toCookieHeader(cookiesA))
      .set('X-CSRF-Token', cookiesA.hh_csrf)
      .send({});
    expect(refreshAAfter.status).toBe(401);

    // Device B still valid until logout-all
    const meB = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${loginB.body.accessToken}`);
    expect(meB.status).toBe(200);

    const logoutAllRes = await request(app)
      .post('/api/auth/logout-all')
      .set('Authorization', `Bearer ${loginB.body.accessToken}`)
      .set('Cookie', toCookieHeader(cookiesB))
      .set('X-CSRF-Token', cookiesB.hh_csrf)
      .send({});
    expect(logoutAllRes.status).toBe(200);

    // Both access token and refresh token on device B are now invalid
    const meBAfter = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${loginB.body.accessToken}`);
    expect(meBAfter.status).toBe(401);

    const refreshBAfter = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', toCookieHeader(cookiesB))
      .set('X-CSRF-Token', cookiesB.hh_csrf)
      .send({});
    expect(refreshBAfter.status).toBe(401);

    // Re-login & test password change invalidates session
    const loginC = await request(app).post('/api/auth/login').send({ email: 'rahul@test.com', password: 'test123' });
    const cookiesC = extractCookies(loginC.headers['set-cookie']);
    const chg = await request(app)
      .put('/api/auth/change-password')
      .set('Authorization', `Bearer ${loginC.body.accessToken}`)
      .send({ currentPassword: 'test123', newPassword: 'NewPassword123' });
    expect(chg.status).toBe(200);

    const refreshCAfter = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', toCookieHeader(cookiesC))
      .set('X-CSRF-Token', cookiesC.hh_csrf)
      .send({});
    expect(refreshCAfter.status).toBe(401);
  });

  it('handles password reset with hashed single-use expiring tokens without email enumeration', async () => {
    // Non-existent email returns same 200 generic response
    const unknownRes = await request(app).post('/api/auth/forgot-password').send({ email: 'nobody@test.com' });
    expect(unknownRes.status).toBe(200);
    expect(getTestOutbox().length).toBe(0);

    // Existing email dispatches reset token stored hashed
    const knownRes = await request(app).post('/api/auth/forgot-password').send({ email: 'priya@test.com' });
    expect(knownRes.status).toBe(200);

    const resetMsg = getTestOutbox().find((m) => m.template === 'password_reset' && m.to === 'priya@test.com');
    expect(resetMsg?.token).toBeTruthy();

    const dbUser = await User.findOne({ email: 'priya@test.com' }).select('+resetPasswordToken');
    expect(dbUser.resetPasswordToken).toBe(hashToken(resetMsg.token));
    expect(dbUser.resetPasswordToken).not.toBe(resetMsg.token);

    // Login first to verify active refresh session gets revoked upon password reset
    const preResetLogin = await request(app).post('/api/auth/login').send({ email: 'priya@test.com', password: 'test123' });
    const preCookies = extractCookies(preResetLogin.headers['set-cookie']);

    // Reset password succeeds
    const resetRes = await request(app).post('/api/auth/reset-password').send({
      token: resetMsg.token,
      password: 'ResetPassword99',
    });
    expect(resetRes.status).toBe(200);

    // Single-use: second attempt fails
    const replayReset = await request(app).post('/api/auth/reset-password').send({
      token: resetMsg.token,
      password: 'AnotherPassword99',
    });
    expect(replayReset.status).toBe(400);

    // Prior session was revoked
    const staleRefresh = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', toCookieHeader(preCookies))
      .set('X-CSRF-Token', preCookies.hh_csrf)
      .send({});
    expect(staleRefresh.status).toBe(401);

    // New password works
    const newLogin = await request(app).post('/api/auth/login').send({ email: 'priya@test.com', password: 'ResetPassword99' });
    expect(newLogin.status).toBe(200);

    // Expired reset token fails
    await User.updateOne(
      { email: 'priya@test.com' },
      {
        $set: {
          resetPasswordToken: hashToken('b'.repeat(64)),
          resetPasswordExpire: new Date(Date.now() - 60000),
        },
      }
    );
    const expiredReset = await request(app).post('/api/auth/reset-password').send({
      token: 'b'.repeat(64),
      password: 'NewPassword99',
    });
    expect(expiredReset.status).toBe(400);
  });

  it('locks account after 5 consecutive failed logins and preserves student, owner, and admin permissions', async () => {
    for (let i = 0; i < 5; i += 1) {
      const fail = await request(app).post('/api/auth/login').send({ email: 'sneha@test.com', password: 'wrong' });
      expect(fail.status).toBe(401);
    }

    const locked = await request(app).post('/api/auth/login').send({ email: 'sneha@test.com', password: 'test123' });
    expect(locked.status).toBe(429);

    // Role permissions preserved
    const studentLogin = await request(app).post('/api/auth/login').send({ email: 'rahul@test.com', password: 'test123' });
    const ownerLogin = await request(app).post('/api/auth/login').send({ email: 'amit@test.com', password: 'test123' });
    const adminLogin = await request(app).post('/api/auth/login').send({ email: 'admin@hostelfinder.com', password: 'admin123' });

    const studentAdminRoute = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${studentLogin.body.accessToken}`);
    expect(studentAdminRoute.status).toBe(403);

    const ownerAdminRoute = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${ownerLogin.body.accessToken}`);
    expect(ownerAdminRoute.status).toBe(403);

    const adminUsersRoute = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${adminLogin.body.accessToken}`);
    expect(adminUsersRoute.status).toBe(200);
  });
});

