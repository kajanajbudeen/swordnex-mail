export enum DomainStatus {
  PENDING_VERIFICATION = 'pending_verification',
  VERIFIED = 'verified',
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  FAILED = 'failed',
}

export enum DnsRecordType {
  MX = 'MX',
  TXT = 'TXT',
  CNAME = 'CNAME',
  A = 'A',
  AAAA = 'AAAA',
}

export enum DnsRecordStatus {
  VERIFIED = 'verified',
  UNVERIFIED = 'unverified',
  MISMATCH = 'mismatch',
  ERROR = 'error',
}

export interface IDomain {
  id: string;
  tenantId: string;
  domainName: string;
  status: DomainStatus;
  dkimSelector: string;
  dkimPublicKey?: string;
  isPrimary: boolean;
  mxVerified: boolean;
  spfVerified: boolean;
  dkimVerified: boolean;
  dmarcVerified: boolean;
  verifiedAt?: Date;
  lastDnsCheckAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IDomainDnsRecord {
  id: string;
  domainId: string;
  recordType: DnsRecordType;
  hostName: string;
  expectedValue: string;
  priority?: number;
  status: DnsRecordStatus;
  lastObservedValue?: string;
  lastCheckedAt?: Date;
}

export interface ICreateDomainDto {
  domainName: string;
  isPrimary?: boolean;
}

export interface IDnsCheckResult {
  domainId: string;
  domainName: string;
  allPassed: boolean;
  mxValid: boolean;
  spfValid: boolean;
  dkimValid: boolean;
  dmarcValid: boolean;
  records: IDomainDnsRecord[];
}
