/**
 * SWORDNEX MAIL — DOMAIN PROVISIONING & DNS SERVICE
 * SwordNex Technologies Private Limited
 */

import { randomUUID } from 'node:crypto';
import {
  DomainStatus,
  DnsRecordType,
  DnsRecordStatus,
  IDomain,
  IDomainDnsRecord,
} from '@swordnex/shared-types';
import { validateDomainName } from '@swordnex/validation';
import { generateDkimKeyPair } from '../../common/dkim.js';
import { DnsVerifierService, IDnsVerificationReport } from './dns-verifier.service.js';

export interface ICreateDomainParams {
  tenantId: string;
  domainName: string;
  isPrimary?: boolean;
}

export interface IDomainWithDnsRecords extends IDomain {
  verificationToken: string;
  dnsRecords: IDomainDnsRecord[];
}

export class DomainProvisioningService {
  private readonly domains: Map<string, IDomainWithDnsRecords> = new Map();
  private readonly dnsVerifier: DnsVerifierService;
  private readonly baseMailServer: string;

  constructor(
    dnsVerifier = new DnsVerifierService(),
    baseMailServer = 'mx1.swordnex.com'
  ) {
    this.dnsVerifier = dnsVerifier;
    this.baseMailServer = baseMailServer;
  }

  /**
   * Add a new custom domain to a tenant and generate all required DNS records
   */
  async addDomain(params: ICreateDomainParams): Promise<IDomainWithDnsRecords> {
    const cleanDomain = params.domainName.trim().toLowerCase();
    const val = validateDomainName(cleanDomain);
    if (!val.isValid) {
      throw new Error(`Invalid domain name: ${val.errors.join(', ')}`);
    }

    // Check uniqueness
    for (const d of this.domains.values()) {
      if (d.domainName === cleanDomain) {
        throw new Error(`Domain '${cleanDomain}' is already registered on SwordNex Mail`);
      }
    }

    const domainId = `dom_${randomUUID()}`;
    const verificationToken = `swordnex-verify=${randomUUID().replace(/-/g, '')}`;

    // Generate 2048-bit RSA DKIM keys
    const dkimKeys = generateDkimKeyPair(cleanDomain, 'swordnex');

    // Build DNS blueprint
    const dnsRecords: IDomainDnsRecord[] = [
      // 1. Verification TXT record
      {
        id: `dns_${randomUUID()}`,
        domainId,
        recordType: DnsRecordType.TXT,
        hostName: `@`,
        expectedValue: verificationToken,
        status: DnsRecordStatus.UNVERIFIED,
      },
      // 2. Primary Inbound MX Record
      {
        id: `dns_${randomUUID()}`,
        domainId,
        recordType: DnsRecordType.MX,
        hostName: `@`,
        expectedValue: this.baseMailServer,
        priority: 10,
        status: DnsRecordStatus.UNVERIFIED,
      },
      // 3. Secondary Backup MX Record
      {
        id: `dns_${randomUUID()}`,
        domainId,
        recordType: DnsRecordType.MX,
        hostName: `@`,
        expectedValue: 'mx2.swordnex.com',
        priority: 20,
        status: DnsRecordStatus.UNVERIFIED,
      },
      // 4. SPF TXT Record
      {
        id: `dns_${randomUUID()}`,
        domainId,
        recordType: DnsRecordType.TXT,
        hostName: `@`,
        expectedValue: 'v=spf1 include:_spf.swordnex.com ~all',
        status: DnsRecordStatus.UNVERIFIED,
      },
      // 5. DKIM TXT Record
      {
        id: `dns_${randomUUID()}`,
        domainId,
        recordType: DnsRecordType.TXT,
        hostName: `swordnex._domainkey`,
        expectedValue: dkimKeys.dnsRecord.value,
        status: DnsRecordStatus.UNVERIFIED,
      },
      // 6. DMARC TXT Record
      {
        id: `dns_${randomUUID()}`,
        domainId,
        recordType: DnsRecordType.TXT,
        hostName: `_dmarc`,
        expectedValue: `v=DMARC1; p=quarantine; rua=mailto:dmarc@swordnex.com`,
        status: DnsRecordStatus.UNVERIFIED,
      },
      // 7. Webmail CNAME Shortcut
      {
        id: `dns_${randomUUID()}`,
        domainId,
        recordType: DnsRecordType.CNAME,
        hostName: `mail`,
        expectedValue: 'webmail.swordnex.com',
        status: DnsRecordStatus.UNVERIFIED,
      },
    ];

    const record: IDomainWithDnsRecords = {
      id: domainId,
      tenantId: params.tenantId,
      domainName: cleanDomain,
      status: DomainStatus.PENDING_VERIFICATION,
      dkimSelector: 'swordnex',
      dkimPublicKey: dkimKeys.publicKey,
      isPrimary: params.isPrimary || false,
      mxVerified: false,
      spfVerified: false,
      dkimVerified: false,
      dmarcVerified: false,
      verificationToken,
      dnsRecords,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.domains.set(domainId, record);
    return record;
  }

  /**
   * List domains scoped to a specific tenant
   */
  listDomains(tenantId: string): IDomainWithDnsRecords[] {
    return Array.from(this.domains.values()).filter((d) => d.tenantId === tenantId);
  }

  /**
   * Get domain by ID
   */
  getDomain(domainId: string, tenantId: string): IDomainWithDnsRecords {
    const domain = this.domains.get(domainId);
    if (!domain || domain.tenantId !== tenantId) {
      throw new Error(`Domain not found or unauthorized access`);
    }
    return domain;
  }

  /**
   * Perform live DNS verification check
   */
  async verifyDomainDns(
    domainId: string,
    tenantId: string
  ): Promise<{ domain: IDomainWithDnsRecords; report: IDnsVerificationReport }> {
    const domain = this.getDomain(domainId, tenantId);
    const report = await this.dnsVerifier.verifyDomain(domain.domainName);

    domain.mxVerified = report.mx.valid;
    domain.spfVerified = report.spf.valid;
    domain.dkimVerified = report.dkim.valid;
    domain.dmarcVerified = report.dmarc.valid;
    domain.lastDnsCheckAt = new Date();

    // If MX, SPF, DKIM are verified, activate domain
    if (report.mx.valid && report.spf.valid && report.dkim.valid) {
      domain.status = DomainStatus.ACTIVE;
      domain.verifiedAt = new Date();
    } else if (report.mx.valid || report.spf.valid) {
      domain.status = DomainStatus.VERIFIED;
    }

    domain.updatedAt = new Date();
    this.domains.set(domainId, domain);

    return { domain, report };
  }

  /**
   * Remove a domain
   */
  deleteDomain(domainId: string, tenantId: string): boolean {
    const domain = this.getDomain(domainId, tenantId);
    return this.domains.delete(domain.id);
  }
}
