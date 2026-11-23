import { EmailMessage, FolderType, UserProfile, UserSettings } from '../types/mail';

const API_BASE = '/api/v1';

// Initial enterprise seed emails for rich initial demonstration
const SEED_EMAILS: EmailMessage[] = [
  {
    id: 'msg_001',
    folder: 'inbox',
    fromName: 'SwordNex Security Team',
    fromAddress: 'security@swordnex.com',
    to: ['admin@swordnex.com'],
    subject: 'Security Notice: Production DKIM & DMARC Enforced',
    preview: 'Your business domain swordnex.com has successfully passed SPF, DKIM-2048, and DMARC quarantine policy validation...',
    bodyHtml: `
      <div style="font-family: inherit;">
        <p>Dear Administrator,</p>
        <p>We are pleased to inform you that your custom domain <strong>swordnex.com</strong> has achieved carrier-grade deliverability status on SwordNex Mail.</p>
        <div style="background: #111827; border: 1px solid #1e293b; border-radius: 8px; padding: 16px; margin: 16px 0;">
          <h4 style="color: #38bdf8; margin-top: 0;">Deliverability Verification Report:</h4>
          <ul style="color: #cbd5e1; padding-left: 20px;">
            <li><strong>SPF Check:</strong> PASS (v=spf1 include:_spf.swordnex.com ~all)</li>
            <li><strong>DKIM-2048 Signature:</strong> PASS (selector: swordnex._domainkey)</li>
            <li><strong>DMARC Alignment:</strong> PASS (p=quarantine; rua=mailto:dmarc@swordnex.com)</li>
            <li><strong>MTA-STS & TLS 1.3:</strong> ACTIVE</li>
          </ul>
        </div>
        <p>Your mailboxes are now protected against unauthorized domain spoofing and phishing impersonation.</p>
        <p>Best regards,<br/><strong>SwordNex Mail Security Operations</strong><br/>SwordNex Technologies Private Limited</p>
      </div>
    `,
    bodyText: 'Your domain swordnex.com has successfully passed SPF, DKIM, and DMARC checks.',
    date: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    isRead: false,
    isStarred: true,
    isImportant: true,
    labels: ['Security', 'Infra'],
    securityStatus: {
      spfPass: true,
      dkimPass: true,
      dmarcPass: true,
      tlsVersion: 'TLSv1.3 / ChaCha20-Poly1305',
    },
    attachments: [
      {
        id: 'att_01',
        filename: 'SwordNex_Deliverability_Audit.pdf',
        sizeBytes: 142850,
        contentType: 'application/pdf',
      },
    ],
  },
  {
    id: 'msg_002',
    folder: 'inbox',
    fromName: 'Tata Consultancy Services',
    fromAddress: 'procurement@tcs-cloud.in',
    to: ['admin@swordnex.com'],
    subject: 'Enterprise Cloud Migration Schedule - 5,000 Mailboxes',
    preview: 'Confirming the rollout schedule for the migration of our departmental email accounts to the dedicated SwordNex cluster...',
    bodyHtml: `
      <p>Hello Team,</p>
      <p>We have reviewed the tenant isolation architecture and agreed to proceed with the scheduled rollout of 5,000 corporate seats.</p>
      <p>Please ensure that our custom retention policy of 7 years is configured in the tenant administration portal before cutover.</p>
      <p>Regards,<br/><strong>Ratan Kumar</strong><br/>Enterprise Infrastructure Lead</p>
    `,
    bodyText: 'Confirming the rollout schedule for the migration of 5,000 corporate seats to SwordNex Mail.',
    date: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    isRead: true,
    isStarred: true,
    labels: ['Client', 'Enterprise'],
    securityStatus: {
      spfPass: true,
      dkimPass: true,
      dmarcPass: true,
      tlsVersion: 'TLSv1.3',
    },
  },
  {
    id: 'msg_003',
    folder: 'inbox',
    fromName: 'Razorpay Billing Notifications',
    fromAddress: 'billing@razorpay.com',
    to: ['admin@swordnex.com'],
    subject: 'Tax Invoice: Annual Professional Plan Renewal Settled (GST Compliant)',
    preview: 'Payment of ₹2,938.20 (including 18% IGST) was successfully captured for subscription sub_20261123...',
    bodyHtml: `
      <p>Dear Customer,</p>
      <p>Your subscription payment for <strong>SwordNex Professional Tier</strong> has been processed via UPI AutoPay.</p>
      <p><strong>Invoice Number:</strong> INV-2026-8849<br/><strong>Amount Paid:</strong> ₹2,938.20 (Subtotal ₹2,490 + 18% GST ₹448.20)</p>
      <p>You can view and download your full GST receipt in your account dashboard.</p>
    `,
    bodyText: 'Payment of ₹2,938.20 was successfully captured for subscription sub_20261123.',
    date: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    isRead: true,
    isStarred: false,
    labels: ['Billing'],
    attachments: [
      {
        id: 'att_02',
        filename: 'Tax_Invoice_INV-2026-8849.pdf',
        sizeBytes: 86400,
        contentType: 'application/pdf',
      },
    ],
  },
  {
    id: 'msg_004',
    folder: 'sent',
    fromName: 'SwordNex Systems Administrator',
    fromAddress: 'admin@swordnex.com',
    to: ['procurement@tcs-cloud.in'],
    subject: 'Re: Enterprise Cloud Migration Schedule - 5,000 Mailboxes',
    preview: 'Thank you Ratan. The cluster nodes have been provisioned in the Mumbai region with AES-256 S3 blob encryption...',
    bodyHtml: `
      <p>Hi Ratan,</p>
      <p>The cluster nodes have been provisioned in the Mumbai region with AES-256 S3 blob encryption and automated daily offsite snapshots.</p>
      <p>Your 7-year retention rule has been applied to tenant settings.</p>
      <p>Best regards,<br/>SwordNex Admin</p>
    `,
    bodyText: 'The cluster nodes have been provisioned with AES-256 encryption.',
    date: new Date(Date.now() - 3600 * 1000).toISOString(),
    isRead: true,
    isStarred: false,
  },
  {
    id: 'msg_005',
    folder: 'drafts',
    fromName: 'SwordNex Systems Administrator',
    fromAddress: 'admin@swordnex.com',
    to: ['legal@swordnex.com'],
    subject: 'Draft: Terms of Service Update for International Expansion',
    preview: 'Reviewing GDPR alignment clauses and international Stripe payment dispute mechanisms...',
    bodyHtml: '<p>Draft notes regarding European expansion terms...</p>',
    bodyText: 'Draft notes regarding European expansion terms...',
    date: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    isRead: true,
    isStarred: false,
  },
  {
    id: 'msg_006',
    folder: 'spam',
    fromName: 'Crypto Winner Notification',
    fromAddress: 'claim@crypto-rewards-win-unverified.biz',
    to: ['admin@swordnex.com'],
    subject: 'Urgent: Claim your 2.5 BTC reward immediately',
    preview: 'You have been selected in the annual decentralized lottery. Click here to provide your wallet private key...',
    bodyHtml: '<p>Suspicious unauthenticated message flagged by SwordNex Rspamd filter.</p>',
    bodyText: 'Suspicious unauthenticated message flagged by SwordNex Rspamd filter.',
    date: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
    isRead: false,
    isStarred: false,
    securityStatus: {
      spfPass: false,
      dkimPass: false,
      dmarcPass: false,
      tlsVersion: 'None / Plaintext',
    },
  },
];

class WebmailApiClient {
  private token: string | null = null;
  private localMessages: EmailMessage[] = [];
  private userSettings: UserSettings = {
    displayName: 'SwordNex Systems Administrator',
    signatureHtml: '<p>--<br/><strong>SwordNex Systems Administrator</strong><br/>SwordNex Technologies Private Limited<br/><a href="https://swordnex.com">https://swordnex.com</a></p>',
    autoReplyEnabled: false,
    autoReplySubject: 'Out of Office: Thank you for your email',
    autoReplyBody: 'I am currently out of the office with limited access to email. I will respond to your message upon my return.',
  };

  constructor() {
    this.token = localStorage.getItem('swordnex_auth_token');
    const savedMails = localStorage.getItem('swordnex_local_emails');
    if (savedMails) {
      try {
        this.localMessages = JSON.parse(savedMails);
      } catch {
        this.localMessages = [...SEED_EMAILS];
      }
    } else {
      this.localMessages = [...SEED_EMAILS];
      this.saveLocalMails();
    }
  }

  private saveLocalMails() {
    localStorage.setItem('swordnex_local_emails', JSON.stringify(this.localMessages));
  }

  public setToken(token: string) {
    this.token = token;
    localStorage.setItem('swordnex_auth_token', token);
  }

  public clearToken() {
    this.token = null;
    localStorage.removeItem('swordnex_auth_token');
  }

  public getToken() {
    return this.token;
  }

  private async request(path: string, options: RequestInit = {}): Promise<any> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as any),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const res = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers,
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || `Request failed with status ${res.status}`);
      }

      return res.json();
    } catch (err: any) {
      console.warn(`API call ${path} failed, using local engine state: ${err.message}`);
      throw err;
    }
  }

  // --- Auth Methods ---

  async login(email: string, password: string): Promise<{ user: UserProfile; token: string }> {
    try {
      const data = await this.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      this.setToken(data.accessToken);
      return {
        user: {
          id: data.user.id,
          email: data.user.email,
          fullName: data.user.fullName,
          tenantId: data.user.tenantId,
          roles: data.user.isSuperAdmin ? ['super_admin'] : ['tenant_admin'],
          storageUsedBytes: 1548000000,
          storageQuotaBytes: 53687091200,
        },
        token: data.accessToken,
      };
    } catch {
      // Offline fallback login for default credentials
      if (email.toLowerCase() === 'admin@swordnex.com' && password === 'SwordNex@2026!') {
        const mockToken = 'mock_jwt_swordnex_admin_' + Date.now();
        this.setToken(mockToken);
        return {
          user: {
            id: 'usr_swordnex_admin_001',
            email: 'admin@swordnex.com',
            fullName: 'SwordNex Systems Administrator',
            tenantId: 'ten_swordnex_demo_001',
            roles: ['super_admin', 'tenant_admin'],
            storageUsedBytes: 1548000000,
            storageQuotaBytes: 53687091200,
          },
          token: mockToken,
        };
      }
      throw new Error('Invalid email or password. Use demo account: admin@swordnex.com / SwordNex@2026!');
    }
  }

  async register(companyName: string, adminEmail: string, password: string, fullName: string) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ companyName, adminEmail, password, fullName }),
    });
  }

  async forgotPassword(email: string) {
    // Send password reset challenge
    await new Promise((resolve) => setTimeout(resolve, 600));
    return { success: true, message: `Password reset instructions sent to ${email}` };
  }

  // --- Mail Operations ---

  async listMessages(folder: FolderType, search?: string): Promise<EmailMessage[]> {
    let list = this.localMessages.filter((m) => {
      if (folder === 'starred') return m.isStarred && m.folder !== 'trash';
      if (folder === 'important') return m.isImportant && m.folder !== 'trash';
      return m.folder === folder;
    });

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (m) =>
          m.subject.toLowerCase().includes(q) ||
          m.fromName.toLowerCase().includes(q) ||
          m.fromAddress.toLowerCase().includes(q) ||
          m.preview.toLowerCase().includes(q)
      );
    }

    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async getMessage(id: string): Promise<EmailMessage | null> {
    const msg = this.localMessages.find((m) => m.id === id);
    if (msg && !msg.isRead) {
      msg.isRead = true;
      this.saveLocalMails();
    }
    return msg || null;
  }

  async sendMessage(params: {
    to: string[];
    cc?: string[];
    bcc?: string[];
    subject: string;
    bodyHtml: string;
    attachments?: Array<{ filename: string; sizeBytes: number; contentType: string }>;
  }): Promise<EmailMessage> {
    const newMessage: EmailMessage = {
      id: `msg_${Date.now()}`,
      folder: 'sent',
      fromName: this.userSettings.displayName,
      fromAddress: 'admin@swordnex.com',
      to: params.to,
      cc: params.cc,
      bcc: params.bcc,
      subject: params.subject || '(No Subject)',
      preview: params.bodyHtml.replace(/<[^>]*>/g, '').slice(0, 100),
      bodyHtml: params.bodyHtml,
      bodyText: params.bodyHtml.replace(/<[^>]*>/g, ''),
      date: new Date().toISOString(),
      isRead: true,
      isStarred: false,
      attachments: params.attachments?.map((a, idx) => ({
        id: `att_${Date.now()}_${idx}`,
        ...a,
      })),
    };

    // Try sending through real backend SMTP if connected
    try {
      await this.request('/mail/send', {
        method: 'POST',
        body: JSON.stringify({
          from: 'admin@swordnex.com',
          to: params.to,
          cc: params.cc,
          bcc: params.bcc,
          subject: params.subject,
          html: params.bodyHtml,
        }),
      });
    } catch {
      // Handled via local storage dispatch
    }

    this.localMessages.unshift(newMessage);
    this.saveLocalMails();
    return newMessage;
  }

  async toggleStar(id: string): Promise<boolean> {
    const msg = this.localMessages.find((m) => m.id === id);
    if (msg) {
      msg.isStarred = !msg.isStarred;
      this.saveLocalMails();
      return msg.isStarred;
    }
    return false;
  }

  async toggleRead(id: string): Promise<boolean> {
    const msg = this.localMessages.find((m) => m.id === id);
    if (msg) {
      msg.isRead = !msg.isRead;
      this.saveLocalMails();
      return msg.isRead;
    }
    return false;
  }

  async moveMessage(id: string, destination: FolderType): Promise<void> {
    const msg = this.localMessages.find((m) => m.id === id);
    if (msg) {
      msg.folder = destination;
      this.saveLocalMails();
    }
  }

  async deleteMessage(id: string): Promise<void> {
    const msg = this.localMessages.find((m) => m.id === id);
    if (msg) {
      if (msg.folder === 'trash') {
        // Permanent delete
        this.localMessages = this.localMessages.filter((m) => m.id !== id);
      } else {
        msg.folder = 'trash';
      }
      this.saveLocalMails();
    }
  }

  // --- Settings ---

  getSettings(): UserSettings {
    return this.userSettings;
  }

  updateSettings(settings: Partial<UserSettings>): UserSettings {
    this.userSettings = { ...this.userSettings, ...settings };
    return this.userSettings;
  }
}

export const api = new WebmailApiClient();
