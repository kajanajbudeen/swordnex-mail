/**
 * SWORDNEX MAIL — DOMAIN DNS VERIFICATION ENGINE
 * SwordNex Technologies Private Limited
 * 
 * Verifies live MX, SPF, DKIM, and DMARC DNS records using Node.js DNS resolver.
 */

import { promises as dnsPromises } from 'node:dns';

export interface IDnsVerificationReport {
  domain: string;
  isFullyConfigured: boolean;
  mx: {
    valid: boolean;
    records: Array<{ exchange: string; priority: number }>;
    error?: string;
  };
  spf: {
    valid: boolean;
    rawRecord?: string;
    error?: string;
  };
  dkim: {
    valid: boolean;
    rawRecord?: string;
    error?: string;
  };
  dmarc: {
    valid: boolean;
    rawRecord?: string;
    error?: string;
  };
}

export class DnsVerifierService {
  private readonly resolver: dnsPromises.Resolver;
  private readonly expectedMxHost: string;
  private readonly dkimSelector: string;

  constructor(
    expectedMxHost = 'mx1.swordnex.com',
    dkimSelector = 'swordnex',
    customDnsServers = ['1.1.1.1', '8.8.8.8']
  ) {
    this.resolver = new dnsPromises.Resolver();
    this.resolver.setServers(customDnsServers);
    this.expectedMxHost = expectedMxHost.toLowerCase();
    this.dkimSelector = dkimSelector;
  }

  /**
   * Run full DNS inspection across MX, SPF, DKIM, and DMARC
   */
  async verifyDomain(domain: string): Promise<IDnsVerificationReport> {
    const cleanDomain = domain.trim().toLowerCase();

    const [mxResult, spfResult, dkimResult, dmarcResult] = await Promise.all([
      this.checkMx(cleanDomain),
      this.checkSpf(cleanDomain),
      this.checkDkim(cleanDomain),
      this.checkDmarc(cleanDomain),
    ]);

    const isFullyConfigured =
      mxResult.valid && spfResult.valid && dkimResult.valid && dmarcResult.valid;

    return {
      domain: cleanDomain,
      isFullyConfigured,
      mx: mxResult,
      spf: spfResult,
      dkim: dkimResult,
      dmarc: dmarcResult,
    };
  }

  async checkMx(domain: string) {
    try {
      const records = await this.resolver.resolveMx(domain);
      const hasSwordNex = records.some((r) =>
        r.exchange.toLowerCase().includes(this.expectedMxHost)
      );
      return {
        valid: hasSwordNex,
        records,
        error: hasSwordNex ? undefined : `Missing required MX record pointing to ${this.expectedMxHost}`,
      };
    } catch (err: any) {
      return {
        valid: false,
        records: [],
        error: `DNS MX lookup failed: ${err.message}`,
      };
    }
  }

  async checkSpf(domain: string) {
    try {
      const txtRecords = await this.resolver.resolveTxt(domain);
      const flatTxt = txtRecords.map((chunks) => chunks.join(''));
      const spfRecord = flatTxt.find((txt) => txt.toLowerCase().startsWith('v=spf1'));

      if (!spfRecord) {
        return { valid: false, error: 'No SPF record (v=spf1) found' };
      }

      const hasSwordNexInclude =
        spfRecord.includes('include:_spf.swordnex.com') || spfRecord.includes('include:swordnex.com');

      return {
        valid: hasSwordNexInclude,
        rawRecord: spfRecord,
        error: hasSwordNexInclude
          ? undefined
          : 'SPF record must include "_spf.swordnex.com"',
      };
    } catch (err: any) {
      return { valid: false, error: `DNS SPF lookup failed: ${err.message}` };
    }
  }

  async checkDkim(domain: string) {
    const dkimHost = `${this.dkimSelector}._domainkey.${domain}`;
    try {
      const txtRecords = await this.resolver.resolveTxt(dkimHost);
      const flatTxt = txtRecords.map((chunks) => chunks.join(''));
      const dkimRecord = flatTxt.find((txt) => txt.includes('v=DKIM1'));

      if (!dkimRecord) {
        return { valid: false, error: `No DKIM record found at ${dkimHost}` };
      }

      const hasPublicKey = dkimRecord.includes('p=') && !dkimRecord.includes('p=;');
      return {
        valid: hasPublicKey,
        rawRecord: dkimRecord,
        error: hasPublicKey ? undefined : 'DKIM record missing public key data',
      };
    } catch (err: any) {
      return { valid: false, error: `DNS DKIM lookup failed for ${dkimHost}: ${err.message}` };
    }
  }

  async checkDmarc(domain: string) {
    const dmarcHost = `_dmarc.${domain}`;
    try {
      const txtRecords = await this.resolver.resolveTxt(dmarcHost);
      const flatTxt = txtRecords.map((chunks) => chunks.join(''));
      const dmarcRecord = flatTxt.find((txt) => txt.toLowerCase().startsWith('v=dmarc1'));

      if (!dmarcRecord) {
        return { valid: false, error: `No DMARC record found at ${dmarcHost}` };
      }

      const hasPolicy = /p=(quarantine|reject|none)/i.test(dmarcRecord);
      return {
        valid: hasPolicy,
        rawRecord: dmarcRecord,
        error: hasPolicy ? undefined : 'DMARC record missing valid policy (p=none/quarantine/reject)',
      };
    } catch (err: any) {
      return { valid: false, error: `DNS DMARC lookup failed for ${dmarcHost}: ${err.message}` };
    }
  }
}
