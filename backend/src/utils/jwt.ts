import 'dotenv/config';
import jwt from 'jsonwebtoken';
import { AuthPayload } from '../types/auth';

const jwtSecret = process.env.JWT_SECRET ?? '';

if (!jwtSecret) {
  throw new Error('JWT_SECRET is missing in environment variables.');
}

const jwtExpiresIn = (process.env.JWT_EXPIRES_IN || '8h') as jwt.SignOptions['expiresIn'];

export function signAuthToken(payload: AuthPayload): string {
  return jwt.sign(payload, jwtSecret, { expiresIn: jwtExpiresIn });
}

export function verifyAuthToken(token: string): AuthPayload {
  return jwt.verify(token, jwtSecret) as unknown as AuthPayload;
}
