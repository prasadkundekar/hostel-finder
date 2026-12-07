import crypto from 'crypto';

export const hashToken = (rawToken) => {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
};

export const generateOpaqueToken = (byteLength = 32) => {
  const rawToken = crypto.randomBytes(byteLength).toString('hex');
  const tokenHash = hashToken(rawToken);
  return { rawToken, tokenHash };
};

