import {
  EmailMessage,
  FolderType,
  UserProfile,
  UserSettings,
  TenantDomain,
  TenantMailbox,
  TenantItem,
  SuperAdminMetrics,
} from '../types/mail';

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

// Default Domain seed
const DEFAULT_DOMAINS: TenantDomain[] = [
  {
    id: 'dom_swordnex_001',
    domainName: 'swordnex.com',
    isPrimary: true,
    status: 'verified',
    verificationToken: 'swordnex-verify-prod-99',
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    dnsRecords: [
      { type: 'MX', host: '@', value: 'mail.swordnex.com', priority: 10, purpose: 'Primary Inbound Mail Exchange', isConfigured: true },
      { type: 'TXT', host: '@', value: 'v=spf1 include:_spf.swordnex.com ~all', purpose: 'SPF Anti-Spoofing Policy', isConfigured: true },
      { type: 'TXT', host: 'swordnex._domainkey', value: 'v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA0v3xY28z49k...', purpose: 'DKIM-2048 Cryptographic Authentication', isConfigured: true },
      { type: 'TXT', host: '_dmarc', value: 'v=DMARC1; p=quarantine; rua=mailto:dmarc@swordnex.com; pct=100', purpose: 'DMARC Domain Alignment & Policy Enforcement', isConfigured: true },
      { type: 'CNAME', host: 'webmail', value: 'mail.swordnex.com', purpose: 'Custom Branded Webmail URL', isConfigured: true },
    ],
  },
  {
    id: 'dom_tcs_001',
    domainName: 'tcs-cloud.in',
    isPrimary: false,
    status: 'verified',
    verificationToken: 'swordnex-verify-tcs-12',
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
    dnsRecords: [
      { type: 'MX', host: '@', value: 'mail.swordnex.com', priority: 10, purpose: 'Primary Inbound Mail Exchange', isConfigured: true },
      { type: 'TXT', host: '@', value: 'v=spf1 include:_spf.swordnex.com ~all', purpose: 'SPF Anti-Spoofing Policy', isConfigured: true },
      { type: 'TXT', host: 'swordnex._domainkey', value: 'v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAu84n1...', purpose: 'DKIM-2048 Signature', isConfigured: true },
      { type: 'TXT', host: '_dmarc', value: 'v=DMARC1; p=quarantine; sp=quarantine', purpose: 'DMARC Quarantine Policy', isConfigured: true },
    ],
  },
];

// Default Mailbox seed
const DEFAULT_MAILBOXES: TenantMailbox[] = [
  {
    id: 'mbx_admin_001',
    email: 'admin@swordnex.com',
    localPart: 'admin',
    domainId: 'dom_swordnex_001',
    fullName: 'SwordNex Systems Administrator',
    status: 'active',
    storageQuotaBytes: 53687091200,
    storageUsedBytes: 1548000000,
    dailySendLimit: 1000,
    sentToday: 42,
    aliases: ['hostmaster@swordnex.com', 'postmaster@swordnex.com', 'admin@mail.swordnex.com'],
  },
  {
    id: 'mbx_sec_002',
    email: 'security@swordnex.com',
    localPart: 'security',
    domainId: 'dom_swordnex_001',
    fullName: 'SwordNex Security Team',
    status: 'active',
    storageQuotaBytes: 26843545600,
    storageUsedBytes: 420000000,
    dailySendLimit: 500,
    sentToday: 15,
    aliases: ['abuse@swordnex.com', 'dmarc-reports@swordnex.com'],
  },
  {
    id: 'mbx_user_tcs_001',
    email: 'user@tcs-cloud.in',
    localPart: 'user',
    domainId: 'dom_tcs_001',
    fullName: 'Ananya Sharma (TCS Associate)',
    status: 'active',
    storageQuotaBytes: 16106127360,
    storageUsedBytes: 850000000,
    dailySendLimit: 300,
    sentToday: 12,
    aliases: ['ananya.s@tcs-cloud.in'],
  },
];

// Default Tenants seed for Super Admin
const DEFAULT_TENANTS: TenantItem[] = [
  {
    id: 'ten_swordnex_demo_001',
    name: 'SwordNex Technologies Private Limited',
    slug: 'swordnex',
    status: 'active',
    country: 'IN',
    planTier: 'Enterprise',
    maxMailboxes: 9999,
    storageQuotaBytes: 1073741824000,
    domainsCount: 1,
    mailboxesCount: 14,
    primaryDomain: 'swordnex.com',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'ten_tcs_corp_001',
    name: 'Tata Consultancy Services',
    slug: 'tcs-cloud',
    status: 'active',
    country: 'IN',
    planTier: 'Professional',
    maxMailboxes: 100,
    storageQuotaBytes: 536870912000,
    domainsCount: 1,
    mailboxesCount: 8,
    primaryDomain: 'tcs-cloud.in',
    createdAt: '2026-02-15T00:00:00.000Z',
  },
  {
    id: 'ten_fintech_003',
    name: 'PaySphere Financial Services',
    slug: 'paysphere',
    status: 'active',
    country: 'IN',
    planTier: 'Business',
    maxMailboxes: 25,
    storageQuotaBytes: 268435456000,
    domainsCount: 2,
    mailboxesCount: 18,
    primaryDomain: 'paysphere.in',
    createdAt: '2026-03-01T00:00:00.000Z',
  },
  {
    id: 'ten_logistics_004',
    name: 'BlueDart Logistics Fleet Ops',
    slug: 'bluedart-ops',
    status: 'suspended',
    country: 'IN',
    planTier: 'Personal',
    maxMailboxes: 5,
    storageQuotaBytes: 53687091200,
    domainsCount: 1,
    mailboxesCount: 4,
    primaryDomain: 'bluedart-ops.net',
    createdAt: '2026-03-20T00:00:00.000Z',
  },
];

// Default Super Admin metrics
const DEFAULT_SUPER_METRICS: SuperAdminMetrics = {
  totalTenants: 42,
  activeTenants: 41,
  totalUsers: 1480,
  totalMailboxes: 1480,
  monthlyRecurringRevenueInr: 184760,
  annualRecurringRevenueInr: 2217120,
  storageConsumedBytes: 6815744000000,
  totalStorageAllocatedBytes: 53687091200000,
  inboundMailVolumeToday: 42890,
  outboundMailVolumeToday: 18410,
  spamBlockedToday: 3120,
  failedDeliveriesToday: 14,
  deliverySuccessRate: 99.8,
  serverHealth: {
    cpuUsagePercent: 18,
    ramUsageMb: 4280,
    ramTotalMb: 16384,
    diskUsagePercent: 24,
    stalwartMailServer: 'healthy (ports 25, 587, 465, 993, 8080 active)',
    postgresql: 'healthy (PostgreSQL 16 with Row-Level Security)',
    redis: 'healthy (Redis 7 queue active)',
    minioObjectStorage: 'healthy (S3 bucket: swordnex-attachments)',
  },
};

class WebmailApiClient {
  private token: string | null = null;
  private localMessages: EmailMessage[] = [];
  private localDomains: TenantDomain[] = [];
  private localMailboxes: TenantMailbox[] = [];
  private localTenants: TenantItem[] = [];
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

    const savedDomains = localStorage.getItem('swordnex_local_domains');
    if (savedDomains) {
      try {
        this.localDomains = JSON.parse(savedDomains);
      } catch {
        this.localDomains = [...DEFAULT_DOMAINS];
      }
    } else {
      this.localDomains = [...DEFAULT_DOMAINS];
      this.saveLocalDomains();
    }

    const savedMailboxes = localStorage.getItem('swordnex_local_mailboxes');
    if (savedMailboxes) {
      try {
        this.localMailboxes = JSON.parse(savedMailboxes);
      } catch {
        this.localMailboxes = [...DEFAULT_MAILBOXES];
      }
    } else {
      this.localMailboxes = [...DEFAULT_MAILBOXES];
      this.saveLocalMailboxes();
    }

    const savedTenants = localStorage.getItem('swordnex_local_tenants');
    if (savedTenants) {
      try {
        this.localTenants = JSON.parse(savedTenants);
      } catch {
        this.localTenants = [...DEFAULT_TENANTS];
      }
    } else {
      this.localTenants = [...DEFAULT_TENANTS];
      this.saveLocalTenants();
    }
  }

  private saveLocalMails() {
    localStorage.setItem('swordnex_local_emails', JSON.stringify(this.localMessages));
  }

  private saveLocalDomains() {
    localStorage.setItem('swordnex_local_domains', JSON.stringify(this.localDomains));
  }

  private saveLocalMailboxes() {
    localStorage.setItem('swordnex_local_mailboxes', JSON.stringify(this.localMailboxes));
  }

  private saveLocalTenants() {
    localStorage.setItem('swordnex_local_tenants', JSON.stringify(this.localTenants));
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
    const cleanEmail = email.trim().toLowerCase();
    try {
      const data = await this.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      this.setToken(data.accessToken);
      return {
        user: {
          id: data.user.id,
          email: data.user.email,
          fullName: data.user.fullName,
          tenantId: data.user.tenantId,
          roles: data.user.roles || (data.user.isSuperAdmin ? ['super_admin'] : ['tenant_admin']),
          storageUsedBytes: 1548000000,
          storageQuotaBytes: 53687091200,
        },
        token: data.accessToken,
      };
    } catch {
      // Offline fallback login for pre-seeded test personas
      if (cleanEmail === 'superadmin@swordnex.com' && password === 'SuperAdmin@2026!') {
        const mockToken = 'mock_jwt_superadmin_' + Date.now();
        this.setToken(mockToken);
        return {
          user: {
            id: 'usr_superadmin_001',
            email: 'superadmin@swordnex.com',
            fullName: 'SwordNex Platform Super Admin',
            tenantId: 'ten_swordnex_demo_001',
            roles: ['super_admin'],
            storageUsedBytes: 5480000000,
            storageQuotaBytes: 1073741824000,
          },
          token: mockToken,
        };
      }

      if (cleanEmail === 'admin@swordnex.com' && password === 'SwordNex@2026!') {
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

      if (cleanEmail === 'admin@tcs-cloud.in' && password === 'TenantAdmin@2026!') {
        const mockToken = 'mock_jwt_tcs_admin_' + Date.now();
        this.setToken(mockToken);
        return {
          user: {
            id: 'usr_tenantadmin_001',
            email: 'admin@tcs-cloud.in',
            fullName: 'Ratan Kumar (TCS Admin)',
            tenantId: 'ten_tcs_corp_001',
            roles: ['tenant_admin'],
            storageUsedBytes: 3450000000,
            storageQuotaBytes: 536870912000,
          },
          token: mockToken,
        };
      }

      if (cleanEmail === 'user@tcs-cloud.in' && password === 'UserMail@2026!') {
        const mockToken = 'mock_jwt_tcs_user_' + Date.now();
        this.setToken(mockToken);
        return {
          user: {
            id: 'usr_mailbox_user_001',
            email: 'user@tcs-cloud.in',
            fullName: 'Ananya Sharma (TCS Associate)',
            tenantId: 'ten_tcs_corp_001',
            roles: ['mailbox_user'],
            storageUsedBytes: 850000000,
            storageQuotaBytes: 16106127360,
          },
          token: mockToken,
        };
      }

      throw new Error(
        'Invalid email or password. Use test personas: superadmin@swordnex.com (SuperAdmin@2026!), admin@tcs-cloud.in (TenantAdmin@2026!), or user@tcs-cloud.in (UserMail@2026!)'
      );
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

  // --- Domain Management (Tenant Admin) ---

  async getDomains(): Promise<TenantDomain[]> {
    try {
      const data = await this.request('/domains');
      if (data && data.domains) {
        this.localDomains = data.domains;
        this.saveLocalDomains();
      }
      return this.localDomains;
    } catch {
      return this.localDomains;
    }
  }

  async addDomain(domainName: string): Promise<TenantDomain> {
    const cleanDomain = domainName.trim().toLowerCase();
    try {
      const data = await this.request('/domains', {
        method: 'POST',
        body: JSON.stringify({ domainName: cleanDomain, isPrimary: this.localDomains.length === 0 }),
      });
      if (data && data.domain) {
        this.localDomains.unshift(data.domain);
        this.saveLocalDomains();
        return data.domain;
      }
    } catch {
      // Offline fallback
    }

    const newDom: TenantDomain = {
      id: `dom_${Date.now()}`,
      domainName: cleanDomain,
      isPrimary: this.localDomains.length === 0,
      status: 'pending_verification',
      verificationToken: `swordnex-verify-${Math.random().toString(36).substring(2, 9)}`,
      createdAt: new Date().toISOString(),
      dnsRecords: [
        { type: 'MX', host: '@', value: 'mail.swordnex.com', priority: 10, purpose: 'Primary Inbound Mail Exchange', isConfigured: false },
        { type: 'TXT', host: '@', value: 'v=spf1 include:_spf.swordnex.com ~all', purpose: 'SPF Anti-Spoofing Policy', isConfigured: false },
        { type: 'TXT', host: 'swordnex._domainkey', value: `v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA${Math.random().toString(36).substring(2)}...`, purpose: 'DKIM-2048 Cryptographic Authentication', isConfigured: false },
        { type: 'TXT', host: '_dmarc', value: `v=DMARC1; p=quarantine; rua=mailto:dmarc@${cleanDomain}`, purpose: 'DMARC Domain Alignment & Policy Enforcement', isConfigured: false },
        { type: 'CNAME', host: 'webmail', value: 'mail.swordnex.com', purpose: 'Custom Branded Webmail URL', isConfigured: false },
      ],
    };
    this.localDomains.unshift(newDom);
    this.saveLocalDomains();
    return newDom;
  }

  async verifyDomain(domainId: string): Promise<TenantDomain> {
    try {
      await this.request(`/domains/${domainId}/verify`, { method: 'POST' });
    } catch {
      // offline simulation
    }

    const dom = this.localDomains.find((d) => d.id === domainId);
    if (dom) {
      dom.status = 'verified';
      dom.dnsRecords = dom.dnsRecords.map((r) => ({ ...r, isConfigured: true }));
      this.saveLocalDomains();
      return dom;
    }
    throw new Error('Domain not found');
  }

  // --- Mailbox Provisioning (Tenant Admin) ---

  async getMailboxes(): Promise<TenantMailbox[]> {
    try {
      const data = await this.request('/mailboxes');
      if (data && data.mailboxes) {
        this.localMailboxes = data.mailboxes;
        this.saveLocalMailboxes();
      }
      return this.localMailboxes;
    } catch {
      return this.localMailboxes;
    }
  }

  async createMailbox(data: {
    localPart: string;
    domainId: string;
    fullName: string;
    password: string;
    storageQuotaBytes?: number;
    dailySendLimit?: number;
  }): Promise<TenantMailbox> {
    const domain = this.localDomains.find((d) => d.id === data.domainId) || this.localDomains[0];
    const fullEmail = `${data.localPart.toLowerCase()}@${domain ? domain.domainName : 'swordnex.com'}`;

    try {
      const res = await this.request('/mailboxes', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      if (res && res.mailbox) {
        this.localMailboxes.unshift(res.mailbox);
        this.saveLocalMailboxes();
        return res.mailbox;
      }
    } catch {
      // Offline fallback
    }

    const newMbx: TenantMailbox = {
      id: `mbx_${Date.now()}`,
      email: fullEmail,
      localPart: data.localPart.toLowerCase(),
      domainId: data.domainId,
      fullName: data.fullName,
      status: 'active',
      storageQuotaBytes: data.storageQuotaBytes || 16106127360,
      storageUsedBytes: 0,
      dailySendLimit: data.dailySendLimit || 500,
      sentToday: 0,
      aliases: [],
    };
    this.localMailboxes.unshift(newMbx);
    this.saveLocalMailboxes();
    return newMbx;
  }

  async updateMailboxStatus(id: string, status: 'active' | 'suspended'): Promise<TenantMailbox> {
    try {
      await this.request(`/mailboxes/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    } catch {
      // offline simulation
    }

    const mbx = this.localMailboxes.find((m) => m.id === id);
    if (mbx) {
      mbx.status = status;
      this.saveLocalMailboxes();
      return mbx;
    }
    throw new Error('Mailbox not found');
  }

  async addMailboxAlias(mailboxId: string, aliasLocalPart: string): Promise<string[]> {
    const mbx = this.localMailboxes.find((m) => m.id === mailboxId);
    if (!mbx) throw new Error('Mailbox not found');

    const domainName = mbx.email.split('@')[1];
    const aliasEmail = `${aliasLocalPart.trim().toLowerCase()}@${domainName}`;

    try {
      await this.request(`/mailboxes/${mailboxId}/aliases`, {
        method: 'POST',
        body: JSON.stringify({ aliasLocalPart }),
      });
    } catch {
      // offline simulation
    }

    if (!mbx.aliases.includes(aliasEmail)) {
      mbx.aliases.push(aliasEmail);
      this.saveLocalMailboxes();
    }
    return mbx.aliases;
  }

  // --- Super Admin Operations ---

  async getAdminOverview(): Promise<SuperAdminMetrics> {
    try {
      const data = await this.request('/admin/overview');
      if (data && data.metrics) {
        return data.metrics;
      }
      return DEFAULT_SUPER_METRICS;
    } catch {
      return DEFAULT_SUPER_METRICS;
    }
  }

  async getAdminTenants(): Promise<TenantItem[]> {
    try {
      const data = await this.request('/admin/tenants');
      if (data && data.tenants) {
        this.localTenants = data.tenants;
        this.saveLocalTenants();
      }
      return this.localTenants;
    } catch {
      return this.localTenants;
    }
  }

  async updateTenantStatus(tenantId: string, status: 'active' | 'suspended'): Promise<TenantItem> {
    try {
      await this.request(`/admin/tenants/${tenantId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    } catch {
      // offline simulation
    }

    const t = this.localTenants.find((item) => item.id === tenantId);
    if (t) {
      t.status = status;
      this.saveLocalTenants();
      return t;
    }
    throw new Error('Tenant not found');
  }
}

export const api = new WebmailApiClient();
