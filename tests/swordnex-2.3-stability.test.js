/**
 * SWORDNEX MAIL 2.3 — ENTERPRISE STABILITY, SECURITY & COMMERCIAL LAUNCH SUITE
 * Test Coverage: 25 Detailed Verifications Across Phase 1 to Phase 15
 * Company: SwordNex Technologies Private Limited
 * Platform: mail.swordnex.com
 */

import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:4000';

let superAdminToken = '';
let domainAdminToken = '';
let userToken = '';
let createdRelayApiKey = '';
let createdRelayKeyId = '';

test('SwordNex Mail 2.3 — Enterprise Stability, Security & Commercial Release Suite', async (t) => {
  // =========================================================================
  // 1. SYSTEM DISCOVERY, VERSION 2.3.0 & HEALTH
  // =========================================================================

  await t.test('1.1 Health Check and v2.3.0 Gateway Status', async () => {
    const res = await fetch(`${BASE_URL}/health`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.status, 'healthy');
    assert.ok(data.version >= '2.3.0');
    assert.ok(data.services.transactionalRelay);
  });

  await t.test('1.2 Root Discovery and 2.3 Security Capabilities', async () => {
    const res = await fetch(`${BASE_URL}/`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.ok(data.version >= '2.3.0');
    assert.strictEqual(data.systemHierarchy.transactionalRelay, '/api/relay/*');
    assert.ok(data.security.relaySecurity);
    assert.ok(data.security.walArchive);
    assert.ok(data.security.carddav);
  });

  // =========================================================================
  // 2. AUTHENTICATION & TEST PERSONAS
  // =========================================================================

  await t.test('2.1 Authenticate Personas and Obtain Scoped Tokens', async () => {
    const superRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'superadmin@swordnex.com', password: 'Super@SwordNex2026!' }),
    });
    assert.strictEqual(superRes.status, 200);
    const superData = await superRes.json();
    superAdminToken = superData.accessToken;
    assert.ok(superAdminToken);

    const adminRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@swordnex.com', password: 'Admin@SwordNex2026!' }),
    });
    assert.strictEqual(adminRes.status, 200);
    const adminData = await adminRes.json();
    domainAdminToken = adminData.accessToken;
    assert.ok(domainAdminToken);

    const userRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user@swordnex.com', password: 'User@SwordNex2026!' }),
    });
    assert.strictEqual(userRes.status, 200);
    const userData = await userRes.json();
    userToken = userData.accessToken;
    assert.ok(userToken);
  });

  // =========================================================================
  // 3. GRANULAR RBAC & PERMISSION ENGINE (PHASE 3 & 4)
  // =========================================================================

  await t.test('3.1 System Roles Retrieval & Verification', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/roles`, {
      headers: { Authorization: `Bearer ${domainAdminToken}` },
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.count >= 5);
    const roleNames = data.roles.map((r) => r.name);
    assert.ok(roleNames.includes('SUPER_ADMIN'));
    assert.ok(roleNames.includes('DOMAIN_ADMIN'));
    assert.ok(roleNames.includes('USER'));
  });

  await t.test('3.2 Custom Organizational Role Creation', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/roles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${domainAdminToken}`,
      },
      body: JSON.stringify({
        name: `SECURITY_AUDITOR_${Date.now()}`,
        displayName: 'Security Compliance Auditor',
        description: 'Read-only access to audit logs and DLP quarantine',
        permissions: ['audit:read', 'mail:read'],
      }),
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.role.id);
  });

  await t.test('3.3 System Permissions Catalog Listing', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/permissions`, {
      headers: { Authorization: `Bearer ${domainAdminToken}` },
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.count >= 8);
  });

  // =========================================================================
  // 4. TRANSACTIONAL SMTP RELAY API & SUPPRESSION (PHASE 10)
  // =========================================================================

  await t.test('4.1 Generate Scoped Transactional Relay API Key', async () => {
    const res = await fetch(`${BASE_URL}/api/relay/api-keys`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${domainAdminToken}`,
      },
      body: JSON.stringify({
        name: 'Billing System Transactional Key',
        rateLimit: 5000,
        allowedIps: '192.168.1.0/24',
      }),
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.apiKey.key.startsWith('swk_live_'));
    createdRelayApiKey = data.apiKey.key;
    createdRelayKeyId = data.apiKey.id;
  });

  await t.test('4.2 List Organization Relay API Keys', async () => {
    const res = await fetch(`${BASE_URL}/api/relay/api-keys`, {
      headers: { Authorization: `Bearer ${domainAdminToken}` },
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.count >= 1);
  });

  await t.test('4.3 Dispatch Transactional Email via Scoped Bearer API Key', async () => {
    const res = await fetch(`${BASE_URL}/api/relay/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${createdRelayApiKey}`,
      },
      body: JSON.stringify({
        from: 'notifications@swordnex.com',
        to: 'customer.enterprise@company.com',
        subject: 'Your SwordNex Mail Tax Invoice INV-2026-9001',
        bodyHtml: '<p>Thank you for your business. Your receipt is confirmed.</p>',
      }),
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.delivery.status, 'DELIVERED');
    assert.ok(data.delivery.smtpMessageId);
  });

  await t.test('4.4 Suppression List Defense (Hard Bounce & Spam Complaint)', async () => {
    const badEmail = `bounced-${Date.now()}@spammer.org`;

    // 1. Add to suppression list
    const addRes = await fetch(`${BASE_URL}/api/relay/suppression`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${domainAdminToken}`,
      },
      body: JSON.stringify({
        email: badEmail,
        reason: 'HARD_BOUNCE',
      }),
    });
    assert.strictEqual(addRes.status, 201);

    // 2. Sending to suppressed email MUST be blocked with 400 RecipientSuppressed
    const sendRes = await fetch(`${BASE_URL}/api/relay/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${createdRelayApiKey}`,
      },
      body: JSON.stringify({
        from: 'notifications@swordnex.com',
        to: badEmail,
        subject: 'Test email to blocked recipient',
        bodyText: 'This should be blocked by suppression engine.',
      }),
    });
    assert.strictEqual(sendRes.status, 400);
    const sendData = await sendRes.json();
    assert.strictEqual(sendData.error, 'RecipientSuppressed');

    // 3. Remove from suppression
    const delRes = await fetch(`${BASE_URL}/api/relay/suppression/${badEmail}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${domainAdminToken}` },
    });
    assert.strictEqual(delRes.status, 200);
  });

  await t.test('4.5 Transactional Relay Delivery Analytics', async () => {
    const res = await fetch(`${BASE_URL}/api/relay/analytics`, {
      headers: { Authorization: `Bearer ${domainAdminToken}` },
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.analytics.totalDispatched >= 1);
    assert.strictEqual(data.analytics.deliverySuccessRatePercent, 100);
  });

  await t.test('4.6 Revoke Relay API Key', async () => {
    const res = await fetch(`${BASE_URL}/api/relay/api-keys/${createdRelayKeyId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${domainAdminToken}` },
    });
    assert.strictEqual(res.status, 200);
  });

  // =========================================================================
  // 5. ENTERPRISE PRODUCTIVITY & CARDDAV (PHASE 9)
  // =========================================================================

  await t.test('5.1 CardDAV Address Book Synchronization (RFC 6352)', async () => {
    const res = await fetch(`${BASE_URL}/api/mail/carddav`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.strictEqual(res.status, 200);
    const text = await res.text();
    assert.ok(text.includes('BEGIN:VCARD'));
    assert.ok(text.includes('VERSION:4.0'));
  });

  await t.test('5.2 Contact Deduplication Engine', async () => {
    // 1. Create duplicate contact
    await fetch(`${BASE_URL}/api/mail/contacts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        fullName: 'Duplicate User',
        email: 'duplicate.user@example.com',
        phoneNumber: '+91 99999 11111',
      }),
    });
    await fetch(`${BASE_URL}/api/mail/contacts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        fullName: 'Duplicate User Copy',
        email: 'duplicate.user@example.com',
        phoneNumber: '+91 99999 11111',
      }),
    });

    // 2. Run deduplication
    const dedupRes = await fetch(`${BASE_URL}/api/mail/contacts/deduplicate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.strictEqual(dedupRes.status, 200);
    const dedupData = await dedupRes.json();
    assert.strictEqual(dedupData.success, true);
    assert.ok(dedupData.mergedCount >= 1);
  });

  await t.test('5.3 Advanced Attachment Search', async () => {
    const res = await fetch(`${BASE_URL}/api/mail/attachments/search?query=Deliverability`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.count >= 1);
    assert.ok(data.attachments[0].filename.includes('Deliverability'));
  });

  await t.test('5.4 Email Dual-Control Approval Workflow', async () => {
    // 1. Request approval
    const reqRes = await fetch(`${BASE_URL}/api/mail/approvals/request`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        actionType: 'BULK_COMMUNICATION',
        recipientCount: 5000,
        subject: 'Enterprise SLA Renewal Notice',
        reason: 'Requires dual admin approval for bulk dispatch over 1,000 recipients',
      }),
    });
    assert.strictEqual(reqRes.status, 201);
    const reqData = await reqRes.json();
    const approvalId = reqData.approval.id;
    assert.ok(approvalId);

    // 2. Admin approves request
    const approveRes = await fetch(`${BASE_URL}/api/mail/approvals/${approvalId}/respond`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${domainAdminToken}`,
      },
      body: JSON.stringify({ decision: 'APPROVE' }),
    });
    assert.strictEqual(approveRes.status, 200);
    const approveData = await approveRes.json();
    assert.strictEqual(approveData.approval.status, 'APPROVED');
  });

  await t.test('5.5 Multilingual Webmail Interface (i18n Support)', async () => {
    const resHindi = await fetch(`${BASE_URL}/api/mail/i18n/hi`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.strictEqual(resHindi.status, 200);
    const dataHindi = await resHindi.json();
    assert.strictEqual(dataHindi.locale, 'hi');
    assert.strictEqual(dataHindi.dictionary.inbox, 'इनबॉक्स');

    const resSpanish = await fetch(`${BASE_URL}/api/mail/i18n/es`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.strictEqual(resSpanish.status, 200);
    const dataSpanish = await resSpanish.json();
    assert.strictEqual(dataSpanish.locale, 'es');
    assert.strictEqual(dataSpanish.dictionary.compose, 'Redactar');
  });

  await t.test('5.6 Organization Custom Branding Retrieval', async () => {
    const res = await fetch(`${BASE_URL}/api/mail/branding`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.branding.brandName, 'SwordNex Technologies Private Limited');
  });

  await t.test('5.7 Customer Mailbox Migration Assistant', async () => {
    const res = await fetch(`${BASE_URL}/api/mail/migration/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        sourceProvider: 'GOOGLE_WORKSPACE',
        sourceEmail: 'migrating.user@old-platform.com',
      }),
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.job.id);
  });

  // =========================================================================
  // 6. SWORDNEX MAIL AI SUITE EXPANSION (PHASE 8)
  // =========================================================================

  await t.test('6.1 AI Natural-Language Email Search', async () => {
    const res = await fetch(`${BASE_URL}/api/mail/ai/nl-search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({ query: 'find emails with attachments about deliverability' }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.parsedFilters.hasAttachment, true);
    assert.ok(data.count >= 1);
  });

  await t.test('6.2 AI Automatic Email Categorization', async () => {
    const res = await fetch(`${BASE_URL}/api/mail/ai/categorize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        subject: 'Tax Invoice and IGST 18% Payment Confirmation',
        body: 'Please find attached invoice for INR 2,938.',
      }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.category, 'Finance');
  });

  await t.test('6.3 AI Task Extraction', async () => {
    const res = await fetch(`${BASE_URL}/api/mail/ai/extract-tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({ text: 'Please review the DMARC policy by Friday.' }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.tasks.length > 0);
  });

  await t.test('6.4 AI Writing Tone Adjustment with PII Redaction', async () => {
    const res = await fetch(`${BASE_URL}/api/mail/ai/tone-adjust`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        text: 'Please send payment to card 4111 2222 3333 4444 ASAP!',
        tone: 'Formal',
      }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.piiRedacted, true);
    assert.ok(data.adjustedText.includes('[REDACTED_CARD]'));
  });

  // =========================================================================
  // 7. COMMERCIAL SAAS BILLING & RESELLER COMMISSIONS (PHASE 11)
  // =========================================================================

  await t.test('7.1 Commercial Subscription Plans Catalog', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/billing/plans`, {
      headers: { Authorization: `Bearer ${domainAdminToken}` },
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.plans.length >= 3);
    const litePlan = data.plans.find((p) => p.id === 'LITE_49');
    assert.strictEqual(litePlan.priceMonthlyInr, 49);
  });

  await t.test('7.2 Reseller Commissions & Auditable Payout', async () => {
    // 1. Commissions list
    const commRes = await fetch(`${BASE_URL}/api/admin/billing/resellers/commissions`, {
      headers: { Authorization: `Bearer ${domainAdminToken}` },
    });
    assert.strictEqual(commRes.status, 200);
    const commData = await commRes.json();
    assert.strictEqual(commData.success, true);
    assert.ok(commData.count >= 1);

    // 2. Issue payout
    const uniqueAmount = Math.floor(9000 + Math.random() * 50000);
    const payRes = await fetch(`${BASE_URL}/api/admin/billing/resellers/payouts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${domainAdminToken}`,
      },
      body: JSON.stringify({
        resellerId: 'reseller_001',
        amountInr: uniqueAmount,
        paymentMethod: 'NEFT_IMPS',
      }),
    });
    assert.strictEqual(payRes.status, 201);
    const payData = await payRes.json();
    assert.strictEqual(payData.success, true);
    assert.ok(payData.payout.referenceNumber);
  });
});
