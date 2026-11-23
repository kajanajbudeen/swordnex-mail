/**
 * SWORDNEX MAIL — HTTP API INTEGRATION TESTS
 * SwordNex Technologies Private Limited
 */

import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createSwordNexApiServer } from '../services/api/dist/server.js';

describe('HTTP REST API Gateway Integration', () => {
  let serverInstance;
  let testPort;
  let baseUrl;

  before(async () => {
    const { server } = createSwordNexApiServer();
    serverInstance = server;
    await new Promise((resolve) => {
      serverInstance.listen(0, () => {
        testPort = serverInstance.address().port;
        baseUrl = `http://localhost:${testPort}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (serverInstance) {
      await new Promise((resolve) => serverInstance.close(resolve));
    }
  });

  test('GET / returns discovery information and online status', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.name, 'SwordNex Mail API Gateway');
    assert.equal(data.status, 'online');
    assert.ok(data.endpoints.length > 0);
  });

  test('GET /health returns healthy status and service dependencies', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'healthy');
    assert.ok(data.services.mailServer.includes('Stalwart'));
    assert.ok(data.services.database.includes('PostgreSQL 16'));
  });

  test('GET /api/v1/plans returns all 4 commercial tiers', async () => {
    const res = await fetch(`${baseUrl}/api/v1/plans`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.plans.length, 4);
    assert.equal(data.plans[0].monthlyPriceInr, 79);
    assert.equal(data.plans[1].monthlyPriceInr, 149);
    assert.equal(data.plans[2].monthlyPriceInr, 249);
  });

  test('POST /api/v1/dkim/generate produces live 2048-bit RSA keys and DNS record', async () => {
    const res = await fetch(`${baseUrl}/api/v1/dkim/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain: 'acme-corp.com', selector: 'swordnex' }),
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.domain, 'acme-corp.com');
    assert.ok(data.dnsTxtRecord.value.startsWith('v=DKIM1; k=rsa; p='));
  });

  test('POST /api/v1/auth/login authenticates demo admin and issues valid JWT', async () => {
    const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@swordnex.com', password: 'SwordNex@2026!' }),
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.accessToken, 'Should return accessToken');
    assert.equal(data.user.email, 'admin@swordnex.com');
  });

  test('GET /api/v1/mailboxes requires authorization header', async () => {
    const res = await fetch(`${baseUrl}/api/v1/mailboxes`);
    assert.equal(res.status, 401);
    const data = await res.json();
    assert.equal(data.success, false);
  });

  test('GET /api/v1/mailboxes succeeds with valid JWT and returns tenant mailboxes', async () => {
    // 1. Login to get JWT
    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@swordnex.com', password: 'SwordNex@2026!' }),
    });
    const { accessToken } = await loginRes.json();

    // 2. Fetch mailboxes
    const mailboxesRes = await fetch(`${baseUrl}/api/v1/mailboxes`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(mailboxesRes.status, 200);
    const data = await mailboxesRes.json();
    assert.equal(data.success, true);
    assert.ok(data.mailboxes.length >= 2);
    assert.equal(data.mailboxes[0].emailAddress, 'admin@swordnex.com');
  });

  test('POST /api/v1/auth/register registers new company and provisions tenant', async () => {
    const uniqueEmail = `ceo-${Date.now()}@newclient.in`;
    const res = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        companyName: 'Bharat Cloud Tech',
        adminEmail: uniqueEmail,
        password: 'Bharat@Secure2026!',
      }),
    });
    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.accessToken);
    assert.equal(data.user.email, uniqueEmail);
  });
});
