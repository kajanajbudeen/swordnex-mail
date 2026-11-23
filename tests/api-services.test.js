/**
 * SWORDNEX MAIL — API SERVICES TEST SUITE
 * SwordNex Technologies Private Limited
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  SecurityAuthService,
  resolveTenantContext,
  TenantSecurityViolationError,
  BillingEngineService,
} from '../services/api/dist/index.js';

describe('API Service: Enterprise Authentication & Cryptography', () => {
  test('Password hashing produces unique salted hashes and verifies correctly', () => {
    const raw = 'SwordNex@Enterprise2026!';
    const hash1 = SecurityAuthService.hashPassword(raw);
    const hash2 = SecurityAuthService.hashPassword(raw);

    assert.notEqual(hash1, hash2, 'Different salts must produce distinct hashes');
    assert.ok(SecurityAuthService.verifyPassword(raw, hash1), 'Password should verify against hash1');
    assert.ok(SecurityAuthService.verifyPassword(raw, hash2), 'Password should verify against hash2');
    assert.equal(SecurityAuthService.verifyPassword('WrongPassword!', hash1), false);
  });

  test('JWT signing and verification works as expected', () => {
    const secret = 'super_secret_jwt_key_for_test_swordnex_32chars';
    const payload = {
      sub: 'usr_123',
      tenantId: 'ten_abc',
      email: 'admin@swordnex.com',
      isSuperAdmin: false,
    };

    const token = SecurityAuthService.signJwt(payload, secret, 3600);
    const decoded = SecurityAuthService.verifyJwt(token, secret);

    assert.equal(decoded.sub, 'usr_123');
    assert.equal(decoded.tenantId, 'ten_abc');
    assert.equal(decoded.email, 'admin@swordnex.com');
  });

  test('JWT verification rejects tampered tokens or wrong secrets', () => {
    const secret = 'super_secret_jwt_key_for_test_swordnex_32chars';
    const wrongSecret = 'different_secret_key_that_does_not_match_32';
    const token = SecurityAuthService.signJwt({ sub: 'usr_123' }, secret, 3600);

    assert.throws(() => {
      SecurityAuthService.verifyJwt(token, wrongSecret);
    }, /Invalid token signature/);

    const tampered = token.slice(0, -5) + 'xxxxx';
    assert.throws(() => {
      SecurityAuthService.verifyJwt(tampered, secret);
    }, /Invalid token signature/);
  });
});

describe('API Service: Multi-Tenant Isolation Enforcement', () => {
  const regularUser = {
    id: 'usr_100',
    email: 'admin@company-a.com',
    tenantId: 'tenant_aaa',
    roles: ['tenant_admin'],
    isSuperAdmin: false,
  };

  const superAdmin = {
    id: 'usr_001',
    email: 'ops@swordnex.com',
    tenantId: 'tenant_swordnex',
    roles: ['super_admin'],
    isSuperAdmin: true,
  };

  test('Tenant user accessing own tenant succeeds', () => {
    const ctx = resolveTenantContext(regularUser, 'tenant_aaa');
    assert.equal(ctx.tenantId, 'tenant_aaa');
    assert.equal(ctx.isSuperAdmin, false);
  });

  test('Tenant user attempting cross-tenant access is BLOCKED with violation error', () => {
    assert.throws(() => {
      resolveTenantContext(regularUser, 'tenant_bbb');
    }, TenantSecurityViolationError);
  });

  test('Super Admin can legitimately switch or manage any target tenant', () => {
    const ctx = resolveTenantContext(superAdmin, 'tenant_bbb');
    assert.equal(ctx.tenantId, 'tenant_bbb');
    assert.equal(ctx.isSuperAdmin, true);
  });
});

describe('API Service: Billing & Proration Engine', () => {
  test('Calculates Indian GST (18%) properly', () => {
    // 10000 paise = ₹100.00
    const invoice = BillingEngineService.calculateInvoiceTotals(10000, 'IN');
    assert.equal(invoice.subtotal, 10000);
    assert.equal(invoice.tax, 1800); // 18% of 10000
    assert.equal(invoice.total, 11800);
  });

  test('Calculates mid-cycle upgrade proration accurately', () => {
    const now = new Date();
    const cycleStart = new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000); // 15 days ago
    const cycleEnd = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);   // 15 days from now
    // Moving from Personal (₹79) to Business (₹149)
    const proration = BillingEngineService.calculateProration({
      currentPlanMonthlyPrice: 7900,
      newPlanMonthlyPrice: 14900,
      cycleStart,
      cycleEnd,
      changeDate: now,
    });

    assert.ok(proration.daysRemaining >= 14 && proration.daysRemaining <= 16);
    assert.ok(proration.netPayable > 0);
    // About half of the difference between 149 and 79 (~₹35)
    assert.ok(proration.netPayable >= 3000 && proration.netPayable <= 4000);
  });
});
