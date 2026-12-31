import crypto from 'node:crypto';
import { env } from '../config/env';
import type { UserRole } from '../models/User';

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padded = input + '='.repeat((4 - (input.length % 4)) % 4);
  return Buffer.from(padded.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
}

function signSegment(data: string): string {
  return base64UrlEncode(crypto.createHmac('sha256', env.jwtSecret).update(data).digest());
}

/**
 * Signs an HS256 JWT token using Node.js built-in crypto.
 */
export function signJwt(payload: { sub: string; email: string; role: UserRole }): string {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: JwtPayload = {
    ...payload,
    iat: now,
    exp: now + env.jwtExpiresInSeconds,
  };
  const body = base64UrlEncode(JSON.stringify(fullPayload));
  const signature = signSegment(`${header}.${body}`);
  return `${header}.${body}.${signature}`;
}

/**
 * Verifies signature and expiration of an HS256 JWT token.
 * Throws an error if the token is malformed, tampered with, or expired.
 */
export function verifyJwt(token: string): JwtPayload {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid token format');
  }

  const [header, body, signature] = parts;
  const expectedSignature = signSegment(`${header}.${body}`);

  const sigBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);

  if (sigBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(sigBuffer, expectedBuffer)) {
    throw new Error('Invalid token signature');
  }

  const payload = JSON.parse(base64UrlDecode(body)) as JwtPayload;
  const now = Math.floor(Date.now() / 1000);

  if (typeof payload.exp !== 'number' || payload.exp <= now) {
    throw new Error('Token has expired');
  }

  return payload;
}
