export enum TenantStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  CANCELLED = 'cancelled',
  DELETED = 'deleted',
}

export interface ITenant {
  id: string;
  name: string;
  slug: string;
  status: TenantStatus;
  legalBusinessName?: string;
  taxIdentifier?: string;
  country: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITenantSettings {
  id: string;
  tenantId: string;
  maxDomains: number;
  maxMailboxes: number;
  maxStorageBytes: number;
  defaultMailboxQuotaBytes: number;
  enforceMfa: boolean;
  allowedIpRanges: string[];
  retentionDays: number;
  brandingLogoUrl?: string;
  customLoginDomain?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICreateTenantDto {
  name: string;
  slug: string;
  legalBusinessName?: string;
  taxIdentifier?: string;
  country?: string;
  adminEmail: string;
  adminPassword: string;
  adminFullName: string;
  planId?: string;
}

export interface IUpdateTenantDto {
  name?: string;
  legalBusinessName?: string;
  taxIdentifier?: string;
  status?: TenantStatus;
}
