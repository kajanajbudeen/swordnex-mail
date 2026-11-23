export enum MailboxStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  ARCHIVED = 'archived',
  DELETED = 'deleted',
}

export interface IMailbox {
  id: string;
  tenantId: string;
  domainId: string;
  userId?: string;
  localPart: string;
  emailAddress: string;
  displayName: string;
  status: MailboxStatus;
  storageUsedBytes: number;
  storageQuotaBytes: number;
  dailySendingQuota: number;
  emailsSentToday: number;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMailboxAlias {
  id: string;
  tenantId: string;
  mailboxId: string;
  aliasEmail: string;
  isActive: boolean;
  createdAt: Date;
}

export interface IMailboxForwarding {
  id: string;
  tenantId: string;
  mailboxId: string;
  destinationEmail: string;
  keepLocalCopy: boolean;
  isActive: boolean;
  createdAt: Date;
}

export interface ICreateMailboxDto {
  domainId: string;
  localPart: string;
  displayName: string;
  password?: string;
  storageQuotaBytes?: number;
  dailySendingQuota?: number;
}

export interface IUpdateMailboxDto {
  displayName?: string;
  status?: MailboxStatus;
  storageQuotaBytes?: number;
  dailySendingQuota?: number;
}

export interface IResetMailboxPasswordDto {
  newPassword: string;
}
