import { PORTS } from './constants.js';

export interface IAppConfig {
  nodeEnv: 'development' | 'production' | 'test';
  appName: string;
  baseDomain: string;
  apiPort: number;
  apiUrl: string;
  database: {
    host: string;
    port: number;
    user: string;
    password?: string;
    database: string;
    ssl: boolean;
  };
  redis: {
    host: string;
    port: number;
    password?: string;
  };
  s3: {
    endpoint: string;
    port: number;
    useSsl: boolean;
    region: string;
    accessKey: string;
    secretKey: string;
    bucketAttachments: string;
    bucketBackups: string;
  };
  stalwart: {
    host: string;
    adminPort: number;
    adminUrl: string;
    adminToken: string;
    smtpPort: number;
    submissionPort: number;
    imapPort: number;
    jmapPort: number;
  };
  jwt: {
    accessSecret: string;
    accessExpiration: string;
    refreshSecret: string;
    refreshExpiration: string;
    cookieSecret: string;
  };
  payment: {
    razorpay: {
      keyId: string;
      keySecret: string;
      webhookSecret: string;
    };
    stripe: {
      publishableKey: string;
      secretKey: string;
      webhookSecret: string;
    };
  };
}

export function loadAppConfig(env: Record<string, string | undefined> = process.env): IAppConfig {
  return {
    nodeEnv: (env.NODE_ENV as any) || 'development',
    appName: env.APP_NAME || 'SwordNex Mail',
    baseDomain: env.BASE_DOMAIN || 'swordnex.com',
    apiPort: parseInt(env.API_PORT || String(PORTS.API_SERVICE), 10),
    apiUrl: env.API_URL || `http://localhost:${PORTS.API_SERVICE}`,
    database: {
      host: env.DB_HOST || 'localhost',
      port: parseInt(env.DB_PORT || String(PORTS.POSTGRES), 10),
      user: env.DB_USER || 'swordnex_admin',
      password: env.DB_PASSWORD || 'swordnex_secure_dev_pass_2026',
      database: env.DB_NAME || 'swordnex_mail_db',
      ssl: env.DB_SSL === 'true',
    },
    redis: {
      host: env.REDIS_HOST || 'localhost',
      port: parseInt(env.REDIS_PORT || String(PORTS.REDIS), 10),
      password: env.REDIS_PASSWORD || 'swordnex_redis_dev_secret',
    },
    s3: {
      endpoint: env.S3_ENDPOINT || 'http://localhost:9000',
      port: parseInt(env.S3_PORT || String(PORTS.MINIO_API), 10),
      useSsl: env.S3_USE_SSL === 'true',
      region: env.S3_REGION || 'ap-south-1',
      accessKey: env.S3_ACCESS_KEY || 'swordnex_minio_admin',
      secretKey: env.S3_SECRET_KEY || 'swordnex_minio_secret_key_2026',
      bucketAttachments: env.S3_BUCKET_ATTACHMENTS || 'swordnex-attachments',
      bucketBackups: env.S3_BUCKET_BACKUPS || 'swordnex-backups',
    },
    stalwart: {
      host: env.STALWART_HOST || 'localhost',
      adminPort: parseInt(env.STALWART_ADMIN_PORT || String(PORTS.JMAP_ADMIN), 10),
      adminUrl: env.STALWART_ADMIN_URL || `http://localhost:${PORTS.JMAP_ADMIN}`,
      adminToken: env.STALWART_ADMIN_TOKEN || 'swordnex_stalwart_management_token_secret_2026',
      smtpPort: parseInt(env.STALWART_SMTP_PORT || String(PORTS.SMTP), 10),
      submissionPort: parseInt(env.STALWART_SUBMISSION_PORT || String(PORTS.SMTP_SUBMISSION), 10),
      imapPort: parseInt(env.STALWART_IMAP_PORT || String(PORTS.IMAP), 10),
      jmapPort: parseInt(env.STALWART_JMAP_PORT || String(PORTS.JMAP_ADMIN), 10),
    },
    jwt: {
      accessSecret: env.JWT_ACCESS_SECRET || 'swordnex_jwt_access_super_secret_key_minimum_32_chars_2026',
      accessExpiration: env.JWT_ACCESS_EXPIRATION || '15m',
      refreshSecret: env.JWT_REFRESH_SECRET || 'swordnex_jwt_refresh_super_secret_key_minimum_32_chars_2026',
      refreshExpiration: env.JWT_REFRESH_EXPIRATION || '7d',
      cookieSecret: env.COOKIE_SECRET || 'swordnex_cookie_secret_salt_2026',
    },
    payment: {
      razorpay: {
        keyId: env.RAZORPAY_KEY_ID || '',
        keySecret: env.RAZORPAY_KEY_SECRET || '',
        webhookSecret: env.RAZORPAY_WEBHOOK_SECRET || '',
      },
      stripe: {
        publishableKey: env.STRIPE_PUBLISHABLE_KEY || '',
        secretKey: env.STRIPE_SECRET_KEY || '',
        webhookSecret: env.STRIPE_WEBHOOK_SECRET || '',
      },
    },
  };
}
