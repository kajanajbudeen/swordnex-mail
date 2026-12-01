import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { config } from '../config/index.js';
import { EncryptionService } from './encryption.service.js';

export interface TokenPayload {
  sub: string;
  email: string;
  role:
    | 'SUPERADMIN'
    | 'PLATFORM_ADMIN'
    | 'SECURITY_ADMIN'
    | 'SUPPORT_ADMIN'
    | 'FINANCE_ADMIN'
    | 'ORG_OWNER'
    | 'ORG_ADMIN'
    | 'DOMAIN_ADMIN'
    | 'DEPARTMENT_ADMIN'
    | 'BILLING_ADMIN'
    | 'COMPLIANCE_OFFICER'
    | 'AUDITOR'
    | 'ADMIN'
    | 'USER'
    | 'DELEGATED_USER';
  domainId?: string | null;
  mailboxId?: string | null;
  jti?: string;
  familyId?: string;
}

export interface StoredRefreshToken {
  tokenId: string;
  familyId: string;
  userId: string;
  isUsed: boolean;
  expiresAt: number;
}

export class AuthService {
  private static readonly BCRYPT_ROUNDS = 12;

  // Active refresh token family registry for reuse detection
  private static readonly refreshRegistry = new Map<string, StoredRefreshToken>();

  public static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.BCRYPT_ROUNDS);
  }

  public static async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  public static signAccessToken(payload: TokenPayload): string {
    const cleanPayload = { ...payload };
    delete cleanPayload.jti;
    return jwt.sign(cleanPayload, config.jwt.accessSecret, {
      expiresIn: config.jwt.accessExpiresIn as any,
    });
  }

  public static signRefreshToken(payload: TokenPayload): { token: string; tokenId: string; familyId: string } {
    const tokenId = crypto.randomUUID();
    const familyId = payload.familyId || crypto.randomUUID();
    const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days

    const token = jwt.sign(
      {
        ...payload,
        jti: tokenId,
        familyId,
      },
      config.jwt.refreshSecret,
      {
        expiresIn: config.jwt.refreshExpiresIn as any,
      }
    );

    // Register token in tracking map
    this.refreshRegistry.set(tokenId, {
      tokenId,
      familyId,
      userId: payload.sub,
      isUsed: false,
      expiresAt,
    });

    return { token, tokenId, familyId };
  }

  public static verifyAccessToken(token: string): TokenPayload {
    return jwt.verify(token, config.jwt.accessSecret) as TokenPayload;
  }

  public static verifyRefreshToken(token: string): TokenPayload {
    return jwt.verify(token, config.jwt.refreshSecret) as TokenPayload;
  }

  /**
   * Rotates a refresh token. Detects token reuse attacks and invalidates the entire token family.
   */
  public static rotateRefreshToken(oldToken: string): {
    accessToken: string;
    refreshToken: string;
    payload: TokenPayload;
  } {
    let payload: TokenPayload;
    try {
      payload = this.verifyRefreshToken(oldToken);
    } catch (err: any) {
      throw new Error(`Invalid or expired refresh token: ${err.message}`);
    }

    const tokenId = payload.jti;
    const familyId = payload.familyId;

    if (!tokenId || !familyId) {
      throw new Error('Malformed refresh token without family identifier');
    }

    const record = this.refreshRegistry.get(tokenId);

    // If record doesn't exist (e.g. revoked or expired), reject
    if (!record) {
      throw new Error('Invalid, expired, or revoked refresh token');
    }

    // REUSE DETECTION: If token was already used, someone stole a copy of an old refresh token!
    if (record.isUsed) {
      // Invalidate all tokens in this family immediately
      for (const [key, item] of this.refreshRegistry.entries()) {
        if (item.familyId === familyId) {
          this.refreshRegistry.delete(key);
        }
      }
      throw new Error('SECURITY_ALERT: Refresh token reuse detected! All active sessions in this family have been revoked.');
    }

    // Mark current token as used
    record.isUsed = true;

    // Issue fresh token pair in the same family
    const nextFamilyPayload: TokenPayload = {
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      domainId: payload.domainId,
      mailboxId: payload.mailboxId,
      familyId,
    };

    const newAccessToken = this.signAccessToken(nextFamilyPayload);
    const { token: newRefreshToken } = this.signRefreshToken(nextFamilyPayload);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      payload: nextFamilyPayload,
    };
  }

  // --- RFC 6238 Standard TOTP Implementation (HMAC-SHA1) with Encrypted Secrets ---

  public static generate2FASecret(email: string): { secret: string; encryptedSecret: string; otpauthUrl: string } {
    const rawSecret = crypto.randomBytes(20).toString('hex').substring(0, 32).toUpperCase();
    const encodedIssuer = encodeURIComponent(config.twoFactor.serviceName);
    const encodedEmail = encodeURIComponent(email);
    const otpauthUrl = `otpauth://totp/${encodedIssuer}:${encodedEmail}?secret=${rawSecret}&issuer=${encodedIssuer}&algorithm=SHA1&digits=6&period=30`;
    
    // Store encrypted secret
    const encryptedSecret = EncryptionService.encrypt(rawSecret);

    return { secret: rawSecret, encryptedSecret, otpauthUrl };
  }

  public static verify2FACode(secretOrEncrypted: string, token: string): boolean {
    const code = token.trim();
    if (!/^\d{6}$/.test(code)) return false;

    // Decrypt secret if it is encrypted
    const rawSecret = secretOrEncrypted.includes(':')
      ? EncryptionService.decrypt(secretOrEncrypted)
      : secretOrEncrypted;

    // Check current window and +/- 1 window (30s drift)
    const currentStep = Math.floor(Date.now() / 1000 / 30);
    for (let step = currentStep - 1; step <= currentStep + 1; step++) {
      const generated = this.generateTOTP(rawSecret, step);
      if (generated === code) return true;
    }
    return false;
  }

  private static generateTOTP(secret: string, step: number): string {
    const buffer = Buffer.alloc(8);
    buffer.writeBigInt64BE(BigInt(step));
    const hmac = crypto.createHmac('sha1', Buffer.from(secret, 'utf-8')).update(buffer).digest();
    const offset = hmac[hmac.length - 1] & 0xf;
    const binary =
      ((hmac[offset] & 0x7f) << 24) |
      ((hmac[offset + 1] & 0xff) << 16) |
      ((hmac[offset + 2] & 0xff) << 8) |
      (hmac[offset + 3] & 0xff);
    const otp = binary % 1000000;
    return otp.toString().padStart(6, '0');
  }
}
