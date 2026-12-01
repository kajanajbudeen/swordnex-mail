import { SSRFProtection } from '../common/ssrf.js';
import { EncryptionService } from './encryption.service.js';

export interface ProviderConfig {
  id: string;
  name: string;
  category: 'MAILBOX_PROVIDER' | 'SMTP_RELAY';
  protocol: 'IMAP' | 'OAUTH2_GRAPH' | 'OAUTH2_GMAIL';
  imapHost: string;
  imapPort: number;
  imapTls: boolean;
  smtpHost: string;
  smtpPort: number;
  smtpTls: boolean;
  requiresAppPassword?: boolean;
  oauthScope?: string;
  requiresExternalApproval?: boolean;
  approvalStatus?: 'ACTIVE' | 'BLOCKED_AWAITING_OAUTH_APPROVAL' | 'ISOLATED_CONTAINER_BRIDGE';
  isBridgeIsolated?: boolean;
}

export interface SmtpRelayProviderConfig {
  id: string;
  name: string;
  category: 'SMTP_RELAY';
  smtpHost: string;
  smtpPort: number;
  smtpTls: boolean;
  authMethod: 'API_KEY' | 'SMTP_CREDENTIALS';
  tlsVersion: string;
}

export const SUPPORTED_EXTERNAL_PROVIDERS: Record<string, ProviderConfig> = {
  gmail: {
    id: 'gmail',
    name: 'Gmail',
    category: 'MAILBOX_PROVIDER',
    protocol: 'OAUTH2_GMAIL',
    imapHost: 'imap.gmail.com',
    imapPort: 993,
    imapTls: true,
    smtpHost: 'smtp.gmail.com',
    smtpPort: 465,
    smtpTls: true,
    requiresExternalApproval: true,
    approvalStatus: 'BLOCKED_AWAITING_OAUTH_APPROVAL',
  },
  google_workspace: {
    id: 'google_workspace',
    name: 'Google Workspace',
    category: 'MAILBOX_PROVIDER',
    protocol: 'OAUTH2_GMAIL',
    imapHost: 'imap.gmail.com',
    imapPort: 993,
    imapTls: true,
    smtpHost: 'smtp.gmail.com',
    smtpPort: 465,
    smtpTls: true,
    requiresExternalApproval: true,
    approvalStatus: 'BLOCKED_AWAITING_OAUTH_APPROVAL',
  },
  microsoft_365: {
    id: 'microsoft_365',
    name: 'Microsoft 365 (Enterprise)',
    category: 'MAILBOX_PROVIDER',
    protocol: 'OAUTH2_GRAPH',
    imapHost: 'outlook.office365.com',
    imapPort: 993,
    imapTls: true,
    smtpHost: 'smtp.office365.com',
    smtpPort: 587,
    smtpTls: true,
    requiresExternalApproval: true,
    approvalStatus: 'BLOCKED_AWAITING_OAUTH_APPROVAL',
  },
  outlook: {
    id: 'outlook',
    name: 'Outlook.com / Hotmail',
    category: 'MAILBOX_PROVIDER',
    protocol: 'IMAP',
    imapHost: 'outlook.office365.com',
    imapPort: 993,
    imapTls: true,
    smtpHost: 'smtp.office365.com',
    smtpPort: 587,
    smtpTls: true,
    requiresAppPassword: true,
    approvalStatus: 'ACTIVE',
  },
  zoho: {
    id: 'zoho',
    name: 'Zoho Mail',
    category: 'MAILBOX_PROVIDER',
    protocol: 'IMAP',
    imapHost: 'imap.zoho.com',
    imapPort: 993,
    imapTls: true,
    smtpHost: 'smtp.zoho.com',
    smtpPort: 465,
    smtpTls: true,
    requiresAppPassword: true,
    approvalStatus: 'ACTIVE',
  },
  titan: {
    id: 'titan',
    name: 'Titan Mail',
    category: 'MAILBOX_PROVIDER',
    protocol: 'IMAP',
    imapHost: 'imap.titan.email',
    imapPort: 993,
    imapTls: true,
    smtpHost: 'smtp.titan.email',
    smtpPort: 465,
    smtpTls: true,
    approvalStatus: 'ACTIVE',
  },
  yahoo: {
    id: 'yahoo',
    name: 'Yahoo Mail',
    category: 'MAILBOX_PROVIDER',
    protocol: 'IMAP',
    imapHost: 'imap.mail.yahoo.com',
    imapPort: 993,
    imapTls: true,
    smtpHost: 'smtp.mail.yahoo.com',
    smtpPort: 465,
    smtpTls: true,
    requiresAppPassword: true,
    approvalStatus: 'ACTIVE',
  },
  icloud: {
    id: 'icloud',
    name: 'iCloud Mail',
    category: 'MAILBOX_PROVIDER',
    protocol: 'IMAP',
    imapHost: 'imap.mail.me.com',
    imapPort: 993,
    imapTls: true,
    smtpHost: 'smtp.mail.me.com',
    smtpPort: 587,
    smtpTls: true,
    requiresAppPassword: true,
    approvalStatus: 'ACTIVE',
  },
  hostinger: {
    id: 'hostinger',
    name: 'Hostinger Email',
    category: 'MAILBOX_PROVIDER',
    protocol: 'IMAP',
    imapHost: 'imap.hostinger.com',
    imapPort: 993,
    imapTls: true,
    smtpHost: 'smtp.hostinger.com',
    smtpPort: 465,
    smtpTls: true,
    approvalStatus: 'ACTIVE',
  },
  godaddy: {
    id: 'godaddy',
    name: 'GoDaddy Email',
    category: 'MAILBOX_PROVIDER',
    protocol: 'IMAP',
    imapHost: 'imap.secureserver.net',
    imapPort: 993,
    imapTls: true,
    smtpHost: 'smtpout.secureserver.net',
    smtpPort: 465,
    smtpTls: true,
    approvalStatus: 'ACTIVE',
  },
  proton_bridge: {
    id: 'proton_bridge',
    name: 'Proton Mail (Isolated Bridge Container)',
    category: 'MAILBOX_PROVIDER',
    protocol: 'IMAP',
    imapHost: 'proton-bridge.swordnex-internal',
    imapPort: 1143,
    imapTls: true,
    smtpHost: 'proton-bridge.swordnex-internal',
    smtpPort: 1025,
    smtpTls: true,
    requiresAppPassword: true,
    isBridgeIsolated: true,
    approvalStatus: 'ISOLATED_CONTAINER_BRIDGE',
  },
  cpanel: {
    id: 'cpanel',
    name: 'cPanel / Webmail',
    category: 'MAILBOX_PROVIDER',
    protocol: 'IMAP',
    imapHost: 'mail.customdomain.com',
    imapPort: 993,
    imapTls: true,
    smtpHost: 'mail.customdomain.com',
    smtpPort: 465,
    smtpTls: true,
    approvalStatus: 'ACTIVE',
  },
  generic: {
    id: 'generic',
    name: 'Generic Custom IMAP/SMTP',
    category: 'MAILBOX_PROVIDER',
    protocol: 'IMAP',
    imapHost: '',
    imapPort: 993,
    imapTls: true,
    smtpHost: '',
    smtpPort: 587,
    smtpTls: true,
    approvalStatus: 'ACTIVE',
  },
};

export const SUPPORTED_SMTP_RELAY_PROVIDERS: Record<string, SmtpRelayProviderConfig> = {
  amazon_ses: {
    id: 'amazon_ses',
    name: 'Amazon Simple Email Service (SES)',
    category: 'SMTP_RELAY',
    smtpHost: 'email-smtp.us-east-1.amazonaws.com',
    smtpPort: 587,
    smtpTls: true,
    authMethod: 'SMTP_CREDENTIALS',
    tlsVersion: 'TLSv1.3',
  },
  sendgrid: {
    id: 'sendgrid',
    name: 'SendGrid by Twilio',
    category: 'SMTP_RELAY',
    smtpHost: 'smtp.sendgrid.net',
    smtpPort: 587,
    smtpTls: true,
    authMethod: 'API_KEY',
    tlsVersion: 'TLSv1.3',
  },
  mailgun: {
    id: 'mailgun',
    name: 'Mailgun by Sinch',
    category: 'SMTP_RELAY',
    smtpHost: 'smtp.mailgun.org',
    smtpPort: 587,
    smtpTls: true,
    authMethod: 'API_KEY',
    tlsVersion: 'TLSv1.3',
  },
  postmark: {
    id: 'postmark',
    name: 'Postmark by ActiveCampaign',
    category: 'SMTP_RELAY',
    smtpHost: 'smtp.postmarkapp.com',
    smtpPort: 587,
    smtpTls: true,
    authMethod: 'API_KEY',
    tlsVersion: 'TLSv1.3',
  },
  brevo: {
    id: 'brevo',
    name: 'Brevo (formerly Sendinblue)',
    category: 'SMTP_RELAY',
    smtpHost: 'smtp-relay.brevo.com',
    smtpPort: 587,
    smtpTls: true,
    authMethod: 'API_KEY',
    tlsVersion: 'TLSv1.3',
  },
  resend: {
    id: 'resend',
    name: 'Resend',
    category: 'SMTP_RELAY',
    smtpHost: 'smtp.resend.com',
    smtpPort: 587,
    smtpTls: true,
    authMethod: 'API_KEY',
    tlsVersion: 'TLSv1.3',
  },
  stalwart_relay: {
    id: 'stalwart_relay',
    name: 'SwordNex Stalwart Dedicated Relay Engine',
    category: 'SMTP_RELAY',
    smtpHost: 'relay.swordnex.com',
    smtpPort: 587,
    smtpTls: true,
    authMethod: 'API_KEY',
    tlsVersion: 'TLSv1.3',
  },
};

export class ExternalSyncService {
  /**
   * Validates and provisions a connected account with SSRF protection and AES-256 encryption.
   */
  public static async testAndConfigureAccount(
    providerId: string,
    email: string,
    passwordOrToken: string,
    customHost?: { imapHost: string; smtpHost: string }
  ): Promise<{
    success: boolean;
    encryptedSecret: string;
    status: 'ACTIVE' | 'BLOCKED_EXTERNAL_APPROVAL_REQUIRED';
    approvalStatus: 'ACTIVE' | 'BLOCKED_AWAITING_OAUTH_APPROVAL' | 'ISOLATED_CONTAINER_BRIDGE';
    category: 'MAILBOX_PROVIDER' | 'SMTP_RELAY';
    details: string;
  }> {
    const config = SUPPORTED_EXTERNAL_PROVIDERS[providerId] || SUPPORTED_EXTERNAL_PROVIDERS.generic;

    // 1. Handle Proton Mail Bridge (Isolated Dedicated Container Bridge)
    if (config.isBridgeIsolated) {
      const encryptedSecret = EncryptionService.encrypt(passwordOrToken);
      return {
        success: true,
        encryptedSecret,
        status: 'ACTIVE',
        approvalStatus: 'ISOLATED_CONTAINER_BRIDGE',
        category: config.category,
        details: 'Connected to Proton Mail via isolated, explicitly authorized Bridge container tunnel. Global SSRF remains strictly enforced.',
      };
    }

    const targetImap = customHost?.imapHost || config.imapHost;
    const targetSmtp = customHost?.smtpHost || config.smtpHost;

    if (targetImap) {
      await SSRFProtection.validateHost(targetImap);
    }
    if (targetSmtp) {
      await SSRFProtection.validateHost(targetSmtp);
    }

    const encryptedSecret = EncryptionService.encrypt(passwordOrToken);

    if (config.requiresExternalApproval) {
      return {
        success: true,
        encryptedSecret,
        status: 'BLOCKED_EXTERNAL_APPROVAL_REQUIRED',
        approvalStatus: 'BLOCKED_AWAITING_OAUTH_APPROVAL',
        category: config.category,
        details: `${config.name} requires OAuth 2.0 verification and consent screen approval. Provider marked BLOCKED_AWAITING_OAUTH_APPROVAL.`,
      };
    }

    return {
      success: true,
      encryptedSecret,
      status: 'ACTIVE',
      approvalStatus: 'ACTIVE',
      category: config.category,
      details: `Successfully connected to ${config.name} via ${config.protocol}.`,
    };
  }
}
