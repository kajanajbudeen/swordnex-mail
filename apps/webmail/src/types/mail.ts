export type FolderType =
  | 'inbox'
  | 'sent'
  | 'drafts'
  | 'archive'
  | 'spam'
  | 'trash'
  | 'starred'
  | 'important';

export interface EmailAttachment {
  id: string;
  filename: string;
  sizeBytes: number;
  contentType: string;
  downloadUrl?: string;
}

export interface EmailMessage {
  id: string;
  folder: FolderType;
  fromName: string;
  fromAddress: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  preview: string;
  bodyHtml: string;
  bodyText: string;
  date: string;
  isRead: boolean;
  isStarred: boolean;
  isImportant?: boolean;
  labels?: string[];
  attachments?: EmailAttachment[];
  securityStatus?: {
    spfPass: boolean;
    dkimPass: boolean;
    dmarcPass: boolean;
    tlsVersion: string;
  };
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  tenantId: string;
  roles: string[];
  storageUsedBytes: number;
  storageQuotaBytes: number;
}

export interface UserSettings {
  displayName: string;
  signatureHtml: string;
  autoReplyEnabled: boolean;
  autoReplySubject: string;
  autoReplyBody: string;
  autoReplyStartDate?: string;
  autoReplyEndDate?: string;
}

export type PortalView = 'webmail' | 'tenant_admin' | 'super_admin';

export interface DnsRecordInfo {
  type: string;
  host: string;
  value: string;
  priority?: number;
  purpose: string;
  isConfigured?: boolean;
}

export interface TenantDomain {
  id: string;
  domainName: string;
  isPrimary: boolean;
  status: 'verified' | 'pending_verification' | 'failed';
  verificationToken?: string;
  dnsRecords: DnsRecordInfo[];
  createdAt: string;
}

export interface TenantMailbox {
  id: string;
  email: string;
  localPart: string;
  domainId: string;
  fullName: string;
  status: 'active' | 'suspended';
  storageQuotaBytes: number;
  storageUsedBytes: number;
  dailySendLimit: number;
  sentToday: number;
  aliases: string[];
}

export interface TenantItem {
  id: string;
  name: string;
  slug: string;
  status: 'active' | 'suspended';
  country: string;
  planTier: string;
  maxMailboxes: number;
  storageQuotaBytes: number;
  domainsCount?: number;
  mailboxesCount?: number;
  primaryDomain?: string;
  createdAt: string;
}

export interface SuperAdminMetrics {
  totalTenants: number;
  activeTenants: number;
  totalUsers: number;
  totalMailboxes: number;
  monthlyRecurringRevenueInr: number;
  annualRecurringRevenueInr: number;
  storageConsumedBytes: number;
  totalStorageAllocatedBytes: number;
  inboundMailVolumeToday: number;
  outboundMailVolumeToday: number;
  spamBlockedToday: number;
  failedDeliveriesToday: number;
  deliverySuccessRate: number;
  serverHealth: {
    cpuUsagePercent: number;
    ramUsageMb: number;
    ramTotalMb: number;
    diskUsagePercent: number;
    stalwartMailServer: string;
    postgresql: string;
    redis: string;
    minioObjectStorage: string;
  };
}
