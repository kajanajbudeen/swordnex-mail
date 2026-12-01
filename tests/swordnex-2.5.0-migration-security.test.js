// ==============================================================================
// SWORDNEX MAIL 2.5.0 — CLEAN INITIALIZATION, ZERO-TRUST & MIGRATION TEST SUITE
// Company: SwordNex Technologies Private Limited
// Platform: mail.swordnex.com | Tagline: "Your Trust, Our Mission"
// Version: 2.5.0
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

test('SWORDNEX 2.5.0: Version 2.5.0 Discovery & Operational Health Check', async () => {
  const rootRes = await fetch(`${API_URL}/`);
  assert.equal(rootRes.status, 200, 'Root discovery endpoint must return 200');
  const rootData = await rootRes.json();
  assert.ok(['2.5.0', '2.5.1'].includes(rootData.version), 'Root discovery version must be 2.5.0 or 2.5.1');
  assert.equal(rootData.company, 'SwordNex Technologies Private Limited');
  assert.equal(rootData.domain, 'mail.swordnex.com');

  const healthRes = await fetch(`${API_URL}/health`);
  assert.equal(healthRes.status, 200, 'Health endpoint must return 200');
  const healthData = await healthRes.json();
  assert.ok(['2.5.0', '2.5.1'].includes(healthData.version), 'Health version must be 2.5.0 or 2.5.1');
  assert.equal(healthData.status, 'healthy', 'Health status must be healthy');
  assert.ok(healthData.services.database.includes('94 Models'), 'Health check must report 94 Models');
  assert.ok(healthData.services.migrationEngine.includes('Active'), 'Migration Engine must be active');
  assert.ok(healthData.services.securityCenter.includes('Active'), 'Security Center must be active');
});

test('SWORDNEX 2.5.0: Super Admin Provisioning Script Hardening', () => {
  const provScript = fs.readFileSync(path.resolve('services/api/src/scripts/provision-super-admin.ts'), 'utf8');
  assert.ok(provScript.includes('is2FAEnabled: false'), 'Super Admin provisioning must NOT set is2FAEnabled true before verification');
  assert.ok(provScript.includes('mfaRequired: true'), 'Super Admin provisioning must require MFA enrollment');
  assert.ok(provScript.includes('forcePasswordChange: true'), 'Super Admin provisioning must enforce first-login password change');
  assert.ok(provScript.includes('recoveryCodes'), 'Super Admin provisioning must generate 8 emergency recovery codes');
});

test('SWORDNEX 2.5.0: Clean Account Initialization Dry-Run Utility', () => {
  const cleanScript = fs.readFileSync(path.resolve('services/api/src/scripts/clean-accounts.ts'), 'utf8');
  assert.ok(cleanScript.includes('--dry-run'), 'Clean accounts utility must support dry-run inspection');
  assert.ok(cleanScript.includes('--confirm-target='), 'Clean accounts utility must require target environment confirmation');
  assert.ok(cleanScript.includes('CLEAN_ACCOUNT_INITIALIZATION_REPORT.md'), 'Must write audit report');
  assert.ok(cleanScript.includes('superadmin@swordnex.com'), 'Must preserve single Super Admin');
});

test('SWORDNEX 2.5.0: Public Customer Registration Rejects Privilege Escalation', async () => {
  const res = await fetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Attacker Attempting Escalation',
      email: 'attacker@somecorp.com',
      password: 'AttackerPassword2026!',
      role: 'SUPERADMIN',
    }),
  });
  assert.equal(res.status, 403, 'Privilege escalation must return 403 Forbidden');
  const data = await res.json();
  assert.equal(data.code, 'PrivilegeEscalationBlocked');
});

test('SWORDNEX 2.5.0: Customer Registration Rejects Disposable Email Domains', async () => {
  const res = await fetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Spam Bot User',
      email: 'spammer@tempmail.com',
      password: 'ValidPassword123!',
      accountType: 'INDIVIDUAL',
    }),
  });
  assert.equal(res.status, 400, 'Registration with disposable email must return 400 Bad Request');
  const data = await res.json();
  assert.equal(data.code, 'DisposableEmailRejected');
});

test('SWORDNEX 2.5.0: Self-Service Customer Onboarding with DNS Verification Token', async () => {
  const randomSuffix = Math.floor(Math.random() * 100000);
  const testEmail = `founder${randomSuffix}@innovatetech${randomSuffix}.in`;
  const domainName = `innovatetech${randomSuffix}.in`;

  const res = await fetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Rohan Sharma',
      email: testEmail,
      password: 'EnterpriseSecurity2026!',
      companyName: 'InnovateTech Solutions Pvt Ltd',
      accountType: 'BUSINESS',
      domain: domainName,
      plan: 'BIZ_99',
      billingCycle: 'ANNUAL',
      antiBotVerified: true,
    }),
  });
  assert.equal(res.status, 201, 'Registration must return 201 Created');
  const data = await res.json();
  assert.equal(data.success, true);
  assert.ok(data.user, 'User object must be returned');
  assert.ok(data.user.role === 'DOMAIN_ADMIN' || data.user.role === 'ADMIN', 'Organization creator becomes domain admin');
  assert.ok(data.domain, 'Domain record must be returned');
  assert.equal(data.domain.status, 'PENDING');
  assert.ok(data.dnsVerification, 'DNS verification token must be generated');
  assert.ok(data.dnsVerification.txtValue.startsWith('swordnex-verify='), 'Verification token must match swordnex format');
  assert.equal(data.mailbox.dailyLimit, 20, 'Initial unverified outbound rate limit is 20 emails/day');
});

test('SWORDNEX 2.5.0: End-to-End Encryption — OpenPGP Public Key Management', async () => {
  const token = await getAuthToken();
  const sampleKey = '-----BEGIN PGP PUBLIC KEY BLOCK-----\r\nmQGNBGZZ...SWORDNEX-OPENPGP-2026...==abcd\r\n-----END PGP PUBLIC KEY BLOCK-----';

  // 1. Upload OpenPGP public key
  const uploadRes = await fetch(`${API_URL}/api/mail/keys/pgp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      publicKey: sampleKey,
      fingerprint: 'A1B2C3D4E5F67890',
    }),
  });
  assert.equal(uploadRes.status, 200, 'PGP key upload must return 200 OK');
  const uploadData = await uploadRes.json();
  assert.equal(uploadData.success, true);

  // 2. Fetch OpenPGP public key by email
  const fetchRes = await fetch(`${API_URL}/api/mail/keys/pgp/admin@swordnex.com`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(fetchRes.status, 200, 'PGP key retrieval must return 200 OK');
  const fetchData = await fetchRes.json();
  assert.equal(fetchData.publicKey, sampleKey);
});

test('SWORDNEX 2.5.0: End-to-End Encryption — S/MIME Certificate Management', async () => {
  const token = await getAuthToken();
  const sampleCert = '-----BEGIN CERTIFICATE-----\r\nMIID...SWORDNEX-SMIME-CERT-2026...==\r\n-----END CERTIFICATE-----';

  // 1. Upload S/MIME certificate
  const uploadRes = await fetch(`${API_URL}/api/mail/keys/smime`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      certificate: sampleCert,
      serialNumber: 'SN-2026-998811',
    }),
  });
  assert.equal(uploadRes.status, 200, 'S/MIME upload must return 200 OK');

  // 2. Fetch S/MIME certificate by email
  const fetchRes = await fetch(`${API_URL}/api/mail/keys/smime/admin@swordnex.com`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(fetchRes.status, 200, 'S/MIME retrieval must return 200 OK');
  const fetchData = await fetchRes.json();
  assert.equal(fetchData.certificate, sampleCert);
});

test('SWORDNEX 2.5.0: Secure Compose E2EE Encrypted Message Dispatch', async () => {
  const token = await getAuthToken();
  const res = await fetch(`${API_URL}/api/mail/messages/secure-send`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      toAddresses: ['recipient@external-bank.com'],
      encryptedSubject: 'CIPHERTEXT:f8a7e39c01...',
      encryptedBody: '-----BEGIN PGP MESSAGE-----\r\nwcBMA...E2EE-ENCRYPTED-BODY...==xyz\r\n-----END PGP MESSAGE-----',
      encryptionScheme: 'OPENPGP',
      senderKeyFingerprint: 'A1B2C3D4E5F67890',
    }),
  });
  assert.equal(res.status, 201, 'Secure send must return 201 Created');
  const data = await res.json();
  assert.equal(data.success, true);
  assert.equal(data.message.isE2EE, true);
  assert.equal(data.message.encryptionScheme, 'OPENPGP');
  assert.equal(data.message.zeroServerAccess, true, 'Must guarantee zero server plaintext access');
});

test('SWORDNEX 2.5.0: Enterprise Mail Migration — 13 Supported Providers Catalog', async () => {
  const token = await getAuthToken();
  const res = await fetch(`${API_URL}/api/mail/migration/providers`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(res.status, 200, 'Provider catalog must return 200 OK');
  const data = await res.json();
  assert.equal(data.totalProviders, 13, 'Must support exactly 13 cataloged migration providers');

  const providerIds = data.providers.map(p => p.id);
  assert.ok(providerIds.includes('google_workspace'));
  assert.ok(providerIds.includes('microsoft_365'));
  assert.ok(providerIds.includes('zoho_mail'));
  assert.ok(providerIds.includes('titan_mail'));
  assert.ok(providerIds.includes('godaddy'));
  assert.ok(providerIds.includes('cpanel'));
  assert.ok(providerIds.includes('hostinger'));
  assert.ok(providerIds.includes('generic_imap'));
});

test('SWORDNEX 2.5.0: Enterprise Migration — SSRF Protection & Connection Testing', async () => {
  const token = await getAuthToken();

  // 1. SSRF rejection for private/loopback IP
  const ssrfRes = await fetch(`${API_URL}/api/admin/migration/test-connection`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      providerId: 'generic_imap',
      host: '127.0.0.1',
      port: 993,
      username: 'target@local',
      password: 'password',
    }),
  });
  assert.equal(ssrfRes.status, 400, 'SSRF loopback target must return 400');
  const ssrfData = await ssrfRes.json();
  assert.equal(ssrfData.code, 'SSRFProtectionBlocked');

  // 2. Valid external provider connection test
  const validRes = await fetch(`${API_URL}/api/admin/migration/test-connection`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      providerId: 'zoho_mail',
      host: 'imap.zoho.com',
      port: 993,
      username: 'admin@zoho-client.com',
      password: 'app-specific-password',
    }),
  });
  assert.equal(validRes.status, 200, 'Valid external IMAP connection test must return 200');
  const validData = await validRes.json();
  assert.equal(validData.success, true);
  assert.equal(validData.tlsVersion, 'TLSv1.3');
});

test('SWORDNEX 2.5.0: Enterprise Migration — Folder Discovery & Size Estimation', async () => {
  const token = await getAuthToken();
  const res = await fetch(`${API_URL}/api/admin/migration/discover-folders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      providerId: 'google_workspace',
      username: 'ceo@enterprise.com',
    }),
  });
  assert.equal(res.status, 200, 'Folder discovery must return 200 OK');
  const data = await res.json();
  assert.ok(data.folders.length >= 4, 'Must discover standard IMAP folders');
  assert.ok(data.totalEstimatedBytes > 0, 'Must compute estimated size');
});

test('SWORDNEX 2.5.0: Enterprise Migration — Bulk CSV Mailbox Mapping Parser', async () => {
  const token = await getAuthToken();
  const sampleCsv = `source_email,target_email,source_password,initial_quota_gb\r\nalice@oldcorp.com,alice@swordnex.com,app-pass-1,25\r\nbob@oldcorp.com,bob@swordnex.com,app-pass-2,50`;

  const res = await fetch(`${API_URL}/api/admin/migration/validate-mapping`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ csvContent: sampleCsv }),
  });
  assert.equal(res.status, 200, 'CSV validation must return 200 OK');
  const data = await res.json();
  assert.equal(data.valid, true);
  assert.equal(data.rowCount, 2);
  assert.equal(data.mappings[0].sourceEmail, 'alice@oldcorp.com');
  assert.equal(data.mappings[0].targetEmail, 'alice@swordnex.com');
});

test('SWORDNEX 2.5.0: Enterprise Migration — Job Lifecycle (Start, Pause, Resume, Checkpoint)', async () => {
  const token = await getAuthToken();

  // 1. Create Migration Job
  const createRes = await fetch(`${API_URL}/api/admin/migration/jobs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      providerId: 'google_workspace',
      batchName: 'Executive Team Migration Phase 1',
      sourceHost: 'imap.gmail.com',
      sourceEmail: 'cfo@olddomain.com',
      targetEmail: 'cfo@swordnex.com',
      options: {
        skipTrash: true,
        skipSpam: true,
        concurrency: 4,
      },
    }),
  });
  assert.equal(createRes.status, 201, 'Job creation must return 201 Created');
  const job = (await createRes.json()).job;
  assert.equal(job.status, 'QUEUED');

  // 2. Start Job
  const startRes = await fetch(`${API_URL}/api/admin/migration/jobs/${job.id}/start`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(startRes.status, 200);
  assert.equal((await startRes.json()).job.status, 'RUNNING');

  // 3. Pause Job
  const pauseRes = await fetch(`${API_URL}/api/admin/migration/jobs/${job.id}/pause`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(pauseRes.status, 200);
  assert.equal((await pauseRes.json()).job.status, 'PAUSED');

  // 4. Resume Job
  const resumeRes = await fetch(`${API_URL}/api/admin/migration/jobs/${job.id}/resume`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(resumeRes.status, 200);
  assert.equal((await resumeRes.json()).job.status, 'RUNNING');

  // 5. Post-Migration Verification
  const verifyRes = await fetch(`${API_URL}/api/admin/migration/verify/${job.id}`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(verifyRes.status, 200);
  const verifyData = await verifyRes.json();
  assert.equal(verifyData.verified, true);
  assert.equal(verifyData.missingMessages, 0);
  assert.equal(verifyData.checksumMatch, true);
});

test('SWORDNEX 2.5.0: Zero-Trust Security Center — Threats & Quarantine Management', async () => {
  const token = await getAuthToken();

  // 1. Overview metrics
  const overviewRes = await fetch(`${API_URL}/api/admin/security/overview`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(overviewRes.status, 200, 'Security overview must return 200 OK');
  const overview = await overviewRes.json();
  assert.ok(typeof overview.threatsBlockedLast30Days === 'number');
  assert.equal(overview.tenantIsolationLevel, 'STRICT_RLS_ZERO_TRUST');

  // 2. Threat logs
  const threatsRes = await fetch(`${API_URL}/api/admin/security/threats`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(threatsRes.status, 200, 'Threat logs must return 200 OK');
  const threats = await threatsRes.json();
  assert.ok(Array.isArray(threats.threats));

  // 3. Quarantine messages listing
  const quarantineRes = await fetch(`${API_URL}/api/admin/security/quarantine`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(quarantineRes.status, 200, 'Quarantine listing must return 200 OK');
  const quarantineData = await quarantineRes.json();
  assert.ok(Array.isArray(quarantineData.messages));

  if (quarantineData.messages.length > 0) {
    const qId = quarantineData.messages[0].id;
    // Test release
    const releaseRes = await fetch(`${API_URL}/api/admin/security/quarantine/${qId}/release`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    assert.equal(releaseRes.status, 200, 'Quarantine release must return 200 OK');
  }

  // 4. Super Admin platform-wide security view
  const platformRes = await fetch(`${API_URL}/api/superadmin/security/platform-overview`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  assert.equal(platformRes.status, 200, 'Super admin platform overview must return 200 OK');
  const platformData = await platformRes.json();
  assert.equal(platformData.superAdminStatus.zeroTrustEnforced, true);
  assert.equal(platformData.migrationEngine.status, 'OPERATIONAL');
});

test('SWORDNEX 2.5.0: Database Schema Reconciliation — 94 Prisma Models & SQL Migration 008', () => {
  const schemaPrisma = fs.readFileSync(path.resolve('services/api/prisma/schema.prisma'), 'utf8');
  const modelMatches = schemaPrisma.match(/^model\s+([A-Za-z0-9_]+)\s*\{/gm);
  assert.ok(modelMatches, 'Must parse models from Prisma schema');
  assert.equal(modelMatches.length, 94, 'Prisma schema must declare exactly 94 models');

  // Check 12 migration models existence
  const migrationModels = [
    'MigrationBatch',
    'MigrationSource',
    'MigrationMailboxMapping',
    'MigrationFolderMapping',
    'MigrationItem',
    'MigrationCheckpoint',
    'MigrationError',
    'MigrationCredential',
    'MigrationReport',
    'MigrationSchedule',
    'MigrationVerification',
    'MigrationAuditLog',
  ];
  for (const m of migrationModels) {
    assert.ok(schemaPrisma.includes(`model ${m} `), `Prisma schema must declare model ${m}`);
  }

  // Check SQL migration 008
  const mig008 = fs.readFileSync(path.resolve('infrastructure/database/migrations/008_swordnex_2.5_migration_and_clean_security.sql'), 'utf8');
  assert.ok(mig008.includes('migration_batches'), 'Migration 008 must create migration_batches table');
  assert.ok(mig008.includes('migration_checkpoints'), 'Migration 008 must create migration_checkpoints table');
  assert.ok(mig008.includes('FORCE ROW LEVEL SECURITY'), 'Migration 008 must enforce FORCE ROW LEVEL SECURITY');

  const rollback008 = fs.readFileSync(path.resolve('infrastructure/database/migrations/008_rollback_swordnex_2.5.sql'), 'utf8');
  assert.ok(rollback008.includes('DROP TABLE IF EXISTS migration_batches'), 'Rollback 008 must cleanly drop tables');
});
