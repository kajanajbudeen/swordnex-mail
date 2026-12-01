/**
 * SWORDNEX MAIL 2.4 — COMPREHENSIVE AUTOMATED TEST RUNNER
 * SwordNex Technologies Private Limited
 * "Your Trust, Our Mission"
 */

import { spawnSync } from 'node:child_process';
import process from 'node:process';

const testSuites = [
  { name: 'Unit: Cryptography & Multi-Tenant Services', file: 'tests/api-services.test.js' },
  { name: 'Unit: Input & RFC Validation Rules', file: 'tests/validation.test.js' },
  { name: 'Infrastructure: Architecture, RLS & Stalwart Config', file: 'tests/phase1-infrastructure.test.js' },
  { name: 'Infrastructure: DKIM, SPF, DMARC & Stalwart Mail Engine', file: 'tests/phase2-email-infra.test.js' },
  { name: 'System E2E: 5-Tier RBAC & Mailbox Operations', file: 'tests/swordnex-e2e-rbac.test.js' },
  { name: 'Release 2.0: Core Enterprise Feature Suite', file: 'tests/swordnex-2.0-features.test.js' },
  { name: 'Release 2.1: Hardening & Security Audit Suite', file: 'tests/swordnex-2.1-hardening.test.js' },
  { name: 'Release 2.2: Acceptance & Deliverability Suite', file: 'tests/swordnex-2.2-acceptance.test.js' },
  { name: 'Release 2.3: Enterprise Stability & Relay Suite', file: 'tests/swordnex-2.3-stability.test.js' },
  { name: 'Release 2.4: Production Validation & Commercial Release', file: 'tests/swordnex-2.4-validation.test.js' },
  { name: 'Release 2.4.1: Final Production Release & Deployment Audit', file: 'tests/swordnex-2.4.1-audit.test.js' },
  { name: 'Release 2.4.2: Final Release Blocker Resolution', file: 'tests/swordnex-2.4.2-blockers.test.js' },
  { name: 'Release 2.5.0: Clean Initialization, Zero-Trust Security & Enterprise Migration Suite', file: 'tests/swordnex-2.5.0-migration-security.test.js' },
  { name: 'Release 2.5.1: UI Reconstruction, Responsive Design & Delivery Suite', file: 'tests/swordnex-2.5.1-ui-delivery.test.js' },
  { name: 'Performance: Carrier Concurrency & Stress Benchmark', file: 'tests/swordnex-load-test.js' },
];

console.log('==============================================================================');
console.log('  SWORDNEX MAIL 2.5.1 — PRODUCTION TEST SUITE VERIFICATION');
console.log('  Company: SwordNex Technologies Private Limited');
console.log('  Website: https://mail.swordnex.com | Tagline: Your Trust, Our Mission');
console.log('==============================================================================\n');

let totalPassed = 0;
let totalFailed = 0;
const results = [];

for (const suite of testSuites) {
  process.stdout.write(`Executing: ${suite.name} (${suite.file})... `);
  const start = Date.now();
  const run = spawnSync('node', ['--test', suite.file], {
    encoding: 'utf-8',
    env: { ...process.env, NODE_ENV: 'test' },
  });
  const duration = ((Date.now() - start) / 1000).toFixed(2);

  if (run.status === 0) {
    process.stdout.write(`PASS [${duration}s]\n`);
    totalPassed++;
    results.push({ suite: suite.name, file: suite.file, status: 'PASS', duration: `${duration}s` });
  } else {
    process.stdout.write(`FAIL [${duration}s]\n`);
    console.error(run.stderr || run.stdout);
    totalFailed++;
    results.push({ suite: suite.name, file: suite.file, status: 'FAIL', duration: `${duration}s` });
  }
}

console.log('\n==============================================================================');
console.log('  TEST EXECUTION SUMMARY');
console.log('==============================================================================');
console.table(results);
console.log(`Total Suites: ${testSuites.length} | Passed: ${totalPassed} | Failed: ${totalFailed}`);

if (totalFailed > 0) {
  console.error('\n❌ Test run FAILED.');
  process.exit(1);
} else {
  console.log('\n✅ All test suites PASSED with 100% success rate.');
  process.exit(0);
}
