import jwt from 'jsonwebtoken';
import env from '../config/env.js';

const generateToken = (userId, tokenVersion = 0) => {
  return jwt.sign({ id: userId, tv: tokenVersion }, env.jwtSecret, {
    expiresIn: env.jwtExpire,
  });
};

export default generateToken;
