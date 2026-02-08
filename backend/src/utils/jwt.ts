import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '../config/index.js';
import { AuthPayload } from '../types/index.js';

export function generateToken(payload: AuthPayload): string {
  const options: SignOptions = {
    expiresIn: config.jwtExpiresIn as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, config.jwtSecret, options);
}

export function verifyToken(token: string): AuthPayload {
  return jwt.verify(token, config.jwtSecret) as AuthPayload;
}
