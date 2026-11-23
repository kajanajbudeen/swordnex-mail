/**
 * SWORDNEX MAIL — VALIDATION PACKAGE UNIT TESTS
 * SwordNex Technologies Private Limited
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateEmail,
  validateDomainName,
  validateMailboxLocalPart,
  validatePasswordStrength,
} from '../packages/validation/dist/index.js';

describe('Validation: Email Addresses', () => {
  test('Validates RFC-compliant email addresses', () => {
    assert.ok(validateEmail('admin@swordnex.com').isValid);
    assert.ok(validateEmail('user.name+tag@sub.domain.co.in').isValid);
  });

  test('Rejects invalid email addresses', () => {
    assert.equal(validateEmail('invalid-email').isValid, false);
    assert.equal(validateEmail('@missing-user.com').isValid, false);
    assert.equal(validateEmail('user@').isValid, false);
    assert.equal(validateEmail('').isValid, false);
  });
});

describe('Validation: Domain Names', () => {
  test('Validates standard enterprise domains', () => {
    assert.ok(validateDomainName('swordnex.com').isValid);
    assert.ok(validateDomainName('mail.company.co.in').isValid);
  });

  test('Rejects malformed domain names', () => {
    assert.equal(validateDomainName('invalid_domain').isValid, false);
    assert.equal(validateDomainName('-starting-dash.com').isValid, false);
    assert.equal(validateDomainName('').isValid, false);
  });
});

describe('Validation: Mailbox Local Part', () => {
  test('Validates local part names', () => {
    assert.ok(validateMailboxLocalPart('admin').isValid);
    assert.ok(validateMailboxLocalPart('john.doe').isValid);
    assert.ok(validateMailboxLocalPart('sales-team').isValid);
  });

  test('Rejects invalid local part names', () => {
    assert.equal(validateMailboxLocalPart('').isValid, false);
    assert.equal(validateMailboxLocalPart('user@host').isValid, false);
    assert.equal(validateMailboxLocalPart('user with spaces').isValid, false);
  });
});

describe('Validation: Enterprise Password Strength', () => {
  test('Accepts compliant complex passwords', () => {
    assert.ok(validatePasswordStrength('SwordNex@2026!Secure').isValid);
  });

  test('Rejects weak passwords', () => {
    assert.equal(validatePasswordStrength('short').isValid, false);
    assert.equal(validatePasswordStrength('alllowercase123!').isValid, false);
    assert.equal(validatePasswordStrength('ALLUPPERCASE123!').isValid, false);
    assert.equal(validatePasswordStrength('NoSpecialChars123').isValid, false);
  });
});
