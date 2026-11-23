/**
 * SWORDNEX MAIL — TEST ACCOUNTS & PORTALS VERIFICATION TEST SUITE
 * SwordNex Technologies Private Limited
 */

import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createSwordNexApiServer } from '../services/api/dist/server.js';

describe('Test Accounts & Multi-Portal Authorization', () => {
  let serverInstance;
  let baseUrl;

  before(async () => {
    const { server } = createSwordNexApiServer();
    serverInstance = server;
    await new Promise((resolve) => {
      serverInstance.listen(0, () => {
        const port = serverInstance.address().port;
        baseUrl = `http://localhost:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (serverInstance) {
      await new Promise((resolve) => serverInstance.close(resolve));
    }
  });

  // 1. Super Admin Test Account
  test('1. Super Admin: Authenticates and accesses platform overview & tenants', async () => {
    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'superadmin@swordnex.com', password: 'SuperAdmin@2026!' }),
    });

    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();
    assert.equal(loginData.success, true);
    assert.equal(loginData.user.isSuperAdmin, true);
    const superToken = loginData.accessToken;

    // Fetch Global Overview
    const overviewRes = await fetch(`${baseUrl}/api/v1/admin/overview`, {
      headers: { Authorization: `Bearer ${superToken}` },
    });
    assert.equal(overviewRes.status, 200);
    const overviewData = await overviewRes.json();
    assert.equal(overviewData.success, true);
    assert.ok(overviewData.metrics.totalTenants >= 2);
    assert.ok(overviewData.metrics.monthlyRecurringRevenueInr > 0);
    assert.equal(overviewData.metrics.serverHealth.stalwartMailServer.includes('healthy'), true);

    // List All Tenants
    const tenantsRes = await fetch(`${baseUrl}/api/v1/admin/tenants`, {
      headers: { Authorization: `Bearer ${superToken}` },
    });
    assert.equal(tenantsRes.status, 200);
    const tenantsData = await tenantsRes.json();
    assert.ok(tenantsData.tenants.length >= 2);
  });

  // 2. Tenant Admin Test Account
  test('2. Tenant Admin: Authenticates, manages domains and is blocked from Super Admin APIs', async () => {
    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@tcs-cloud.in', password: 'TenantAdmin@2026!' }),
    });

    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();
    assert.equal(loginData.success, true);
    assert.equal(loginData.user.isSuperAdmin, false);
    assert.equal(loginData.user.tenantId, 'ten_tcs_corp_001');
    const tenantToken = loginData.accessToken;

    // List Tenant Domains
    const domRes = await fetch(`${baseUrl}/api/v1/domains`, {
      headers: { Authorization: `Bearer ${tenantToken}` },
    });
    assert.equal(domRes.status, 200);
    const domData = await domRes.json();
    assert.ok(domData.domains.some((d) => d.domainName === 'tcs-cloud.in'));

    // Attempting to access Super Admin overview must be BLOCKED (403 Forbidden)
    const forbiddenRes = await fetch(`${baseUrl}/api/v1/admin/overview`, {
      headers: { Authorization: `Bearer ${tenantToken}` },
    });
    assert.equal(forbiddenRes.status, 403);
  });

  // 3. Mailbox User Test Account
  test('3. Mailbox User: Authenticates, lists mailboxes, sends mail, blocked from admin overview', async () => {
    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'user@tcs-cloud.in', password: 'UserMail@2026!' }),
    });

    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();
    assert.equal(loginData.success, true);
    assert.equal(loginData.user.email, 'user@tcs-cloud.in');
    const userToken = loginData.accessToken;

    // List mailboxes
    const mbxRes = await fetch(`${baseUrl}/api/v1/mailboxes`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(mbxRes.status, 200);
    const mbxData = await mbxRes.json();
    assert.ok(mbxData.mailboxes.length >= 1);

    // Send mail
    const sendRes = await fetch(`${baseUrl}/api/v1/mail/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({
        from: 'user@tcs-cloud.in',
        to: ['colleague@tcs-cloud.in'],
        subject: 'Weekly Status Report',
        text: 'All milestone objectives achieved.',
      }),
    });
    assert.equal(sendRes.status, 200);

    // Blocked from Super Admin overview
    const forbiddenRes = await fetch(`${baseUrl}/api/v1/admin/overview`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(forbiddenRes.status, 403);
  });
});
