/**
 * SWORDNEX MAIL — PHASE 2 EMAIL INFRASTRUCTURE TEST SUITE
 * SwordNex Technologies Private Limited
 */

import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  DomainProvisioningService,
  MailboxProvisioningService,
  MailDeliveryEngine,
  createSwordNexApiServer,
  SecurityAuthService,
} from '../services/api/dist/index.js';
import { DomainStatus, MailboxStatus, DeliveryStatus, DnsRecordType } from '../packages/shared-types/dist/index.js';

describe('Phase 2: Domain Provisioning Engine', () => {
  const domainService = new DomainProvisioningService();
  const testTenantId = 'ten_phase2_test_001';

  test('Adds custom domain and auto-generates 7 required DNS records', async () => {
    const domain = await domainService.addDomain({
      tenantId: testTenantId,
      domainName: 'enterprise-client.in',
      isPrimary: true,
    });

    assert.equal(domain.domainName, 'enterprise-client.in');
    assert.equal(domain.status, DomainStatus.PENDING_VERIFICATION);
    assert.ok(domain.verificationToken.startsWith('swordnex-verify='));
    assert.ok(domain.dkimPublicKey?.includes('BEGIN PUBLIC KEY'));

    // Check generated DNS records
    assert.equal(domain.dnsRecords.length, 7);

    const mxRecord = domain.dnsRecords.find((r) => r.recordType === DnsRecordType.MX && r.priority === 10);
    assert.ok(mxRecord);
    assert.equal(mxRecord.expectedValue, 'mx1.swordnex.com');

    const spfRecord = domain.dnsRecords.find((r) => r.recordType === DnsRecordType.TXT && r.expectedValue.includes('v=spf1'));
    assert.ok(spfRecord);
    assert.ok(spfRecord.expectedValue.includes('include:_spf.swordnex.com'));

    const dkimRecord = domain.dnsRecords.find((r) => r.hostName.startsWith('swordnex._domainkey'));
    assert.ok(dkimRecord);
    assert.ok(dkimRecord.expectedValue.includes('v=DKIM1; k=rsa; p='));
  });

  test('Rejects duplicate domain registrations', async () => {
    await assert.rejects(
      async () => {
        await domainService.addDomain({
          tenantId: 'different_tenant',
          domainName: 'enterprise-client.in',
        });
      },
      /already registered/
    );
  });
});

describe('Phase 2: Mailbox Provisioning & Aliasing Engine', () => {
  const mailboxService = new MailboxProvisioningService();
  const testTenantId = 'ten_phase2_test_001';

  let createdMailboxId = '';

  test('Provisions active mailbox with storage quota and sending limit', async () => {
    const mailbox = await mailboxService.provisionMailbox({
      tenantId: testTenantId,
      domainId: 'dom_123',
      domainName: 'enterprise-client.in',
      localPart: 'finance',
      displayName: 'Finance Department',
      password: 'Finance@Secure2026!',
      storageQuotaBytes: 53687091200, // 50GB
      dailySendingQuota: 2500,
    });

    createdMailboxId = mailbox.id;
    assert.equal(mailbox.emailAddress, 'finance@enterprise-client.in');
    assert.equal(mailbox.status, MailboxStatus.ACTIVE);
    assert.equal(mailbox.storageQuotaBytes, 53687091200);
    assert.equal(mailbox.dailySendingQuota, 2500);
  });

  test('Creates and maps alias to the parent mailbox', async () => {
    const alias = await mailboxService.addAlias(
      createdMailboxId,
      testTenantId,
      'billing@enterprise-client.in'
    );

    assert.equal(alias.aliasEmail, 'billing@enterprise-client.in');
    assert.equal(alias.mailboxId, createdMailboxId);

    const aliases = mailboxService.listAliases(createdMailboxId, testTenantId);
    assert.equal(aliases.length, 1);
    assert.equal(aliases[0].aliasEmail, 'billing@enterprise-client.in');
  });

  test('Suspends and updates mailbox quota', async () => {
    const updated = await mailboxService.updateMailbox(createdMailboxId, testTenantId, {
      status: MailboxStatus.SUSPENDED,
      storageQuotaBytes: 107374182400, // 100GB
    });

    assert.equal(updated.status, MailboxStatus.SUSPENDED);
    assert.equal(updated.storageQuotaBytes, 107374182400);
  });
});

describe('Phase 2: Mail Transmission & Delivery Event Engine', () => {
  const deliveryEngine = new MailDeliveryEngine();
  const testTenantId = 'ten_phase2_test_001';

  let lastMessageId = '';

  test('Dispatches outgoing email and creates delivery events', async () => {
    const result = await deliveryEngine.sendEmail({
      tenantId: testTenantId,
      from: 'finance@enterprise-client.in',
      to: ['external.client@somewhere.com'],
      subject: 'Quarterly Invoice #2026-Q4',
      text: 'Please find attached your invoice.',
    });

    assert.equal(result.success, true);
    assert.ok(result.messageId.startsWith('<'));
    assert.equal(result.status, DeliveryStatus.QUEUED);
    assert.equal(result.events.length, 1);
    assert.equal(result.events[0].recipientAddress, 'external.client@somewhere.com');

    lastMessageId = result.messageId;
  });

  test('Updates delivery status and computes metrics', () => {
    const updated = deliveryEngine.updateEventStatus(
      lastMessageId,
      'external.client@somewhere.com',
      DeliveryStatus.DELIVERED
    );
    assert.equal(updated, true);

    const metrics = deliveryEngine.getTenantMetrics(testTenantId);
    assert.equal(metrics.total, 1);
    assert.equal(metrics.delivered, 1);
    assert.equal(metrics.bounced, 0);
    assert.equal(metrics.bounceRatePercent, 0.0);
  });
});

describe('Phase 2: HTTP API Endpoints for Email Infrastructure', () => {
  let serverInstance;
  let baseUrl;
  let authToken;
  const tenantId = 'ten_swordnex_demo_001';

  before(async () => {
    const { server } = await createSwordNexApiServer();
    serverInstance = server;
    await new Promise((resolve) => {
      serverInstance.listen(0, () => {
        const port = serverInstance.address().port;
        baseUrl = `http://localhost:${port}`;
        resolve();
      });
    });

    // Login as admin to get token
    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@swordnex.com', password: 'Admin@SwordNex2026!' }),
    });
    const loginData = await loginRes.json();
    authToken = loginData.accessToken;
  });

  after(async () => {
    if (serverInstance) {
      await new Promise((resolve) => serverInstance.close(resolve));
    }
  });

  test('POST /api/v1/domains adds new domain via API', async () => {
    const res = await fetch(`${baseUrl}/api/v1/domains`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ domainName: 'cloud-partner.com', isPrimary: false }),
    });

    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.domain.domainName, 'cloud-partner.com');
    assert.equal(data.domain.dnsRecords.length, 7);
  });

  test('POST /api/v1/mail/send queues outgoing email and returns message ID', async () => {
    const res = await fetch(`${baseUrl}/api/v1/mail/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        from: 'admin@swordnex.com',
        to: ['partner@somedomain.org'],
        subject: 'Welcome to SwordNex Cloud',
        text: 'Your email infrastructure is ready.',
      }),
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.messageId);
    assert.equal(data.status, DeliveryStatus.QUEUED);
  });

  test('GET /api/v1/mail/events retrieves real delivery logs and bounce rate', async () => {
    const res = await fetch(`${baseUrl}/api/v1/mail/events`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.count >= 1);
    assert.ok(data.metrics !== undefined);
  });
});
