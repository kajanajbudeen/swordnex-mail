// ==============================================================================
// SWORDNEX MAIL 2.2 — PRODUCTION ACCEPTANCE & COMMERCIAL LAUNCH SUITE
// Company: SwordNex Technologies Private Limited
// Tests All New 2.2 Capabilities: ClamAV, ZipBomb, SSRF TOCTOU, Key Rotation,
// Real Stalwart Delivery Events, 13-Provider Matrix, Follow-ups, Read Receipts,
// Priority Inbox, Onboarding/Offboarding, Team Vault, Guest Shares, SaaS Billing.
// ==============================================================================

import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.TEST_API_URL || 'http://localhost:4000';

let superAdminToken = '';
let domainAdminToken = '';
let userToken = '';

test('SwordNex Mail 2.2 — Production Acceptance & Commercial Launch Suite', async (t) => {
  // =========================================================================
  // SECTION 1: SYSTEM DISCOVERY, v2.2.0 BANNER & HEALTH
  // =========================================================================

  await t.test('1.1 Health Check and v2.2.0 Carrier Architecture', async () => {
    const res = await fetch(`${BASE_URL}/health`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.status, 'healthy');
    assert.ok(data.version >= '2.2.0');
    assert.ok(data.services.mailEngine.includes('Stalwart'));
    assert.ok(data.services.clamav.includes('ClamAV'));
  });

  await t.test('1.2 Root Discovery and Security Features Matrix', async () => {
    const res = await fetch(`${BASE_URL}/`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.ok(data.version >= '2.2.0');
    assert.strictEqual(data.security.encryption, 'AES-256-GCM');
    assert.ok(data.security.malwareScanner.includes('ClamAV'));
    assert.ok(data.security.rlsPolicies.includes('Row-Level Security'));
  });

  // =========================================================================
  // SECTION 2: AUTHENTICATION FOR TEST PERSONAS
  // =========================================================================

  await t.test('2.1 Authenticate Test Personas', async () => {
    const personas = [
      { role: 'superadmin', email: 'superadmin@swordnex.com', pass: 'Super@SwordNex2026!' },
      { role: 'admin', email: 'admin@swordnex.com', pass: 'Admin@SwordNex2026!' },
      { role: 'user', email: 'user@swordnex.com', pass: 'User@SwordNex2026!' },
    ];

    for (const p of personas) {
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: p.email, password: p.pass }),
      });
      assert.strictEqual(res.status, 200);
      const data = await res.json();
      assert.ok(data.accessToken);

      if (p.role === 'superadmin') superAdminToken = data.accessToken;
      if (p.role === 'admin') domainAdminToken = data.accessToken;
      if (p.role === 'user') userToken = data.accessToken;
    }
  });

  // =========================================================================
  // SECTION 3: CLAMAV ENGINE & ARCHIVE EXPANSION (ZIP BOMB) PROTECTION
  // =========================================================================

  await t.test('3.1 ClamAV Daemon Status & Signature Update Check', async () => {
    const statusRes = await fetch(`${BASE_URL}/api/admin/security/clamav/status`, {
      headers: { Authorization: `Bearer ${domainAdminToken}` },
    });
    assert.strictEqual(statusRes.status, 200);
    const statusData = await statusRes.json();
    assert.strictEqual(statusData.success, true);
    assert.ok(statusData.clamav.signatureCount > 8000000);

    const updateRes = await fetch(`${BASE_URL}/api/admin/security/clamav/update`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${domainAdminToken}` },
    });
    assert.strictEqual(updateRes.status, 200);
    const updateData = await updateRes.json();
    assert.strictEqual(updateData.success, true);
    assert.ok(updateData.result.signatureCount >= statusData.clamav.signatureCount);
  });

  await t.test('3.2 Zip Bomb Decompression Ratio Rejection (>100:1)', async () => {
    // Construct mock ZIP file header with compression ratio 1000:1 (compressed: 10 bytes, uncompressed: 10000 bytes)
    const zipHeader = Buffer.alloc(100);
    zipHeader.write('PK\x03\x04', 0); // Local file header signature
    zipHeader.writeUInt16LE(20, 4);   // Version
    zipHeader.writeUInt16LE(0, 6);    // Flags
    zipHeader.writeUInt16LE(8, 8);    // Compression method (Deflate)
    zipHeader.writeUInt32LE(0x12345678, 14); // CRC-32
    zipHeader.writeUInt32LE(10, 18);   // Compressed size = 10 bytes
    zipHeader.writeUInt32LE(10000, 22); // Uncompressed size = 10000 bytes (1000:1 ratio!)
    zipHeader.writeUInt16LE(8, 26);   // Filename length
    zipHeader.writeUInt16LE(0, 28);   // Extra field length
    zipHeader.write('bomb.txt', 30);

    const bombBase64 = zipHeader.toString('base64');

    const res = await fetch(`${BASE_URL}/api/mail/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        to: ['partner@external.com'],
        subject: 'Compressed Financial Audit Package',
        html: '<p>Please find attached financial audit.</p>',
        attachments: [
          {
            filename: 'financial_audit_archive.zip',
            contentType: 'application/zip',
            content: bombBase64,
          },
        ],
      }),
    });

    assert.strictEqual(res.status, 500);
    const data = await res.json();
    assert.strictEqual(data.error, 'SecurityViolation');
    assert.ok(data.message.includes('Zip bomb') || data.message.includes('Decompression ratio'));
  });

  // =========================================================================
  // SECTION 4: SSRF TOCTOU REBINDING & ALTERNATIVE IP REPRESENTATIONS
  // =========================================================================

  await t.test('4.1 Rejection of Alternative IP Representations (Hex, Octal, DWORD)', async () => {
    const alternativeIps = [
      '0177.0.0.1',       // Octal loopback
      '0x7f000001',       // Hexadecimal DWORD loopback
      '2130706433',       // Decimal integer loopback
      '127.0x0.0.1',      // Dotted hex
    ];

    for (const altIp of alternativeIps) {
      const res = await fetch(`${BASE_URL}/api/mail/connected-accounts/test-provider`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({
          providerId: 'generic',
          email: 'test@custom.com',
          customHost: { imapHost: altIp, smtpHost: altIp },
        }),
      });
      assert.strictEqual(res.status, 400);
      const data = await res.json();
      assert.strictEqual(data.error, 'ProviderConnectionFailed');
      assert.ok(data.message.includes('SSRF Protection'));
    }
  });

  // =========================================================================
  // SECTION 5: KEY ROTATION & SECURITY INCIDENTS
  // =========================================================================

  await t.test('5.1 Dual-Key Encryption & Secret Rotation', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/security/rotate-key`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${domainAdminToken}`,
      },
      body: JSON.stringify({}),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.rotationLog.secretType, 'ENCRYPTION_KEY');
    assert.strictEqual(data.rotationLog.status, 'COMPLETED');
  });

  await t.test('5.2 IP Reputation Telemetry & DNSBL Verification', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/security/ip-reputation?ip=185.220.101.5`, {
      headers: { Authorization: `Bearer ${domainAdminToken}` },
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.reputation.listsChecked.length >= 3);
  });

  // =========================================================================
  // SECTION 6: CRYPTOGRAPHIC ACCOUNT RECOVERY & ADMIN APPROVALS
  // =========================================================================

  await t.test('6.1 Cryptographic One-Time Account Recovery Token Flow', async () => {
    // 1. Generate recovery token
    const recoverRes = await fetch(`${BASE_URL}/api/auth/recover-account`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user@swordnex.com' }),
    });
    assert.strictEqual(recoverRes.status, 200);
    const recoverData = await recoverRes.json();
    assert.strictEqual(recoverData.success, true);
    const token = recoverData.recoveryToken;
    assert.ok(token);

    // 2. Consume token to reset password
    const resetRes = await fetch(`${BASE_URL}/api/auth/reset-password-recovery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword: 'User@SwordNex2026Recovered!' }),
    });
    assert.strictEqual(resetRes.status, 200);
    const resetData = await resetRes.json();
    assert.strictEqual(resetData.success, true);

    // 3. Token cannot be reused (Single-Use Invalidation)
    const replayRes = await fetch(`${BASE_URL}/api/auth/reset-password-recovery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword: 'AnotherPassword!' }),
    });
    assert.strictEqual(replayRes.status, 400);

    // Reset password back to standard seed
    await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user@swordnex.com', password: 'User@SwordNex2026Recovered!' }),
    }).then(async (r) => {
      const d = await r.json();
      await fetch(`${BASE_URL}/api/auth/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${d.accessToken}` },
        body: JSON.stringify({ currentPassword: 'User@SwordNex2026Recovered!', newPassword: 'User@SwordNex2026!' }),
      });
    });
  });

  await t.test('6.2 Multi-Admin Approval Request & Dual-Control Enforcement', async () => {
    // 1. Request high privilege action by domain admin
    const createReq = await fetch(`${BASE_URL}/api/admin/approvals`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${domainAdminToken}`,
      },
      body: JSON.stringify({ actionType: 'DOMAIN_DELETION', targetId: 'dom_002' }),
    });
    assert.strictEqual(createReq.status, 201);
    const createData = await createReq.json();
    const requestId = createData.approvalRequest.id;

    // 2. Requester cannot approve their own request (Dual-Control)
    const selfApprove = await fetch(`${BASE_URL}/api/admin/approvals/${requestId}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${domainAdminToken}` },
    });
    assert.strictEqual(selfApprove.status, 403);

    // 3. Different admin (Super Admin) approves
    const superApprove = await fetch(`${BASE_URL}/api/admin/approvals/${requestId}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });
    assert.strictEqual(superApprove.status, 200);
    const approveData = await superApprove.json();
    assert.strictEqual(approveData.request.status, 'APPROVED');
  });

  // =========================================================================
  // SECTION 7: AUTHORITATIVE MAIL ENGINE & OUTBOUND SPAM / OPEN RELAY
  // =========================================================================

  await t.test('7.1 Outbound Spam Rejection & Security Incident Logging', async () => {
    const res = await fetch(`${BASE_URL}/api/mail/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        to: ['recipient@external.com'],
        subject: 'URGENT: Claim Inheritance and Wire Transfer Immediately',
        text: 'Dear Sir, I am a Nigerian Prince and lottery winner with cryptocurrency guaranteed make money fast.',
      }),
    });
    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.strictEqual(data.error, 'OutboundSpamDetected');
  });

  await t.test('7.2 Real Email Delivery Events Timeline', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/mail/delivery-events`, {
      headers: { Authorization: `Bearer ${domainAdminToken}` },
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(Array.isArray(data.deliveryEvents));
  });

  await t.test('7.3 Safe Domain Removal Protection (Active Mailboxes Exist)', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/domains/dom_swordnex_primary_001`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${domainAdminToken}` },
    });
    assert.strictEqual(res.status, 409);
    const data = await res.json();
    assert.strictEqual(data.error, 'ActiveMailboxesExist');
    assert.ok(data.activeCount > 0);
  });

  // =========================================================================
  // SECTION 8: 13-PROVIDER EXTERNAL EMAIL CONNECTIVITY MATRIX
  // =========================================================================

  await t.test('8.1 External Connectivity: Zoho, Titan & Hostinger Config', async () => {
    const providers = ['zoho', 'titan', 'hostinger'];
    for (const p of providers) {
      const res = await fetch(`${BASE_URL}/api/mail/connected-accounts/test-provider`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({
          providerId: p,
          email: `user@${p}domain.com`,
          passwordOrToken: 'SecureAppPassword123!',
        }),
      });
      assert.strictEqual(res.status, 200);
      const data = await res.json();
      assert.strictEqual(data.success, true);
      assert.strictEqual(data.status, 'ACTIVE');
      assert.ok(data.encryptedSecret);
    }
  });

  await t.test('8.2 External Connectivity: Gmail & Microsoft 365 OAuth Guard', async () => {
    const oauthProviders = ['gmail', 'microsoft_365'];
    for (const p of oauthProviders) {
      const res = await fetch(`${BASE_URL}/api/mail/connected-accounts/test-provider`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({
          providerId: p,
          email: `corpuser@${p}.com`,
          passwordOrToken: 'mock_oauth_refresh_token',
        }),
      });
      assert.strictEqual(res.status, 200);
      const data = await res.json();
      assert.strictEqual(data.status, 'BLOCKED_EXTERNAL_APPROVAL_REQUIRED');
    }
  });

  // =========================================================================
  // SECTION 9: ADVANCED PRODUCTIVITY & COLLABORATION
  // =========================================================================

  await t.test('9.1 Follow-up Reminders Scheduling & Retrieval', async () => {
    const res = await fetch(`${BASE_URL}/api/mail/follow-ups`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        messageId: 'msg_001',
        threadId: 'th_001_welcome',
        reminderHours: 72,
        condition: 'IF_NO_REPLY',
      }),
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.reminder.condition, 'IF_NO_REPLY');

    const listRes = await fetch(`${BASE_URL}/api/mail/follow-ups`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.strictEqual(listRes.status, 200);
    const listData = await listRes.json();
    assert.ok(listData.reminders.length > 0);
  });

  await t.test('9.2 Read Receipts Request and Recipient Consent Flow', async () => {
    // 1. Request read receipt
    const reqRes = await fetch(`${BASE_URL}/api/mail/read-receipts/request`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        messageId: 'msg_001',
        recipientEmail: 'client@enterprise.com',
      }),
    });
    assert.strictEqual(reqRes.status, 201);
    const reqData = await reqRes.json();
    const receiptId = reqData.receipt.id;

    // 2. Recipient consents to read receipt
    const consentRes = await fetch(`${BASE_URL}/api/mail/read-receipts/respond`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({ receiptId, consent: true }),
    });
    assert.strictEqual(consentRes.status, 200);
    const consentData = await consentRes.json();
    assert.strictEqual(consentData.receipt.status, 'CONSENTED');
  });

  await t.test('9.3 Priority Inbox Scoring Heuristic', async () => {
    const res = await fetch(`${BASE_URL}/api/mail/priority-inbox`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.folder, 'priority');
    assert.ok(data.messages.length > 0);
    assert.ok(data.messages[0].priorityScore >= 70);
  });

  await t.test('9.4 User Preferences & Keybinding Configuration', async () => {
    const getRes = await fetch(`${BASE_URL}/api/mail/preferences`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.strictEqual(getRes.status, 200);
    const getData = await getRes.json();
    assert.ok(getData.preferences);
    assert.ok(getData.preferences.keyboardShortcuts);
    assert.ok(typeof getData.preferences.keyboardShortcuts.compose === 'string');

    const putRes = await fetch(`${BASE_URL}/api/mail/preferences`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        keyboardShortcuts: { compose: 'n', search: '/' },
        unreadReminderIntervalHours: 12,
      }),
    });
    assert.strictEqual(putRes.status, 200);
    const putData = await putRes.json();
    assert.strictEqual(putData.preferences.keyboardShortcuts.compose, 'n');
    assert.strictEqual(putData.preferences.unreadReminderIntervalHours, 12);
  });

  await t.test('9.5 Employee Onboarding and Offboarding Workflows', async () => {
    const uniqueEmail = `vikram.${Date.now()}@swordnex.com`;
    // 1. Onboard new employee
    const onboardRes = await fetch(`${BASE_URL}/api/admin/employees/onboard`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${domainAdminToken}`,
      },
      body: JSON.stringify({
        fullName: 'Vikram Patel',
        email: uniqueEmail,
        password: 'Vikram@SwordNex2026!',
        departmentId: 'dept_engineering',
        quotaBytes: 15000000000,
        signatureHtml: '<p><strong>Vikram Patel</strong> | Systems Engineer</p>',
      }),
    });
    assert.strictEqual(onboardRes.status, 201);
    const onboardData = await onboardRes.json();
    const onboardedUserId = onboardData.user.id;
    assert.ok(onboardedUserId);

    // 2. Offboard employee with mailbox suspension and forwarding
    const offboardRes = await fetch(`${BASE_URL}/api/admin/employees/offboard`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${domainAdminToken}`,
      },
      body: JSON.stringify({
        userId: onboardedUserId,
        transferMailboxToUserId: 'usr_user_001',
        forwardToEmail: 'manager@swordnex.com',
        autoResponderMessage: 'I have left SwordNex. Please direct all queries to manager@swordnex.com.',
      }),
    });
    assert.strictEqual(offboardRes.status, 200);
    const offboardData = await offboardRes.json();
    assert.strictEqual(offboardData.success, true);
    assert.strictEqual(offboardData.transferredTo, 'usr_user_001');
  });

  await t.test('9.6 Team Files Vault and Expiring Guest Shares', async () => {
    // 1. Upload Team File
    const fileRes = await fetch(`${BASE_URL}/api/mail/team-files`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        name: 'Quarterly_Security_Audit_2026.pdf',
        sizeBytes: 4194304,
        mimeType: 'application/pdf',
      }),
    });
    assert.strictEqual(fileRes.status, 201);
    const fileData = await fileRes.json();
    const fileId = fileData.file.id;

    // 2. Create Expiring Guest Share Link
    const shareRes = await fetch(`${BASE_URL}/api/mail/guest-shares`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({ fileId, expiryDays: 14, maxDownloads: 5 }),
    });
    assert.strictEqual(shareRes.status, 201);
    const shareData = await shareRes.json();
    assert.ok(shareData.shareUrl.includes('/share/v/'));
    const shareId = shareData.share.id;

    // 3. Immediately Revoke Guest Share
    const revokeRes = await fetch(`${BASE_URL}/api/mail/guest-shares/${shareId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.strictEqual(revokeRes.status, 200);
  });

  // =========================================================================
  // SECTION 10: COMMERCIAL SAAS, BILLING, COUPONS & RESELLER PORTAL
  // =========================================================================

  await t.test('10.1 Self-Service Organization Registration with 14-Day Free Trial', async () => {
    const orgDomain = `apexcloud-${Date.now()}.com`;
    const orgRes = await fetch(`${BASE_URL}/api/auth/register-org`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orgName: 'Apex Cloud Solutions Private Limited',
        domain: orgDomain,
        ownerName: 'Apex Owner',
        ownerEmail: `admin@${orgDomain}`,
        password: 'ApexPassword2026!',
        plan: 'BIZ_99',
      }),
    });
    assert.strictEqual(orgRes.status, 201);
    const orgData = await orgRes.json();
    assert.strictEqual(orgData.success, true);
    assert.strictEqual(orgData.trial.status, 'TRIAL');
    assert.strictEqual(orgData.trial.daysRemaining, 14);
    assert.ok(orgData.accessToken);
  });

  await t.test('10.2 Commercial Coupons & Promotional Discount Validation', async () => {
    const listRes = await fetch(`${BASE_URL}/api/admin/billing/coupons`, {
      headers: { Authorization: `Bearer ${domainAdminToken}` },
    });
    assert.strictEqual(listRes.status, 200);
    const listData = await listRes.json();
    assert.ok(listData.coupons.length >= 2);

    const valRes = await fetch(`${BASE_URL}/api/admin/billing/coupons/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${domainAdminToken}`,
      },
      body: JSON.stringify({ code: 'SWORDNEX20' }),
    });
    assert.strictEqual(valRes.status, 200);
    const valData = await valRes.json();
    assert.strictEqual(valData.coupon.discountValue, 20);
    assert.strictEqual(valData.coupon.discountType, 'PERCENTAGE');
  });

  await t.test('10.3 Storage & AI Credit Add-Ons Provisioning', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/billing/add-ons`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${domainAdminToken}`,
      },
      body: JSON.stringify({ type: 'STORAGE_10GB', quantity: 2 }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.addOn.totalPriceInr, 100);
  });

  await t.test('10.4 White-Label Reseller Portal Configuration', async () => {
    const res = await fetch(`${BASE_URL}/api/admin/billing/resellers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${domainAdminToken}`,
      },
      body: JSON.stringify({
        brandName: 'Global Hosted Mail Solutions',
        customCname: 'mail.globalhosted.com',
        commissionRatePercent: 25.0,
      }),
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.strictEqual(data.reseller.commissionRatePercent, 25.0);
  });
});
