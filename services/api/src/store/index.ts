import bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import { EncryptionService } from '../services/encryption.service.js';
import { config } from '../config/index.js';

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: 'SUPERADMIN' | 'ADMIN' | 'USER' | 'ORG_OWNER' | 'DOMAIN_ADMIN';
  status: 'ACTIVE' | 'SUSPENDED';
  domainId: string;
  is2FAEnabled: boolean;
  mfaRequired?: boolean;
  twoFactorSecret?: string;
  forcePasswordChange: boolean;
  quotaBytes: number;
  storageUsedBytes: number;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface DomainRecord {
  id: string;
  name: string;
  isPrimary: boolean;
  status: 'VERIFIED' | 'PENDING' | 'FAILED';
  dkimSelector: string;
  dkimPublicKey: string;
  dkimPrivateKey: string;
  spfRecord: string;
  dmarcRecord: string;
  maxMailboxes: number;
  storageQuotaBytes: number;
  catchAllMailboxId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface MailboxRecord {
  id: string;
  userId: string;
  email: string;
  localPart: string;
  domainId: string;
  status: 'ACTIVE' | 'SUSPENDED';
  quotaBytes: number;
  usedBytes: number;
  dailyLimit: number;
  sentToday: number;
  signature?: string;
  autoReplyEnabled: boolean;
  autoReplySubject?: string;
  autoReplyBody?: string;
  autoReplyStartDate?: Date;
  autoReplyEndDate?: Date;
  undoSendDelaySecs?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailMessageRecord {
  id: string;
  messageId: string;
  threadId?: string;
  inReplyTo?: string;
  references?: string[];
  mailboxId: string;
  folderId?: string;
  folder: 'inbox' | 'sent' | 'drafts' | 'trash' | 'spam' | 'archive' | 'snoozed' | 'scheduled';
  category?: 'Work' | 'Personal' | 'Finance' | 'HR' | 'Sales' | 'Important';
  fromAddress: string;
  fromName?: string;
  toAddresses: string[];
  ccAddresses: string[];
  bccAddresses: string[];
  subject: string;
  preview: string;
  bodyHtml: string;
  bodyText: string;
  isRead: boolean;
  isStarred: boolean;
  isImportant: boolean;
  isDraft: boolean;
  labels: string[];
  sizeBytes: number;
  spfPass: boolean;
  dkimPass: boolean;
  dmarcPass: boolean;
  tlsVersion: string;
  receivedAt: Date;
  createdAt: Date;
  attachments: Array<{
    id: string;
    filename: string;
    contentType: string;
    sizeBytes: number;
    downloadUrl: string;
  }>;
}

export interface FolderRecord {
  id: string;
  mailboxId: string;
  parentId?: string;
  name: string;
  color?: string;
  icon?: string;
  order: number;
  createdAt: Date;
}

export interface LabelRecord {
  id: string;
  mailboxId: string;
  name: string;
  color: string;
}

export interface DraftRecord {
  id: string;
  mailboxId: string;
  threadId?: string;
  to: string[];
  cc: string[];
  bcc: string[];
  subject: string;
  bodyHtml: string;
  bodyText: string;
  attachments: any[];
  updatedAt: Date;
}

export interface ScheduledEmailRecord {
  id: string;
  mailboxId: string;
  to: string[];
  cc: string[];
  bcc: string[];
  subject: string;
  bodyHtml: string;
  scheduledAt: Date;
  timezone: string;
  isSent: boolean;
  isCancelled: boolean;
  createdAt: Date;
}

export interface SnoozedEmailRecord {
  id: string;
  mailboxId: string;
  messageId: string;
  wakeAt: Date;
  isRestored: boolean;
}

export interface EmailTemplateRecord {
  id: string;
  mailboxId?: string;
  name: string;
  category: string;
  subject: string;
  bodyHtml: string;
  variables: string[];
  isShared: boolean;
}

export interface MailRuleRecord {
  id: string;
  mailboxId: string;
  name: string;
  priority: number;
  isEnabled: boolean;
  conditions: any;
  actions: any;
}

export interface SignatureRecord {
  id: string;
  mailboxId: string;
  name: string;
  bodyHtml: string;
  isDefaultNew: boolean;
  isDefaultReply: boolean;
}

export interface ForwardingRuleRecord {
  id: string;
  mailboxId: string;
  forwardTo: string;
  keepLocalCopy: boolean;
  isVerified: boolean;
  isEnabled: boolean;
}

export interface SenderPolicyRecord {
  id: string;
  mailboxId?: string;
  type: 'BLOCK' | 'ALLOW';
  target: string;
  scope: 'USER' | 'ORGANIZATION';
}

export interface FileShareRecord {
  id: string;
  filename: string;
  contentType: string;
  sizeBytes: number;
  shareToken: string;
  expiresAt: Date;
  downloadCount: number;
  isRevoked: boolean;
}

export interface SharedMailboxRecord {
  id: string;
  name: string;
  email: string;
  members: Array<{ userId: string; permission: string }>;
}

export interface ContactRecord {
  id: string;
  userId?: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  company?: string;
  designation?: string;
  isShared: boolean;
}

export interface CalendarEventRecord {
  id: string;
  creatorId: string;
  title: string;
  description?: string;
  location?: string;
  startTime: Date;
  endTime: Date;
  isAllDay: boolean;
  attendees: string[];
}

export interface TaskRecord {
  id: string;
  creatorId: string;
  assigneeId?: string;
  messageId?: string;
  title: string;
  description?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED';
  dueDate?: Date;
}

export interface ConnectedAccountRecord {
  id: string;
  userId: string;
  provider: string;
  email: string;
  displayName: string;
  syncStatus: string;
  lastSyncAt?: Date;
}

export interface MigrationJobRecord {
  id: string;
  sourceProvider: string;
  targetEmail: string;
  status: string;
  totalItems: number;
  migratedItems: number;
}

export interface QuarantineRecord {
  id: string;
  sender: string;
  recipient: string;
  subject: string;
  reason: string;
  status: string;
  expiresAt: Date;
}

export interface SubscriptionRecord {
  id: string;
  planCode: string;
  planName: string;
  priceInr: number;
  seatCount: number;
  status: string;
  currentEnd: Date;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  amountTotal: number;
  taxIgst: number;
  currency: string;
  status: string;
  createdAt: Date;
}

export interface ConversationNoteRecord {
  id: string;
  threadId: string;
  messageId?: string;
  userId: string;
  authorName: string;
  content: string;
  createdAt: Date;
}

export interface VacationResponderRecord {
  id: string;
  mailboxId: string;
  isEnabled: boolean;
  startDate?: Date;
  endDate?: Date;
  subject: string;
  body: string;
  onlyContacts: boolean;
  responseIntervalHours: number;
}

export interface MeetingRoomRecord {
  id: string;
  organizationId: string;
  name: string;
  location?: string;
  capacity: number;
  hasVideoConf: boolean;
  isActive: boolean;
}

export interface RoomBookingRecord {
  id: string;
  roomId: string;
  organizerId: string;
  title: string;
  startTime: Date;
  endTime: Date;
  attendees: string[];
}

export interface BookingLinkRecord {
  id: string;
  userId: string;
  slug: string;
  title: string;
  durationMin: number;
  bufferMin: number;
  availableDays: number[];
  startHourUtc: number;
  endHourUtc: number;
  isActive: boolean;
}

export interface ContactGroupRecord {
  id: string;
  organizationId: string;
  name: string;
  color: string;
  description?: string;
}

export interface SecurityIncidentRecord {
  id: string;
  incidentType: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  sourceIp?: string;
  userId?: string;
  detailsJson: string;
  resolved: boolean;
  createdAt: Date;
}

export interface PaymentWebhookRecord {
  id: string;
  event: string;
  gateway: string;
  payloadJson: string;
  isVerified: boolean;
  processedAt: Date;
}

export interface BackupRecordItem {
  id: string;
  backupType: string;
  filename: string;
  storagePath: string;
  sizeBytes: number;
  isEncrypted: boolean;
  checksum?: string;
  createdAt: Date;
}

// 2.2 Entities
export interface EmployeeWorkflowRecord {
  id: string;
  orgId: string;
  userId: string;
  type: 'ONBOARDING' | 'OFFBOARDING';
  status: 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  transferMailboxToUserId?: string;
  autoResponderEnabled?: boolean;
  autoResponderMessage?: string;
  forwardToEmail?: string;
  metadata?: any;
  createdAt: Date;
  completedAt?: Date;
}

export interface TeamFileRecord {
  id: string;
  orgId: string;
  uploadedByUserId: string;
  departmentId?: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  s3Key: string;
  version: number;
  isDeleted: boolean;
  createdAt: Date;
}

export interface GuestShareRecord {
  id: string;
  fileId: string;
  createdByUserId: string;
  shareToken: string;
  passwordHash?: string;
  maxDownloads: number;
  downloadCount: number;
  expiresAt: Date;
  isRevoked: boolean;
  createdAt: Date;
}

export interface FollowUpReminderRecord {
  id: string;
  mailboxId: string;
  messageId: string;
  threadId: string;
  reminderAt: Date;
  condition: 'IF_NO_REPLY' | 'ALWAYS';
  isTriggered: boolean;
  isCancelled: boolean;
  createdAt: Date;
}

export interface ReadReceiptRecord {
  id: string;
  messageId: string;
  senderEmail: string;
  recipientEmail: string;
  status: 'REQUESTED' | 'CONSENTED' | 'DECLINED' | 'SENT';
  consentedAt?: Date;
  sentAt?: Date;
  ipAddress?: string;
  createdAt: Date;
}

export interface PriorityInboxRuleRecord {
  id: string;
  mailboxId: string;
  name: string;
  vipSenders: string[];
  keywordBoosts: string[];
  minimumScore: number;
  isActive: boolean;
  createdAt: Date;
}

export interface UserPreferenceRecord {
  id: string;
  userId: string;
  keyboardShortcuts: Record<string, string>;
  desktopNotifications: boolean;
  soundNotifications: boolean;
  unreadReminderIntervalHours: number;
  theme: string;
  updatedAt: Date;
}

export interface CouponRecord {
  id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FLAT_INR';
  discountValue: number;
  maxRedemptions: number;
  timesRedeemed: number;
  validFrom: Date;
  validUntil?: Date;
  isActive: boolean;
  createdAt: Date;
}

export interface ResellerTenantRecord {
  id: string;
  orgId: string;
  brandName: string;
  customCname: string;
  logoUrl?: string;
  primaryColor: string;
  commissionRatePercent: number;
  totalRevenueInr: number;
  isActive: boolean;
  createdAt: Date;
}

// ==============================================================================
// 2.3 Enterprise Stability & Commercial Release Interfaces
// ==============================================================================

export interface RoleRecord {
  id: string;
  name: string;
  displayName: string;
  description: string;
  isSystem: boolean;
  orgId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PermissionRecord {
  id: string;
  action: string;
  resource: string;
  description: string;
}

export interface RelayApiKeyRecord {
  id: string;
  orgId: string;
  name: string;
  keyPrefix: string;
  keyHash: string;
  allowedIps?: string;
  rateLimit: number; // max per hour
  isActive: boolean;
  lastUsedAt?: Date;
  createdAt: Date;
}

export interface TransactionalEmailRecord {
  id: string;
  apiKeyId: string;
  orgId: string;
  senderEmail: string;
  recipientEmail: string;
  subject: string;
  bodyHtml?: string;
  status: 'QUEUED' | 'SENT' | 'DELIVERED' | 'BOUNCED' | 'DROPPED';
  smtpMessageId?: string;
  errorMessage?: string;
  openedAt?: Date;
  clickedAt?: Date;
  createdAt: Date;
}

export interface SuppressionRecord {
  id: string;
  orgId: string;
  email: string;
  reason: 'HARD_BOUNCE' | 'SPAM_COMPLAINT' | 'UNSUBSCRIBE';
  source?: string;
  createdAt: Date;
}

export interface SubscriptionPlanRecord {
  id: string;
  name: string;
  priceMonthlyInr: number;
  priceAnnualInr: number;
  includedMailboxes: number;
  storageGb: number;
  features: Record<string, any>;
  isActive: boolean;
}

export interface AffiliateRecord {
  id: string;
  userId: string;
  code: string;
  commissionRate: number;
  totalEarnings: number;
  status: 'ACTIVE' | 'SUSPENDED';
  createdAt: Date;
}

export interface ReferralRecord {
  id: string;
  affiliateId: string;
  referredOrgId: string;
  commissionEarned: number;
  status: 'CONVERTED' | 'PENDING';
  createdAt: Date;
}

export interface CommissionRecord {
  id: string;
  affiliateId: string;
  invoiceId: string;
  amount: number;
  status: 'PENDING' | 'APPROVED' | 'PAID';
  createdAt: Date;
}

export interface PayoutRecord {
  id: string;
  affiliateId: string;
  amount: number;
  reference?: string;
  status: 'COMPLETED';
  paidAt: Date;
}

export interface ApprovalRequestRecord {
  id: string;
  actionType: string;
  requestedById: string;
  approverId?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reason: string;
  details?: any;
  createdAt: Date;
  respondedAt?: Date;
}

export interface SyncCursorRecord {
  id: string;
  connectedAccountId: string;
  folderName: string;
  lastSyncedUid: number;
  highestModSeq: number;
  lastSyncAt: Date;
}

export interface PaymentRecord {
  id: string;
  orgId: string;
  invoiceId?: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
  gateway: string;
  method?: string;
  createdAt: Date;
}

export interface StorageAddOnRecord {
  id: string;
  orgId: string;
  storageGb: number;
  priceInr: number;
  createdAt: Date;
}

export class AppDataStore {
  public static users: Map<string, UserRecord> = new Map();
  public static domains: Map<string, DomainRecord> = new Map();
  public static mailboxes: Map<string, MailboxRecord> = new Map();
  public static aliases: Map<string, { id: string; aliasEmail: string; targetMailboxId: string; domainId: string }> = new Map();
  public static groups: Map<string, { id: string; name: string; email: string; domainId: string; members: string[]; description?: string }> = new Map();
  public static messages: Map<string, EmailMessageRecord> = new Map();
  public static configs: Map<string, { key: string; value: string; category: string; description: string }> = new Map();

  // 2.0 Entities
  public static folders: Map<string, FolderRecord> = new Map();
  public static labels: Map<string, LabelRecord> = new Map();
  public static drafts: Map<string, DraftRecord> = new Map();
  public static scheduledEmails: Map<string, ScheduledEmailRecord> = new Map();
  public static snoozedEmails: Map<string, SnoozedEmailRecord> = new Map();
  public static emailTemplates: Map<string, EmailTemplateRecord> = new Map();
  public static mailRules: Map<string, MailRuleRecord> = new Map();
  public static signatures: Map<string, SignatureRecord> = new Map();
  public static forwardingRules: Map<string, ForwardingRuleRecord> = new Map();
  public static senderPolicies: Map<string, SenderPolicyRecord> = new Map();
  public static fileShares: Map<string, FileShareRecord> = new Map();
  public static sharedMailboxes: Map<string, SharedMailboxRecord> = new Map();
  public static contacts: Map<string, ContactRecord> = new Map();
  public static calendarEvents: Map<string, CalendarEventRecord> = new Map();
  public static tasks: Map<string, TaskRecord> = new Map();
  public static connectedAccounts: Map<string, ConnectedAccountRecord> = new Map();
  public static migrationJobs: Map<string, MigrationJobRecord> = new Map();
  public static quarantineMessages: Map<string, QuarantineRecord> = new Map();
  public static subscriptions: Map<string, SubscriptionRecord> = new Map();
  public static invoices: Map<string, InvoiceRecord> = new Map();
  public static aiUsages: Map<string, { id: string; tokensUsed: number; actionType: string; createdAt: Date }> = new Map();

  // 2.1 Entities
  public static conversationNotes: Map<string, ConversationNoteRecord> = new Map();
  public static vacationResponders: Map<string, VacationResponderRecord> = new Map();
  public static meetingRooms: Map<string, MeetingRoomRecord> = new Map();
  public static roomBookings: Map<string, RoomBookingRecord> = new Map();
  public static bookingLinks: Map<string, BookingLinkRecord> = new Map();
  public static contactGroups: Map<string, ContactGroupRecord> = new Map();
  public static securityIncidents: Map<string, SecurityIncidentRecord> = new Map();
  public static paymentWebhooks: Map<string, PaymentWebhookRecord> = new Map();
  public static backupRecords: Map<string, BackupRecordItem> = new Map();
  public static rolePermissions: Map<string, { role: string; permission: string; scope: string }> = new Map();

  // 2.2 Entities
  public static employeeWorkflows: Map<string, EmployeeWorkflowRecord> = new Map();
  public static teamFiles: Map<string, TeamFileRecord> = new Map();
  public static guestShares: Map<string, GuestShareRecord> = new Map();
  public static followUpReminders: Map<string, FollowUpReminderRecord> = new Map();
  public static readReceipts: Map<string, ReadReceiptRecord> = new Map();
  public static priorityInboxRules: Map<string, PriorityInboxRuleRecord> = new Map();
  public static userPreferences: Map<string, UserPreferenceRecord> = new Map();
  public static coupons: Map<string, CouponRecord> = new Map();
  public static resellerTenants: Map<string, ResellerTenantRecord> = new Map();

  // 2.3 Entities
  public static roles: Map<string, RoleRecord> = new Map();
  public static permissions: Map<string, PermissionRecord> = new Map();
  public static relayApiKeys: Map<string, RelayApiKeyRecord> = new Map();
  public static transactionalEmails: Map<string, TransactionalEmailRecord> = new Map();
  public static suppressionEntries: Map<string, SuppressionRecord> = new Map();
  public static subscriptionPlans: Map<string, SubscriptionPlanRecord> = new Map();
  public static storageAddOns: Map<string, StorageAddOnRecord> = new Map();
  public static affiliates: Map<string, AffiliateRecord> = new Map();
  public static referrals: Map<string, ReferralRecord> = new Map();
  public static commissions: Map<string, CommissionRecord> = new Map();
  public static payouts: Map<string, PayoutRecord> = new Map();
  public static approvalRequests: Map<string, ApprovalRequestRecord> = new Map();
  public static syncCursors: Map<string, SyncCursorRecord> = new Map();
  public static payments: Map<string, PaymentRecord> = new Map();
  public static brandingConfigs: Map<string, { orgId: string; brandName: string; logoUrl?: string; primaryColor: string; customCname?: string }> = new Map();

  // 2.4.2 Entities (Devices, Payout Idempotency, Data Exports)
  public static corporateDevices: Map<string, any> = new Map();
  public static payoutIdempotencyRecords: Map<string, any> = new Map();
  public static customerExports: Map<string, any> = new Map();

  private static initialized = false;

  public static async initialize() {
    if (this.initialized) return;

    // 1. Primary Domain: swordnex.com
    const domainId = 'dom_swordnex_primary_001';
    const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    const formattedKey = publicKey.replace(/-----[A-Z ]+-----/g, '').replace(/\s+/g, '');

    const primaryDomain: DomainRecord = {
      id: domainId,
      name: 'swordnex.com',
      isPrimary: true,
      status: 'VERIFIED',
      dkimSelector: 'swordnex',
      dkimPublicKey: formattedKey,
      dkimPrivateKey: EncryptionService.encrypt(privateKey),
      spfRecord: 'v=spf1 include:_spf.swordnex.com ~all',
      dmarcRecord: 'v=DMARC1; p=quarantine; rua=mailto:dmarc@swordnex.com; pct=100',
      maxMailboxes: 1000,
      storageQuotaBytes: 1073741824000, // 1 TB
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date(),
    };
    this.domains.set(primaryDomain.id, primaryDomain);

    // Initialize Default Role Permissions
    this.rolePermissions.set('superadmin_all', { role: 'SUPERADMIN', permission: '*', scope: 'GLOBAL' });
    this.rolePermissions.set('admin_domain', { role: 'ADMIN', permission: 'domain:*', scope: 'DOMAIN' });
    this.rolePermissions.set('admin_mailbox', { role: 'ADMIN', permission: 'mailbox:*', scope: 'DOMAIN' });
    this.rolePermissions.set('user_mail', { role: 'USER', permission: 'mail:*', scope: 'PERSONAL' });
    this.rolePermissions.set('compliance_audit', { role: 'COMPLIANCE_OFFICER', permission: 'compliance:*', scope: 'ORGANIZATION' });

    // Seed test personas only in development or when explicitly enabled
    if (!config.seedTestAccounts) {
      this.initialized = true;
      return;
    }

    // 2. Pre-hash passwords (bcrypt 12 rounds)
    const superAdminHash = await bcrypt.hash('Super@SwordNex2026!', 12);
    const adminHash = await bcrypt.hash('Admin@SwordNex2026!', 12);
    const userHash = await bcrypt.hash('User@SwordNex2026!', 12);

    // 3. User 1: Super Admin
    const superAdminUser: UserRecord = {
      id: 'usr_superadmin_001',
      email: 'superadmin@swordnex.com',
      passwordHash: superAdminHash,
      fullName: 'SwordNex Platform Super Admin',
      role: 'SUPERADMIN',
      status: 'ACTIVE',
      domainId: primaryDomain.id,
      is2FAEnabled: false,
      forcePasswordChange: true,
      quotaBytes: 107374182400, // 100 GB
      storageUsedBytes: 524288000,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date(),
    };
    this.users.set(superAdminUser.email.toLowerCase(), superAdminUser);

    const superAdminMailbox: MailboxRecord = {
      id: 'mbx_superadmin_001',
      userId: superAdminUser.id,
      email: superAdminUser.email,
      localPart: 'superadmin',
      domainId: primaryDomain.id,
      status: 'ACTIVE',
      quotaBytes: 107374182400,
      usedBytes: 524288000,
      dailyLimit: 2000,
      sentToday: 15,
      signature: '<p>--<br/><strong>Super Admin</strong><br/>SwordNex Technologies Private Limited</p>',
      autoReplyEnabled: false,
      undoSendDelaySecs: 10,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.mailboxes.set(superAdminMailbox.id, superAdminMailbox);

    // 4. User 2: Domain Admin
    const adminUser: UserRecord = {
      id: 'usr_admin_001',
      email: 'admin@swordnex.com',
      passwordHash: adminHash,
      fullName: 'SwordNex Domain Administrator',
      role: 'ADMIN',
      status: 'ACTIVE',
      domainId: primaryDomain.id,
      is2FAEnabled: false,
      forcePasswordChange: true,
      quotaBytes: 53687091200, // 50 GB
      storageUsedBytes: 2147483648,
      createdAt: new Date('2026-01-05T00:00:00.000Z'),
      updatedAt: new Date(),
    };
    this.users.set(adminUser.email.toLowerCase(), adminUser);

    const adminMailbox: MailboxRecord = {
      id: 'mbx_admin_001',
      userId: adminUser.id,
      email: adminUser.email,
      localPart: 'admin',
      domainId: primaryDomain.id,
      status: 'ACTIVE',
      quotaBytes: 53687091200,
      usedBytes: 2147483648,
      dailyLimit: 1000,
      sentToday: 42,
      signature: '<p>--<br/><strong>SwordNex Systems Administrator</strong><br/>SwordNex Technologies</p>',
      autoReplyEnabled: false,
      undoSendDelaySecs: 10,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.mailboxes.set(adminMailbox.id, adminMailbox);

    // 5. User 3: Corporate User
    const standardUser: UserRecord = {
      id: 'usr_user_001',
      email: 'user@swordnex.com',
      passwordHash: userHash,
      fullName: 'SwordNex Corporate User',
      role: 'USER',
      status: 'ACTIVE',
      domainId: primaryDomain.id,
      is2FAEnabled: false,
      forcePasswordChange: true,
      quotaBytes: 16106127360, // 15 GB
      storageUsedBytes: 850000000,
      createdAt: new Date('2026-01-10T00:00:00.000Z'),
      updatedAt: new Date(),
    };
    this.users.set(standardUser.email.toLowerCase(), standardUser);

    const userMailbox: MailboxRecord = {
      id: 'mbx_user_001',
      userId: standardUser.id,
      email: standardUser.email,
      localPart: 'user',
      domainId: primaryDomain.id,
      status: 'ACTIVE',
      quotaBytes: 16106127360,
      usedBytes: 850000000,
      dailyLimit: 500,
      sentToday: 8,
      signature: '<p>--<br/><strong>Corporate User</strong><br/>SwordNex Mail</p>',
      autoReplyEnabled: false,
      undoSendDelaySecs: 10,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.mailboxes.set(userMailbox.id, userMailbox);

    // 6. Aliases & Groups
    this.aliases.set('al_01', {
      id: 'al_01',
      aliasEmail: 'security@swordnex.com',
      targetMailboxId: adminMailbox.id,
      domainId: primaryDomain.id,
    });
    this.aliases.set('al_02', {
      id: 'al_02',
      aliasEmail: 'helpdesk@swordnex.com',
      targetMailboxId: userMailbox.id,
      domainId: primaryDomain.id,
    });

    this.groups.set('grp_01', {
      id: 'grp_01',
      name: 'All Employees',
      email: 'all@swordnex.com',
      domainId: primaryDomain.id,
      members: ['superadmin@swordnex.com', 'admin@swordnex.com', 'user@swordnex.com'],
      description: 'Company-wide announcement list',
    });

    // 7. Seed Folders
    this.folders.set('fld_01', {
      id: 'fld_01',
      mailboxId: userMailbox.id,
      name: 'Projects',
      color: '#38bdf8',
      icon: 'Folder',
      order: 1,
      createdAt: new Date(),
    });
    this.folders.set('fld_02', {
      id: 'fld_02',
      mailboxId: userMailbox.id,
      parentId: 'fld_01',
      name: 'Frontend 2.0',
      color: '#818cf8',
      icon: 'FolderKanban',
      order: 2,
      createdAt: new Date(),
    });
    this.folders.set('fld_03', {
      id: 'fld_03',
      mailboxId: userMailbox.id,
      name: 'Invoices',
      color: '#34d399',
      icon: 'Receipt',
      order: 3,
      createdAt: new Date(),
    });

    // 8. Seed Labels
    this.labels.set('lbl_01', { id: 'lbl_01', mailboxId: userMailbox.id, name: 'Client', color: '#38bdf8' });
    this.labels.set('lbl_02', { id: 'lbl_02', mailboxId: userMailbox.id, name: 'Important', color: '#f59e0b' });
    this.labels.set('lbl_03', { id: 'lbl_03', mailboxId: userMailbox.id, name: 'Finance', color: '#10b981' });
    this.labels.set('lbl_04', { id: 'lbl_04', mailboxId: userMailbox.id, name: 'Security', color: '#ef4444' });

    // 9. Seed Templates
    this.emailTemplates.set('tmpl_01', {
      id: 'tmpl_01',
      mailboxId: userMailbox.id,
      name: 'Enterprise Proposal Introduction',
      category: 'Sales',
      subject: 'Proposal: SwordNex Mail Cloud Infrastructure for {{company_name}}',
      bodyHtml: '<p>Dear {{contact_name}},</p><p>Thank you for considering SwordNex Mail. Attached is our enterprise deliverability proposal customized for {{company_name}}.</p><p>Best regards,<br/>SwordNex Team</p>',
      variables: ['company_name', 'contact_name'],
      isShared: true,
    });
    this.emailTemplates.set('tmpl_02', {
      id: 'tmpl_02',
      mailboxId: userMailbox.id,
      name: 'Customer Support Acknowledgment',
      category: 'Support',
      subject: 'Re: [Ticket #{{ticket_id}}] Support Request Received',
      bodyHtml: '<p>Hi {{customer_name}},</p><p>Your ticket #{{ticket_id}} has been assigned to our operations team. We will respond within 2 hours.</p>',
      variables: ['ticket_id', 'customer_name'],
      isShared: true,
    });

    // 10. Seed Multiple Signatures
    this.signatures.set('sig_01', {
      id: 'sig_01',
      mailboxId: userMailbox.id,
      name: 'Corporate Official',
      bodyHtml: '<p>--<br/><strong>SwordNex Corporate User</strong><br/>SwordNex Technologies Private Limited<br/><a href="https://swordnex.com">https://swordnex.com</a></p>',
      isDefaultNew: true,
      isDefaultReply: false,
    });
    this.signatures.set('sig_02', {
      id: 'sig_02',
      mailboxId: userMailbox.id,
      name: 'Quick Reply Signature',
      bodyHtml: '<p>--<br/>Thanks, User @ SwordNex</p>',
      isDefaultNew: false,
      isDefaultReply: true,
    });

    // 11. Seed Mail Rules
    this.mailRules.set('rule_01', {
      id: 'rule_01',
      mailboxId: userMailbox.id,
      name: 'Auto-categorize Invoices',
      priority: 1,
      isEnabled: true,
      conditions: { field: 'subject', operator: 'contains', value: 'Invoice' },
      actions: { action: 'apply_label', target: 'Finance' },
    });

    // 12. Seed Contacts
    this.contacts.set('cnt_01', {
      id: 'cnt_01',
      userId: userMailbox.userId,
      fullName: 'Ratan Kumar',
      email: 'procurement@tcs-cloud.in',
      phoneNumber: '+91 98765 43210',
      company: 'Tata Consultancy Services',
      designation: 'Enterprise Cloud Lead',
      isShared: true,
    });
    this.contacts.set('cnt_02', {
      id: 'cnt_02',
      userId: userMailbox.userId,
      fullName: 'Priya Sharma',
      email: 'priya.s@swordnex.com',
      phoneNumber: '+91 98111 22334',
      company: 'SwordNex Technologies',
      designation: 'Principal Security Architect',
      isShared: true,
    });

    // 13. Seed Calendar Events
    this.calendarEvents.set('cal_01', {
      id: 'cal_01',
      creatorId: userMailbox.userId,
      title: 'SwordNex Mail 2.0 Architectural Review',
      description: 'Reviewing conversation threading, calendar CalDAV, and enterprise SSO rollout.',
      location: 'Virtual Conference Room 1',
      startTime: new Date(Date.now() + 2 * 3600 * 1000),
      endTime: new Date(Date.now() + 3 * 3600 * 1000),
      isAllDay: false,
      attendees: ['user@swordnex.com', 'admin@swordnex.com'],
    });

    // 14. Seed Tasks
    this.tasks.set('tsk_01', {
      id: 'tsk_01',
      creatorId: userMailbox.userId,
      assigneeId: userMailbox.userId,
      title: 'Verify DKIM-2048 and DMARC alignment for swordnex.com',
      description: 'Run DNS check and ensure quarantine policy has 100% enforcement.',
      priority: 'HIGH',
      status: 'IN_PROGRESS',
      dueDate: new Date(Date.now() + 24 * 3600 * 1000),
    });
    this.tasks.set('tsk_02', {
      id: 'tsk_02',
      creatorId: userMailbox.userId,
      assigneeId: userMailbox.userId,
      title: 'Review Razorpay annual subscription invoice template',
      description: 'Confirm GST 18% calculation aligns with Indian tax requirements.',
      priority: 'MEDIUM',
      status: 'TODO',
      dueDate: new Date(Date.now() + 48 * 3600 * 1000),
    });

    // 15. Seed Shared Mailbox
    this.sharedMailboxes.set('smb_01', {
      id: 'smb_01',
      name: 'Customer Support',
      email: 'support@swordnex.com',
      members: [
        { userId: standardUser.id, permission: 'READ_AND_REPLY' },
        { userId: adminUser.id, permission: 'FULL_ACCESS' },
      ],
    });

    // 16. Seed Connected Account
    this.connectedAccounts.set('conn_01', {
      id: 'conn_01',
      userId: standardUser.id,
      provider: 'GOOGLE',
      email: 'user.personal@gmail.com',
      displayName: 'Personal Gmail',
      syncStatus: 'SYNCED',
      lastSyncAt: new Date(Date.now() - 10 * 60 * 1000),
    });

    // 17. Seed Subscriptions & Invoices
    this.subscriptions.set('sub_01', {
      id: 'sub_01',
      planCode: 'PRO_199',
      planName: 'SwordNex Mail Professional Tier',
      priceInr: 199,
      seatCount: 15,
      status: 'ACTIVE',
      currentEnd: new Date(Date.now() + 30 * 86400 * 1000),
    });
    this.invoices.set('inv_01', {
      id: 'inv_01',
      invoiceNumber: 'INV-2026-8849',
      amountTotal: 2985,
      taxIgst: 455,
      currency: 'INR',
      status: 'PAID',
      createdAt: new Date('2026-03-01T00:00:00.000Z'),
    });

    // 18. Seed Emails in User Mailbox with Threads & Categories
    const thread1 = 'th_001_welcome';
    const msg1: EmailMessageRecord = {
      id: 'msg_001',
      messageId: `<welcome_msg_001@swordnex.com>`,
      threadId: thread1,
      mailboxId: userMailbox.id,
      folder: 'inbox',
      category: 'Work',
      fromAddress: 'security@swordnex.com',
      fromName: 'SwordNex Security Operations',
      toAddresses: ['user@swordnex.com'],
      ccAddresses: [],
      bccAddresses: [],
      subject: 'Welcome to SwordNex Mail 2.0 — Carrier-Grade Deliverability Enforced',
      preview: 'Your enterprise mailbox is protected with DKIM-2048, DMARC quarantine alignment, and TLS 1.3 encryption...',
      bodyHtml: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #e2e8f0; background: #0b0f19; padding: 24px; border-radius: 12px;">
          <h2 style="color: #38bdf8; margin-top: 0;">Welcome to SwordNex Mail 2.0</h2>
          <p>Dear User,</p>
          <p>Your business email account on <strong>swordnex.com</strong> is fully activated with carrier-grade security.</p>
          <div style="background: #111827; border: 1px solid #1e293b; border-radius: 8px; padding: 16px; margin: 20px 0;">
            <h4 style="color: #38bdf8; margin: 0 0 10px 0;">Authentication & Deliverability Status:</h4>
            <ul style="color: #cbd5e1; padding-left: 20px; margin: 0;">
              <li><strong>SPF:</strong> PASS (v=spf1 include:_spf.swordnex.com ~all)</li>
              <li><strong>DKIM-2048:</strong> PASS (selector: swordnex._domainkey)</li>
              <li><strong>DMARC:</strong> PASS (p=quarantine; pct=100)</li>
              <li><strong>Transport:</strong> TLS 1.3 Encrypted</li>
            </ul>
          </div>
          <p>Best regards,<br/><strong>SwordNex Technologies Private Limited</strong></p>
        </div>
      `,
      bodyText: 'Welcome to SwordNex Mail 2.0. Your mailbox is active and secured with SPF, DKIM-2048, and DMARC.',
      isRead: false,
      isStarred: true,
      isImportant: true,
      isDraft: false,
      labels: ['Security', 'Infra'],
      sizeBytes: 142850,
      spfPass: true,
      dkimPass: true,
      dmarcPass: true,
      tlsVersion: 'TLSv1.3',
      receivedAt: new Date(Date.now() - 30 * 60 * 1000),
      createdAt: new Date(Date.now() - 30 * 60 * 1000),
      attachments: [
        {
          id: 'att_01',
          filename: 'SwordNex_Deliverability_Audit.pdf',
          contentType: 'application/pdf',
          sizeBytes: 142850,
          downloadUrl: '/api/mail/attachment/att_01',
        },
      ],
    };
    this.messages.set(msg1.id, msg1);

    const msg2: EmailMessageRecord = {
      id: 'msg_002',
      messageId: `<procure_002@swordnex.com>`,
      threadId: 'th_002_tcs',
      mailboxId: userMailbox.id,
      folder: 'inbox',
      category: 'Finance',
      fromAddress: 'procurement@tcs-cloud.in',
      fromName: 'Tata Consultancy Services',
      toAddresses: ['user@swordnex.com'],
      ccAddresses: [],
      bccAddresses: [],
      subject: 'Tax Invoice & Enterprise Cloud Migration Schedule - 5,000 Mailboxes',
      preview: 'Please find attached the renewal tax invoice INV-2026-8849 and migration schedule for 5,000 corporate seats...',
      bodyHtml: `
        <p>Dear SwordNex Team,</p>
        <p>We confirm receipt of the updated 7-year retention policy. Payment of ₹2,938.20 (including 18% IGST) for subscription renewal has been captured.</p>
        <p>Looking forward to the Phase 2 cutover.</p>
        <p>Regards,<br/><strong>Ratan Kumar</strong><br/>Enterprise Infrastructure Lead, TCS</p>
      `,
      bodyText: 'We confirm receipt of the updated 7-year retention policy. Payment has been captured.',
      isRead: true,
      isStarred: true,
      isImportant: false,
      isDraft: false,
      labels: ['Client', 'Finance'],
      sizeBytes: 34500,
      spfPass: true,
      dkimPass: true,
      dmarcPass: true,
      tlsVersion: 'TLSv1.3',
      receivedAt: new Date(Date.now() - 2 * 3600 * 1000),
      createdAt: new Date(Date.now() - 2 * 3600 * 1000),
      attachments: [],
    };
    this.messages.set(msg2.id, msg2);

    // 19. System Configurations
    this.configs.set('SMTP_HOST', { key: 'SMTP_HOST', value: 'mail.swordnex.com', category: 'smtp', description: 'Primary SMTP Host' });
    this.configs.set('SMTP_PORT', { key: 'SMTP_PORT', value: '587', category: 'smtp', description: 'STARTTLS Port' });
    this.configs.set('IMAP_HOST', { key: 'IMAP_HOST', value: 'mail.swordnex.com', category: 'imap', description: 'IMAP Host' });
    this.configs.set('IMAP_PORT', { key: 'IMAP_PORT', value: '993', category: 'imap', description: 'IMAPS Port' });
    this.configs.set('SPAM_THRESHOLD', { key: 'SPAM_THRESHOLD', value: '5.0', category: 'spam', description: 'Spam score threshold' });

    // 20. Version 2.2 Seed Records (Coupons, Preferences, Reseller, Team Storage)
    this.coupons.set('SWORDNEX20', {
      id: 'cpn_20',
      code: 'SWORDNEX20',
      discountType: 'PERCENTAGE',
      discountValue: 20,
      maxRedemptions: 500,
      timesRedeemed: 42,
      validFrom: new Date('2026-01-01'),
      isActive: true,
      createdAt: new Date(),
    });

    this.coupons.set('LAUNCH50', {
      id: 'cpn_50',
      code: 'LAUNCH50',
      discountType: 'PERCENTAGE',
      discountValue: 50,
      maxRedemptions: 100,
      timesRedeemed: 15,
      validFrom: new Date('2026-01-01'),
      isActive: true,
      createdAt: new Date(),
    });

    this.userPreferences.set(standardUser.id, {
      id: `pref_${standardUser.id}`,
      userId: standardUser.id,
      keyboardShortcuts: { compose: 'c', archive: 'e', delete: 'd', star: 's', reply: 'r', forward: 'f' },
      desktopNotifications: true,
      soundNotifications: true,
      unreadReminderIntervalHours: 24,
      theme: 'dark',
      updatedAt: new Date(),
    });

    this.priorityInboxRules.set(`prule_${userMailbox.id}`, {
      id: `prule_${userMailbox.id}`,
      mailboxId: userMailbox.id,
      name: 'Default Corporate Priority Heuristic',
      vipSenders: ['security@swordnex.com', 'admin@swordnex.com', 'ceo@swordnex.com'],
      keywordBoosts: ['urgent', 'contract', 'invoice', 'security alert', 'confidential'],
      minimumScore: 70,
      isActive: true,
      createdAt: new Date(),
    });

    this.resellerTenants.set('reseller_001', {
      id: 'reseller_001',
      orgId: 'org_001',
      brandName: 'SwordNex Cloud Partners',
      customCname: 'mail.swordnexcloud.com',
      logoUrl: 'https://swordnex.com/assets/reseller-logo.png',
      primaryColor: '#0ea5e9',
      commissionRatePercent: 20.0,
      totalRevenueInr: 450000.0,
      isActive: true,
      createdAt: new Date(),
    });

    this.teamFiles.set('file_vault_01', {
      id: 'file_vault_01',
      orgId: 'org_001',
      uploadedByUserId: standardUser.id,
      departmentId: 'dept_eng',
      name: 'SwordNex_Architecture_Specification_v2.2.pdf',
      sizeBytes: 12582912, // 12 MB
      mimeType: 'application/pdf',
      s3Key: 'vault/org_001/SwordNex_Architecture_Specification_v2.2.pdf',
      version: 1,
      isDeleted: false,
      createdAt: new Date(),
    });

    // 21. Version 2.3 Seed Records (Roles, Permissions, Plans, Relay API Key, Branding)
    const seedRoles: RoleRecord[] = [
      { id: 'role_superadmin', name: 'SUPER_ADMIN', displayName: 'Super Administrator', description: 'Full platform administrative control', isSystem: true, createdAt: new Date(), updatedAt: new Date() },
      { id: 'role_domainadmin', name: 'DOMAIN_ADMIN', displayName: 'Domain Administrator', description: 'Domain-scoped administrative control', isSystem: true, createdAt: new Date(), updatedAt: new Date() },
      { id: 'role_deptadmin', name: 'DEPT_ADMIN', displayName: 'Department Administrator', description: 'Departmental management and delegation', isSystem: true, createdAt: new Date(), updatedAt: new Date() },
      { id: 'role_compliance', name: 'COMPLIANCE_OFFICER', displayName: 'Compliance Officer', description: 'Audit logs, legal hold and retention', isSystem: true, createdAt: new Date(), updatedAt: new Date() },
      { id: 'role_user', name: 'USER', displayName: 'Standard Corporate User', description: 'Standard corporate webmail access', isSystem: true, createdAt: new Date(), updatedAt: new Date() },
    ];
    for (const r of seedRoles) this.roles.set(r.name, r);

    const seedPerms: PermissionRecord[] = [
      { id: 'perm_mail_read', action: 'read', resource: 'mail', description: 'Read mailboxes and messages' },
      { id: 'perm_mail_send', action: 'send', resource: 'mail', description: 'Compose and dispatch outbound messages' },
      { id: 'perm_mail_delete', action: 'delete', resource: 'mail', description: 'Purge messages and folders' },
      { id: 'perm_domain_manage', action: 'manage', resource: 'domain', description: 'Configure DNS, DKIM, and custom domains' },
      { id: 'perm_mailbox_manage', action: 'manage', resource: 'mailbox', description: 'Provision, suspend, or resize mailboxes' },
      { id: 'perm_billing_manage', action: 'manage', resource: 'billing', description: 'Manage plans, invoices, and payment methods' },
      { id: 'perm_security_manage', action: 'manage', resource: 'security', description: 'Rotate encryption keys and view incidents' },
      { id: 'perm_audit_read', action: 'read', resource: 'audit', description: 'Inspect tamper-evident system audit logs' },
      { id: 'perm_relay_manage', action: 'manage', resource: 'relay', description: 'Manage transactional SMTP relay API keys' },
      { id: 'perm_relay_send', action: 'send', resource: 'relay', description: 'Submit transactional emails via REST or SMTP' },
    ];
    for (const p of seedPerms) this.permissions.set(`${p.action}:${p.resource}`, p);

    const seedPlans: SubscriptionPlanRecord[] = [
      { id: 'LITE_49', name: 'SwordNex Lite', priceMonthlyInr: 49, priceAnnualInr: 499, includedMailboxes: 5, storageGb: 5, features: { customDomains: 1, sharedMailboxes: 1, aiFeatures: false }, isActive: true },
      { id: 'BIZ_99', name: 'SwordNex Business', priceMonthlyInr: 99, priceAnnualInr: 999, includedMailboxes: 25, storageGb: 15, features: { customDomains: 5, sharedMailboxes: 5, aiFeatures: true }, isActive: true },
      { id: 'PRO_199', name: 'SwordNex Professional', priceMonthlyInr: 199, priceAnnualInr: 1999, includedMailboxes: 100, storageGb: 50, features: { customDomains: 'Unlimited', sharedMailboxes: 25, aiFeatures: true }, isActive: true },
      { id: 'ENT_CUSTOM', name: 'SwordNex Enterprise', priceMonthlyInr: 0, priceAnnualInr: 0, includedMailboxes: 1000, storageGb: 500, features: { customDomains: 'Unlimited', dedicatedInfra: true, sla: '99.99%' }, isActive: true },
    ];
    for (const pl of seedPlans) this.subscriptionPlans.set(pl.id, pl);

    // Transactional Relay Demo Key (Key: swk_live_demo_key_swordnex_2026)
    const demoKeyHash = crypto.createHash('sha256').update('swk_live_demo_key_swordnex_2026').digest('hex');
    this.relayApiKeys.set('key_demo_01', {
      id: 'key_demo_01',
      orgId: 'org_001',
      name: 'Production Transactional Relay Key',
      keyPrefix: 'swk_live_',
      keyHash: demoKeyHash,
      allowedIps: '0.0.0.0/0',
      rateLimit: 1000,
      isActive: true,
      createdAt: new Date(),
    });

    // Default Organization Branding
    this.brandingConfigs.set('org_001', {
      orgId: 'org_001',
      brandName: 'SwordNex Technologies Private Limited',
      logoUrl: 'https://mail.swordnex.com/assets/swordnex-logo.svg',
      primaryColor: '#38bdf8',
      customCname: 'mail.swordnex.com',
    });

    this.initialized = true;
    console.log('[AppDataStore 2.3] Master in-memory repository loaded with full 2.3 enterprise & commercial collections.');
  }
}
