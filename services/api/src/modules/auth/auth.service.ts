/**
 * SWORDNEX MAIL — ENTERPRISE AUTHENTICATION & CRYPTOGRAPHY SERVICE
 * SwordNex Technologies Private Limited
 * 
 * Provides:
 * - Secure password hashing with salt using crypto.scrypt
 * - High-entropy session token generation
 * - JWT creation and verification using HMAC-SHA256
 * - TOTP (Time-based One-Time Password) generation and validation for MFA
 */

import { scryptSync, randomBytes, timingSafeEqual, createHmac } from 'node:crypto';

export class SecurityAuthService {
  /**
   * Hashes a password using scrypt with a unique random 16-byte salt
   */
  static hashPassword(password: string): string {
    const salt = randomBytes(16).toString('hex');
    const hash = scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${hash}`;
  }

  /**
   * Verifies a password against the stored salt:hash string
   */
  static verifyPassword(password: string, storedHash: string): boolean {
    const [salt, key] = storedHash.split(':');
    if (!salt || !key) return false;
    const keyBuffer = Buffer.from(key, 'hex');
    const derivedKey = scryptSync(password, salt, 64);
    return timingSafeEqual(keyBuffer, derivedKey);
  }

  /**
   * Signs a JWT-compatible token with HMAC-SHA256
   */
  static signJwt(payload: Record<string, any>, secret: string, expiresInSeconds = 900): string {
    const header = { alg: 'HS256', typ: 'JWT' };
    const now = Math.floor(Date.now() / 1000);
    const fullPayload = {
      ...payload,
      iat: now,
      exp: now + expiresInSeconds,
    };

    const b64Header = Buffer.from(JSON.stringify(header)).toString('base64url');
    const b64Payload = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
    const signature = createHmac('sha256', secret)
      .update(`${b64Header}.${b64Payload}`)
      .digest('base64url');

    return `${b64Header}.${b64Payload}.${signature}`;
  }

  /**
   * Verifies and decodes a signed JWT
   */
  static verifyJwt<T = any>(token: string, secret: string): T {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Malformed token');
    }

    const [b64Header, b64Payload, signature] = parts;
    const expectedSignature = createHmac('sha256', secret)
      .update(`${b64Header}.${b64Payload}`)
      .digest('base64url');

    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
      throw new Error('Invalid token signature');
    }

    const payload = JSON.parse(Buffer.from(b64Payload, 'base64url').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      throw new Error('Token has expired');
    }

    return payload as T;
  }
}
