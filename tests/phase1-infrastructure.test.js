/**
 * SWORDNEX MAIL — PHASE 1 AUTOMATED VERIFICATION TEST SUITE
 * SwordNex Technologies Private Limited
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { generateDkimKeyPair } from '../scripts/generate-dkim.js';
import { PORTS, STORAGE_LIMITS } from '../packages/configuration/dist/constants.js';
import { loadAppConfig } from '../packages/configuration/dist/env.schema.js';
import { PlanTier, TenantStatus, MailboxStatus, DomainStatus } from '../packages/shared-types/dist/index.js';

describe('Phase 1: Architecture & Monorepo Foundation', () => {
  test('Root configuration files exist', () => {
    const cwd = process.cwd();
    assert.ok(existsSync(join(cwd, 'package.json')), 'package.json should exist');
    assert.ok(existsSync(join(cwd, 'pnpm-workspace.yaml')), 'pnpm-workspace.yaml should exist');
    assert.ok(existsSync(join(cwd, 'turbo.json')), 'turbo.json should exist');
    assert.ok(existsSync(join(cwd, '.env.example')), '.env.example should exist');
    assert.ok(existsSync(join(cwd, 'docker-compose.yml')), 'docker-compose.yml should exist');
  });

  test('Shared types package exports valid domain enums', () => {
    assert.equal(PlanTier.PERSONAL, 'personal');
    assert.equal(PlanTier.BUSINESS, 'business');
    assert.equal(PlanTier.PROFESSIONAL, 'professional');
    assert.equal(PlanTier.ENTERPRISE, 'enterprise');
    assert.equal(TenantStatus.ACTIVE, 'active');
    assert.equal(MailboxStatus.ACTIVE, 'active');
    assert.equal(DomainStatus.VERIFIED, 'verified');
  });

  test('Configuration loader parses standard environment defaults', () => {
    const config = loadAppConfig({
      NODE_ENV: 'test',
      DB_NAME: 'swordnex_test_db',
    });
    assert.equal(config.nodeEnv, 'test');
    assert.equal(config.database.database, 'swordnex_test_db');
    assert.equal(config.apiPort, PORTS.API_SERVICE);
    assert.equal(config.stalwart.smtpPort, 25);
    assert.equal(config.stalwart.submissionPort, 587);
    assert.equal(config.stalwart.imapPort, 993);
    assert.equal(config.stalwart.jmapPort, 8080);
  });
});

describe('Phase 1: PostgreSQL Relational Schema & Row-Level Security', () => {
  const schemaPath = join(process.cwd(), 'infrastructure', 'database', 'migrations', '001_initial_schema.sql');
  const sqlContent = readFileSync(schemaPath, 'utf8');

  test('Schema migration file exists and is populated', () => {
    assert.ok(existsSync(schemaPath));
    assert.ok(sqlContent.length > 5000, 'Migration file should contain complete DDL');
  });

  test('Schema contains all 32 required tables from Section 11', () => {
    const requiredTables = [
      'tenants',
      'tenant_settings',
      'tenant_admins',
      'users',
      'roles',
      'permissions',
      'user_roles',
      'domains',
      'domain_verifications',
      'domain_dns_records',
      'mailboxes',
      'mailbox_aliases',
      'mailbox_forwarding',
      'mailbox_quotas',
      'plans',
      'plan_features',
      'subscriptions',
      'subscription_items',
      'invoices',
      'payments',
      'payment_webhooks',
      'usage_metrics',
      'mail_delivery_events',
      'mail_queue_metrics',
      'audit_logs',
      'login_history',
      'device_sessions',
      'notification_preferences',
      'support_tickets',
      'reseller_accounts',
      'reseller_commissions',
      'api_keys'
    ];

    for (const table of requiredTables) {
      const tablePattern = new RegExp(`CREATE TABLE IF NOT EXISTS ${table}\\b`, 'i');
      assert.ok(tablePattern.test(sqlContent), `Table ${table} should be defined in schema`);
    }
  });

  test('Schema enforces Row-Level Security (RLS) on multi-tenant tables', () => {
    assert.ok(sqlContent.includes('ALTER TABLE mailboxes ENABLE ROW LEVEL SECURITY;'), 'Mailboxes must have RLS');
    assert.ok(sqlContent.includes('ALTER TABLE domains ENABLE ROW LEVEL SECURITY;'), 'Domains must have RLS');
    assert.ok(sqlContent.includes('ALTER TABLE users ENABLE ROW LEVEL SECURITY;'), 'Users must have RLS');
    assert.ok(sqlContent.includes('CREATE POLICY tenant_isolation_mailboxes'), 'Mailboxes must have tenant isolation policy');
  });

  test('Schema seeds standard commercial pricing plans', () => {
    assert.ok(sqlContent.includes('plan_personal'), 'Personal plan seeded');
    assert.ok(sqlContent.includes('plan_business'), 'Business plan seeded');
    assert.ok(sqlContent.includes('plan_professional'), 'Professional plan seeded');
    assert.ok(sqlContent.includes('plan_enterprise'), 'Enterprise plan seeded');
  });
});

describe('Phase 1: Stalwart Mail Server Configuration', () => {
  const configPath = join(process.cwd(), 'infrastructure', 'stalwart', 'config.toml');
  const configContent = readFileSync(configPath, 'utf8');

  test('Stalwart config exists and configures all required ports', () => {
    assert.ok(existsSync(configPath));
    assert.ok(configContent.includes('"[::]:25"'), 'Port 25 configured');
    assert.ok(configContent.includes('"[::]:587"'), 'Port 587 Submission configured');
    assert.ok(configContent.includes('"[::]:465"'), 'Port 465 SMTPS configured');
    assert.ok(configContent.includes('"[::]:993"'), 'Port 993 IMAPS configured');
    assert.ok(configContent.includes('"[::]:8080"'), 'Port 8080 JMAP/Admin configured');
  });

  test('Stalwart config sets S3 storage backend and SQL directory auth', () => {
    assert.ok(configContent.includes('blob = "s3"'));
    assert.ok(configContent.includes('type = "sql"'));
    assert.ok(configContent.includes('driver = "postgresql"'));
    assert.ok(configContent.includes('lookup.account'));
  });

  test('Stalwart config enables SPF, DKIM, DMARC, and rate limits', () => {
    assert.ok(configContent.includes('check.spf = true'));
    assert.ok(configContent.includes('check.dkim = true'));
    assert.ok(configContent.includes('check.dmarc = true'));
    assert.ok(configContent.includes('rate-limit.submission'));
  });
});

describe('Phase 1: DKIM Cryptographic Key Generator', () => {
  test('Generates valid 2048-bit RSA keypair and DNS record', () => {
    const result = generateDkimKeyPair('test-tenant.com', 'swordnex');
    assert.equal(result.domain, 'test-tenant.com');
    assert.equal(result.selector, 'swordnex');
    assert.ok(result.privateKey.includes('-----BEGIN PRIVATE KEY-----'));
    assert.ok(result.publicKey.includes('-----BEGIN PUBLIC KEY-----'));
    assert.ok(result.dnsRecord.host.startsWith('swordnex._domainkey'));
    assert.ok(result.dnsRecord.value.startsWith('v=DKIM1; k=rsa; p='));
  });
});
