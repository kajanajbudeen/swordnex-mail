import crypto from 'node:crypto';
import { config } from '../config/index.js';

export class EncryptionService {
  private static readonly ALGORITHM = 'aes-256-gcm';
  private static readonly IV_LENGTH = 12; // 96 bits for GCM
  private static readonly AUTH_TAG_LENGTH = 16;

  private static getKey(): Buffer {
    const rawKey = config.encryptionKey || process.env.ENCRYPTION_KEY || 'swordnex_secure_encryption_key_2026_default_aes256';
    return crypto.createHash('sha256').update(rawKey).digest();
  }

  /**
   * Encrypt plaintext string using AES-256-GCM.
   * Returns formatted string: iv:authTag:ciphertext (hex encoded)
   */
  public static encrypt(plainText: string): string {
    if (!plainText) return '';
    const iv = crypto.randomBytes(this.IV_LENGTH);
    const cipher = crypto.createCipheriv(this.ALGORITHM, this.getKey(), iv, {
      authTagLength: this.AUTH_TAG_LENGTH,
    });

    let encrypted = cipher.update(plainText, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');

    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
  }

  /**
   * Decrypt formatted ciphertext (iv:authTag:ciphertext) using AES-256-GCM.
   */
  public static decrypt(cipherData: string): string {
    if (!cipherData) return '';
    const parts = cipherData.split(':');
    if (parts.length !== 3) {
      // Return raw string if not encrypted in expected format (e.g. legacy cleartext)
      return cipherData;
    }

    const [ivHex, authTagHex, encryptedHex] = parts;
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');

    const decipher = crypto.createDecipheriv(this.ALGORITHM, this.getKey(), iv, {
      authTagLength: this.AUTH_TAG_LENGTH,
    });
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }
}
