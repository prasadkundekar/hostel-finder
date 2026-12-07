import jwt from 'jsonwebtoken';
import env from '../config/env.js';

const generateToken = (userId, tokenVersion = 0, expiresIn = env.accessTokenExpire) => {
  return jwt.sign({ id: userId, tv: tokenVersion, typ: 'access' }, env.jwtSecret, {
    expiresIn,
  });
};

export default generateToken;
