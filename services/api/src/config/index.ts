import crypto from 'node:crypto';

const isProduction = process.env.NODE_ENV === 'production';

// In production, enforce that all critical secrets are supplied via environment variables
if (isProduction) {
  const missingSecrets: string[] = [];
  if (!process.env.JWT_ACCESS_SECRET || process.env.JWT_ACCESS_SECRET.includes('super_secure_key_2026')) {
    missingSecrets.push('JWT_ACCESS_SECRET');
  }
  if (!process.env.JWT_REFRESH_SECRET || process.env.JWT_REFRESH_SECRET.includes('super_secure_key_2026')) {
    missingSecrets.push('JWT_REFRESH_SECRET');
  }
  if (!process.env.ENCRYPTION_KEY || process.env.ENCRYPTION_KEY.includes('default_aes256')) {
    missingSecrets.push('ENCRYPTION_KEY');
  }

  if (missingSecrets.length > 0) {
    throw new Error(
      `[SWORDNEX FATAL SECURITY CONFIGURATION ERROR]\n` +
      `The platform cannot start in production mode because the following required secrets are missing or using insecure default values:\n` +
      missingSecrets.map((s) => `  - ${s}`).join('\n') +
      `\nPlease supply strong, unique secrets via environment variables before deploying to production.`
    );
  }
}

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '4000', 10),
  databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/swordnex_mail?schema=public',
  
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || 'swordnex_access_jwt_secret_super_secure_key_2026_x99',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'swordnex_refresh_jwt_secret_super_secure_key_2026_r77',
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  encryptionKey: process.env.ENCRYPTION_KEY || 'swordnex_secure_encryption_key_2026_default_aes256',

  // Strictly prevent seeding test accounts in production environments
  seedTestAccounts: !isProduction && (process.env.SEED_TEST_ACCOUNTS === 'true' || process.env.SEED_TEST_ACCOUNTS !== 'false'),

  mail: {
    smtpHost: process.env.SMTP_HOST || 'mail.swordnex.com',
    smtpPort: parseInt(process.env.SMTP_PORT || '587', 10),
    smtpUser: process.env.SMTP_USER || 'admin@swordnex.com',
    smtpPass: process.env.SMTP_PASS || '',
    smtpSecure: process.env.SMTP_SECURE === 'true',
    imapHost: process.env.IMAP_HOST || 'mail.swordnex.com',
    imapPort: parseInt(process.env.IMAP_PORT || '993', 10),
    imapTls: process.env.IMAP_TLS !== 'false',
  },

  cors: {
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',')
      : ['http://localhost:3000', 'https://mail.swordnex.com', 'https://admin.swordnex.com', 'https://account.swordnex.com'],
  },

  twoFactor: {
    serviceName: 'SwordNex Mail',
  },
};
