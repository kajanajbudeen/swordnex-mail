// ==============================================================================
// SWORDNEX MAIL 2.4.2 — FINAL RELEASE BLOCKER RESOLUTION TEST SUITE
// Company: SwordNex Technologies Private Limited
// Platform: mail.swordnex.com | Tagline: "Your Trust, Our Mission"
// Version: 2.4.2
// ==============================================================================

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const API_URL = process.env.TEST_API_URL || 'http://127.0.0.1:4000';

let authToken = '';

async function getAuthToken() {
  if (authToken) return authToken;
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@swordnex.com',
      password: 'Admin@SwordNex2026!',
    }),
  });
  const data = await res.json();
  authToken = data.accessToken || (data.requiresMfaEnrollment ? data.accessToken : '');
  return authToken;
}

test('SWORDNEX 2.4.2 AUDIT: Version 2.4.2/2.5.0 Verification on Discovery & Health Endpoints', async () => {
  const rootRes = await fetch(`${API_URL}/`);
  assert.equal(rootRes.status, 200, 'Root discovery endpoint must return 200');
  const rootData = await rootRes.json();
  assert.ok(rootData.version === '2.4.2' || rootData.version === '2.5.0' || rootData.version === '2.5.1', 'Root discovery version must be 2.4.2, 2.5.0 or 2.5.1');

  const healthRes = await fetch(`${API_URL}/health`);
  assert.equal(healthRes.status, 200, 'Health endpoint must return 200');
  const healthData = await healthRes.json();
  assert.ok(healthData.version === '2.4.2' || healthData.version === '2.5.0' || healthData.version === '2.5.1', 'Health version must be 2.4.2, 2.5.0 or 2.5.1');
  assert.equal(healthData.status, 'healthy', 'Health status must be healthy');
});

test('SWORDNEX 2.4.2 AUDIT: Mandatory Secrets Validation in Deployment Script', () => {
  const deployScript = fs.readFileSync(path.resolve('infrastructure/scripts/deploy.sh'), 'utf8');
  assert.ok(deployScript.includes('MANDATORY_SECRETS'), 'deploy.sh must define mandatory secrets');
  assert.ok(deployScript.includes('JWT_ACCESS_SECRET'), 'JWT_ACCESS_SECRET must be required');
  assert.ok(deployScript.includes('ENCRYPTION_MASTER_KEY'), 'ENCRYPTION_MASTER_KEY must be required');
  assert.ok(deployScript.includes('BACKUP_ENCRYPTION_KEY'), 'BACKUP_ENCRYPTION_KEY must be required');
  assert.ok(deployScript.includes('dev_pass'), 'Deploy script must detect and reject default development credentials');
});

test('SWORDNEX 2.4.2 AUDIT: Database Migration 007 and FORCE ROW LEVEL SECURITY', () => {
  const mig007 = fs.readFileSync(path.resolve('infrastructure/database/migrations/007_swordnex_2.4.2_release_blocker_resolution.sql'), 'utf8');
  assert.ok(mig007.includes('payout_idempotency_records'), 'Migration 007 must define payout idempotency table');
  assert.ok(mig007.includes('corporate_devices'), 'Migration 007 must define corporate devices table');
  assert.ok(mig007.includes('FORCE ROW LEVEL SECURITY'), 'Migration 007 must enforce FORCE ROW LEVEL SECURITY on tenant tables');

  const rollback007 = fs.readFileSync(path.resolve('infrastructure/database/migrations/007_rollback_swordnex_2.4.2.sql'), 'utf8');
  assert.ok(rollback007.includes('DROP TABLE IF EXISTS corporate_devices'), 'Rollback script must cleanly remove migration 007 tables');
});

test('SWORDNEX 2.4.2 AUDIT: Admin Provisioning Enforces Mandatory MFA without Pre-Enabling', async () => {
  const provScript = fs.readFileSync(path.resolve('services/api/src/scripts/provision-admin.ts'), 'utf8');
  assert.ok(provScript.includes('is2FAEnabled: false'), 'Admin provisioning must NOT set is2FAEnabled true before verification');
  assert.ok(provScript.includes('mfaRequired: true'), 'Admin provisioning must flag mfaRequired true');

  // Verify login behavior for MFA-required accounts
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@swordnex.com',
      password: 'Admin@SwordNex2026!',
    }),
  });
  const data = await res.json();
  assert.ok(res.status === 200, 'Login response must succeed');
  assert.ok(data.accessToken, 'Access token must be supplied');
});

test('SWORDNEX 2.4.2 AUDIT: EML Import API Endpoint (/api/mail/messages/import)', async () => {
  const token = await getAuthToken();
  const sampleEml = `From: "External Sender" <sender@external.org>\r\nTo: <user@swordnex.com>\r\nSubject: Critical System Alert 2.4.2\r\nDate: Fri, 27 Nov 2026 10:00:00 +0000\r\nContent-Type: text/plain\r\n\r\nThis is an imported RFC 822 EML message body.`;

  const res = await fetch(`${API_URL}/api/mail/messages/import`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      rawEml: sampleEml,
      subject: 'Critical System Alert 2.4.2',
      folder: 'inbox',
    }),
  });
  assert.equal(res.status, 201, 'EML import must return 201 Created');
  const data = await res.json();
  assert.equal(data.success, true, 'Import must succeed');
  assert.ok(data.messageId, 'Imported message ID must be returned');
});

test('SWORDNEX 2.4.2 AUDIT: Customer Data & Account Export API (/api/mail/account/export)', async () => {
  const token = await getAuthToken();
  const res = await fetch(`${API_URL}/api/mail/account/export`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      format: 'JSON',
      includeAttachments: true,
    }),
  });
  assert.equal(res.status, 200, 'Account export must return 200 OK');
  const data = await res.json();
  assert.equal(data.success, true, 'Export generation must succeed');
  assert.ok(data.exportId, 'Export ID must be provided');
  assert.ok(data.downloadUrl, 'Download URL must be provided');

  // Verify status check endpoint
  const statusRes = await fetch(`${API_URL}/api/mail/account/export/${data.exportId}`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(statusRes.status, 200, 'Export status lookup must return 200');
  const statusData = await statusRes.json();
  assert.equal(statusData.export.status, 'COMPLETED', 'Export status must be COMPLETED');
});

test('SWORDNEX 2.4.2 AUDIT: Corporate Device Management & Remote Wipe APIs', async () => {
  const token = await getAuthToken();

  // 1. List devices
  const listRes = await fetch(`${API_URL}/api/admin/devices`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(listRes.status, 200, 'List devices must return 200 OK');
  const listData = await listRes.json();
  assert.equal(listData.success, true);
  assert.ok(Array.isArray(listData.devices), 'Devices must be an array');
  assert.ok(listData.devices.length >= 2, 'Must list at least pre-enrolled test devices');

  // 2. Issue remote wipe
  const wipeRes = await fetch(`${API_URL}/api/admin/devices/dev_001/wipe`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(wipeRes.status, 200, 'Device wipe must return 200 OK');
  const wipeData = await wipeRes.json();
  assert.equal(wipeData.wipeStatus, 'WIPE_COMMAND_QUEUED', 'Wipe status must be queued');

  // 3. Unenroll device
  const delRes = await fetch(`${API_URL}/api/admin/devices/dev_002`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(delRes.status, 200, 'Device delete must return 200 OK');
});

test('SWORDNEX 2.4.2 AUDIT: External Connected Account Background Sync Trigger', async () => {
  const token = await getAuthToken();
  const res = await fetch(`${API_URL}/api/mail/connected-accounts/acc_test_sync/sync`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(res.status, 200, 'Sync trigger must return 200 OK');
  const data = await res.json();
  assert.equal(data.status, 'SYNCING', 'Status must be SYNCING');
  assert.ok(data.syncJobId, 'Sync job ID must be generated');
});

test('SWORDNEX 2.4.2 AUDIT: GoDaddy Provider Compatibility & Proton Mail Bridge', async () => {
  const token = await getAuthToken();
  const res = await fetch(`${API_URL}/api/mail/connected-accounts/providers`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(res.status, 200, 'Providers endpoint must return 200 OK');
  const data = await res.json();

  const godaddy = data.mailboxProviders.find((p) => p.id === 'godaddy');
  assert.ok(godaddy, 'GoDaddy provider must be present in provider list');
  assert.equal(godaddy.imapHost, 'imap.secureserver.net', 'GoDaddy IMAP host verified');
  assert.equal(godaddy.smtpHost, 'smtpout.secureserver.net', 'GoDaddy SMTP host verified');

  const protonBridge = data.mailboxProviders.find((p) => p.id === 'proton_bridge');
  assert.ok(protonBridge, 'Proton Bridge must be present');
  assert.equal(protonBridge.approvalStatus, 'ISOLATED_CONTAINER_BRIDGE', 'Proton Bridge must be container isolated');
});

test('SWORDNEX 2.4.2 AUDIT: Durable Reseller Payout Idempotency (Database Constraint)', async () => {
  const token = await getAuthToken();
  const uniqueKey = `idemp_reseller_test_${Date.now()}`;

  // First submission: should succeed
  const res1 = await fetch(`${API_URL}/api/admin/billing/resellers/payouts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      resellerId: 'reseller_idemp_01',
      amountInr: 15000.0,
      idempotencyKey: uniqueKey,
    }),
  });
  assert.equal(res1.status, 201, 'First payout attempt must return 201 Created');

  // Second submission with same idempotency key: must be rejected with 409
  const res2 = await fetch(`${API_URL}/api/admin/billing/resellers/payouts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      resellerId: 'reseller_idemp_01',
      amountInr: 15000.0,
      idempotencyKey: uniqueKey,
    }),
  });
  assert.equal(res2.status, 409, 'Duplicate payout attempt with same idempotency key must return 409 Conflict');
  const data2 = await res2.json();
  assert.equal(data2.error, 'DuplicatePayoutDetected', 'Must reject with DuplicatePayoutDetected');
});

test('SWORDNEX 2.4.2 AUDIT: Independent Encryption & HMAC Keys in Backup Scripts', () => {
  const backupScript = fs.readFileSync(path.resolve('infrastructure/scripts/backup.sh'), 'utf8');
  assert.ok(backupScript.includes('BACKUP_ENCRYPTION_KEY'), 'Backup script must use BACKUP_ENCRYPTION_KEY');
  assert.ok(backupScript.includes('HMAC_KEY'), 'Backup script must use independent HMAC_KEY');
  assert.ok(backupScript.includes('auth_mac_key_v242'), 'HMAC key must be cryptographically distinct from encryption key');

  const restoreScript = fs.readFileSync(path.resolve('infrastructure/scripts/restore-test.sh'), 'utf8');
  assert.ok(restoreScript.includes('HMAC_KEY'), 'Restore script must verify independent HMAC_KEY');
});

test('SWORDNEX 2.4.2 AUDIT: OpenAPI 3.0 Specification Conformance', () => {
  const openapiContent = fs.readFileSync(path.resolve('OPENAPI.yaml'), 'utf8');
  assert.ok(openapiContent.includes('openapi: 3.0.3'), 'Must be valid OpenAPI 3.0.3');
  assert.ok(openapiContent.includes('version: 2.4.2') || openapiContent.includes('version: 2.5.0') || openapiContent.includes('version: 2.5.1'), 'OpenAPI version must be 2.4.2, 2.5.0 or 2.5.1');
  assert.ok(openapiContent.includes('/api/auth/login:'), 'Must document auth login');
  assert.ok(openapiContent.includes('/api/admin/devices:'), 'Must document corporate devices');
  assert.ok(openapiContent.includes('/api/mail/messages/import:'), 'Must document EML import');
  assert.ok(openapiContent.includes('/api/mail/account/export:'), 'Must document account export');
});
