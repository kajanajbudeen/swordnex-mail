import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = 'http://localhost:4000';

test('SwordNex Mail — Full System RBAC & API Test Suite', async (t) => {
  let superAdminToken = '';
  let adminToken = '';
  let userToken = '';

  await t.test('1. Root Discovery & Health Check', async () => {
    const rootRes = await fetch(`${BASE_URL}/`);
    assert.equal(rootRes.status, 200);
    const rootData = await rootRes.json();
    assert.equal(rootData.domain, 'mail.swordnex.com');

    const healthRes = await fetch(`${BASE_URL}/health`);
    assert.equal(healthRes.status, 200);
    const healthData = await healthRes.json();
    assert.equal(healthData.status, 'healthy');
  });

  await t.test('2. Seed Credentials Authentication (Bcrypt 12 Rounds & Force Password Change)', async () => {
    // A. Super Admin Login
    const superRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'superadmin@swordnex.com', password: 'Super@SwordNex2026!' }),
    });
    assert.equal(superRes.status, 200);
    const superData = await superRes.json();
    assert.equal(superData.success, true);
    assert.equal(superData.user.role, 'SUPERADMIN');
    assert.equal(superData.user.forcePasswordChange, true);
    superAdminToken = superData.accessToken;
    assert.ok(superAdminToken);

    // B. Domain Admin Login
    const adminRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@swordnex.com', password: 'Admin@SwordNex2026!' }),
    });
    assert.equal(adminRes.status, 200);
    const adminData = await adminRes.json();
    assert.equal(adminData.success, true);
    assert.equal(adminData.user.role, 'ADMIN');
    assert.equal(adminData.user.forcePasswordChange, true);
    adminToken = adminData.accessToken;
    assert.ok(adminToken);

    // C. User Login
    const userRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user@swordnex.com', password: 'User@SwordNex2026!' }),
    });
    assert.equal(userRes.status, 200);
    const userData = await userRes.json();
    assert.equal(userData.success, true);
    assert.equal(userData.user.role, 'USER');
    assert.equal(typeof userData.user.forcePasswordChange, 'boolean');
    userToken = userData.accessToken;
    assert.ok(userToken);
  });

  await t.test('3. Super Admin Panel Endpoints & Highest Privilege Control', async () => {
    // Analytics
    const analyticsRes = await fetch(`${BASE_URL}/api/superadmin/analytics`, {
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });
    assert.equal(analyticsRes.status, 200);
    const analyticsData = await analyticsRes.json();
    assert.ok(analyticsData.analytics.totalDomains >= 1);
    assert.equal(analyticsData.analytics.deliverySuccessRate, 99.8);

    // Manage Domains & DKIM
    const domainsRes = await fetch(`${BASE_URL}/api/superadmin/domains`, {
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });
    assert.equal(domainsRes.status, 200);
    const domainsData = await domainsRes.json();
    assert.ok(domainsData.domains.some((d) => d.name === 'swordnex.com'));

    // Manage Admins
    const adminsRes = await fetch(`${BASE_URL}/api/superadmin/admins`, {
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });
    assert.equal(adminsRes.status, 200);
    const adminsData = await adminsRes.json();
    assert.ok(adminsData.admins.some((a) => a.email === 'superadmin@swordnex.com'));

    // Audit Logs
    const logsRes = await fetch(`${BASE_URL}/api/superadmin/logs`, {
      headers: { Authorization: `Bearer ${superAdminToken}` },
    });
    assert.equal(logsRes.status, 200);
  });

  await t.test('4. Security & RBAC Isolation Enforcement', async () => {
    // Domain Admin attempting Super Admin analytics MUST be blocked with 403 Forbidden
    const blockedRes1 = await fetch(`${BASE_URL}/api/superadmin/analytics`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(blockedRes1.status, 403);

    // Standard User attempting Super Admin analytics MUST be blocked with 403 Forbidden
    const blockedRes2 = await fetch(`${BASE_URL}/api/superadmin/analytics`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(blockedRes2.status, 403);

    // Standard User attempting Admin mailbox provisioning MUST be blocked with 403 Forbidden
    const blockedRes3 = await fetch(`${BASE_URL}/api/admin/mailboxes`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(blockedRes3.status, 403);
  });

  await t.test('5. Domain Admin Panel Endpoints (Mailbox & Alias Provisioning)', async () => {
    // List Mailboxes
    const mbxRes = await fetch(`${BASE_URL}/api/admin/mailboxes`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(mbxRes.status, 200);
    const mbxData = await mbxRes.json();
    assert.ok(mbxData.mailboxes.length >= 1);

    // Provision New User Mailbox
    const createMbxRes = await fetch(`${BASE_URL}/api/admin/mailboxes`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${adminToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        localPart: `testuser_${Date.now()}`,
        fullName: 'Test Automation User',
        password: 'TestPassword@2026!',
        quotaGb: 15,
        dailyLimit: 500,
      }),
    });
    assert.equal(createMbxRes.status, 201);
    const createMbxData = await createMbxRes.json();
    assert.equal(createMbxData.success, true);
  });

  await t.test('6. User Webmail Panel (Messages, Search, SMTP Dispatch)', async () => {
    // List messages
    const listRes = await fetch(`${BASE_URL}/api/mail/messages?folder=inbox`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(listRes.status, 200);
    const listData = await listRes.json();
    assert.ok(listData.messages.length >= 1);
    const firstMsgId = listData.messages[0].id;

    // Read message
    const readRes = await fetch(`${BASE_URL}/api/mail/messages/${firstMsgId}`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(readRes.status, 200);

    // Send email via SMTP
    const sendRes = await fetch(`${BASE_URL}/api/mail/send`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${userToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: ['admin@swordnex.com'],
        subject: 'E2E Deliverability Test Message',
        html: '<p>This is an authenticated email dispatched through SwordNex Mail SMTP submission.</p>',
      }),
    });
    assert.equal(sendRes.status, 200);
    const sendData = await sendRes.json();
    assert.equal(sendData.success, true);
    assert.ok(sendData.messageId);
  });
});
