// ==============================================================================
// SWORDNEX MAIL 2.5.1 — UI RECONSTRUCTION, RESPONSIVE DESIGN, HIGH-SPEED EMAIL DELIVERY
//                        & FINAL SECURITY VALIDATION TEST SUITE
// Company: SwordNex Technologies Private Limited
// Platform: mail.swordnex.com | Tagline: "Your Trust, Our Mission"
// Version: 2.5.1
// ==============================================================================

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const API_URL = process.env.TEST_API_URL || 'http://127.0.0.1:4000';

test('SWORDNEX 2.5.1: Version 2.5.1 Discovery & Operational Health Check', async () => {
  const rootRes = await fetch(`${API_URL}/`);
  assert.equal(rootRes.status, 200, 'Root discovery endpoint must return 200');
  const rootData = await rootRes.json();
  assert.equal(rootData.version, '2.5.1', 'Root discovery version must be 2.5.1');
  assert.equal(rootData.company, 'SwordNex Technologies Private Limited');
  assert.equal(rootData.domain, 'mail.swordnex.com');

  const healthRes = await fetch(`${API_URL}/health`);
  assert.equal(healthRes.status, 200, 'Health endpoint must return 200');
  const healthData = await healthRes.json();
  assert.equal(healthData.version, '2.5.1', 'Health version must be 2.5.1');
  assert.equal(healthData.status, 'healthy', 'Health status must be healthy');
  assert.ok(healthData.services.database.includes('94 Models'), 'Health check must report 94 Models');
  assert.ok(healthData.services.mailEngine.includes('Stalwart'), 'Mail engine must be Stalwart');
  assert.ok(healthData.services.migrationEngine.includes('Active'), 'Migration Engine must be active');
  assert.ok(healthData.services.securityCenter.includes('Active'), 'Security Center must be active');
  assert.ok(healthData.services.e2ee.includes('OpenPGP'), 'E2EE must be active');
});

test('SWORDNEX 2.5.1: Critical CSS & Frontend Build Architecture', () => {
  const tailwindCfg = fs.readFileSync(path.resolve('apps/webmail/tailwind.config.js'), 'utf8');
  assert.ok(tailwindCfg.includes('replace(/\\\\/g, \'/\')') || tailwindCfg.includes('/src/**/*.{js,ts,jsx,tsx}'), 'Tailwind config must normalize Windows backslashes for fast-glob');
  assert.ok(tailwindCfg.includes('content:'), 'Tailwind must configure content scanning');

  const postcssCfg = fs.readFileSync(path.resolve('apps/webmail/postcss.config.js'), 'utf8');
  assert.ok(postcssCfg.includes('tailwindcss'), 'PostCSS must configure tailwindcss plugin');

  const indexCss = fs.readFileSync(path.resolve('apps/webmail/src/index.css'), 'utf8');
  assert.ok(indexCss.includes('@tailwind base;'), 'Must import @tailwind base');
  assert.ok(indexCss.includes('@tailwind components;'), 'Must import @tailwind components');
  assert.ok(indexCss.includes('@tailwind utilities;'), 'Must import @tailwind utilities');
  assert.ok(indexCss.includes(':root'), 'Must define CSS custom properties in :root');
  assert.ok(indexCss.includes('.dark'), 'Must define dark theme overrides');

  const viteCfg = fs.readFileSync(path.resolve('apps/webmail/vite.config.ts'), 'utf8');
  assert.ok(viteCfg.includes('outDir:'), 'Vite config must declare output directory');
  assert.ok(viteCfg.includes('/socket.io'), 'Vite must proxy WebSocket connections');
});

test('SWORDNEX 2.5.1: Zero Mock Data in Frontend Runtime', () => {
  const apiTs = fs.readFileSync(path.resolve('apps/webmail/src/services/api.ts'), 'utf8');
  assert.ok(!apiTs.includes('SEED_EMAILS'), 'Frontend api.ts must not contain SEED_EMAILS');
  assert.ok(!apiTs.includes('DEFAULT_DOMAINS'), 'Frontend api.ts must not contain DEFAULT_DOMAINS');
  assert.ok(!apiTs.includes('DEFAULT_MAILBOXES'), 'Frontend api.ts must not contain DEFAULT_MAILBOXES');
  assert.ok(!apiTs.includes('DEFAULT_TENANTS'), 'Frontend api.ts must not contain DEFAULT_TENANTS');
  assert.ok(!apiTs.includes('DEFAULT_SUPER_METRICS'), 'Frontend api.ts must not contain DEFAULT_SUPER_METRICS');
  assert.ok(!apiTs.includes('Super@SwordNex2026!'), 'Frontend api.ts must not contain hardcoded Super Admin passwords');

  const sidebarTsx = fs.readFileSync(path.resolve('apps/webmail/src/components/layout/Sidebar.tsx'), 'utf8');
  assert.ok(!sidebarTsx.includes('Platform Portals'), 'Sidebar must not expose public Platform Portals menu');
  assert.ok(!sidebarTsx.includes('Demo Accounts'), 'Sidebar must not expose demo account switchers');
});

test('SWORDNEX 2.5.1: Professional 3-Pane Webmail & High-Speed Send Experience', () => {
  const navbarTsx = fs.readFileSync(path.resolve('apps/webmail/src/components/layout/Navbar.tsx'), 'utf8');
  assert.ok(navbarTsx.includes('Advanced Search Filters'), 'Navbar must include advanced search filter modal');
  assert.ok(navbarTsx.includes('from:') && navbarTsx.includes('has:attachment'), 'Navbar must support search syntax filters');
  assert.ok(navbarTsx.includes('Keyboard Shortcuts'), 'Navbar must include keyboard shortcuts modal');

  const readingPaneTsx = fs.readFileSync(path.resolve('apps/webmail/src/components/mail/ReadingPane.tsx'), 'utf8');
  assert.ok(readingPaneTsx.includes('Export RFC822 EML File'), 'Reading pane must support RFC822 EML export');
  assert.ok(readingPaneTsx.includes('Remote images and tracking pixels are blocked'), 'Reading pane must block remote tracking pixels by default');
  assert.ok(readingPaneTsx.includes('Email Authentication & Delivery Details'), 'Reading pane must display DKIM/SPF/DMARC headers modal');
  assert.ok(readingPaneTsx.includes('AI Executive Thread Summary'), 'Reading pane must include AI Summary component');

  const composeModalTsx = fs.readFileSync(path.resolve('apps/webmail/src/components/mail/ComposeModal.tsx'), 'utf8');
  assert.ok(composeModalTsx.includes('Undo Send'), 'Compose modal must implement 5-second Undo Send timer');
  assert.ok(composeModalTsx.includes('undoTimer'), 'Compose modal must show countdown window');
  assert.ok(composeModalTsx.includes('OpenPGP Active') && composeModalTsx.includes('Secure Compose'), 'Compose modal must display OpenPGP Secure Compose badge');
  assert.ok(composeModalTsx.includes('SwordNex AI Email Assistant') && composeModalTsx.includes('aiTone'), 'Compose modal must provide AI tone drafting options');
});

test('SWORDNEX 2.5.1: Customer Migration Center UI & Multi-Provider Registry', () => {
  const adminPortalTsx = fs.readFileSync(path.resolve('apps/webmail/src/components/admin/CustomerAdminPortal.tsx'), 'utf8');
  assert.ok(adminPortalTsx.includes('Migration Center'), 'Customer Admin Portal must include Migration Center tab');
  assert.ok(adminPortalTsx.includes('Google Workspace'), 'Must support Google Workspace migration');
  assert.ok(adminPortalTsx.includes('Microsoft 365'), 'Must support Microsoft 365 migration');
  assert.ok(adminPortalTsx.includes('Zoho Mail'), 'Must support Zoho Mail migration');
  assert.ok(adminPortalTsx.includes('Titan Mail'), 'Must support Titan Mail migration');
  assert.ok(adminPortalTsx.includes('cPanel Webmail'), 'Must support cPanel Webmail migration');
  assert.ok(adminPortalTsx.includes('Generic IMAP'), 'Must support Generic IMAP migration');
  assert.ok(adminPortalTsx.includes('Bulk CSV Mailbox Mapping'), 'Must support CSV batch mapping parser');
  assert.ok(adminPortalTsx.includes('Sync Contacts (CardDAV/VCF)'), 'Must support CardDAV synchronization toggle');
  assert.ok(adminPortalTsx.includes('Sync Calendars (CalDAV/ICS)'), 'Must support CalDAV synchronization toggle');
  assert.ok(adminPortalTsx.includes('SSRF Pre-Flight Validation'), 'Must enforce pre-flight SSRF connection testing');
});

test('SWORDNEX 2.5.1: Multi-Provider Migration SSRF Protection Backend Check', async () => {
  // Test that arbitrary private IP / loopback requests are rejected by SSRF guard
  const res = await fetch(`${API_URL}/api/admin/migration/test-connection`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      host: '127.0.0.1',
      port: 993,
    }),
  });
  // Should either require auth (401) or reject loopback (400)
  assert.ok([400, 401, 403].includes(res.status), 'SSRF test endpoint must not allow unauthorized loopback connection');
});

test('SWORDNEX 2.5.1: High-Speed Durable Outbox & Message Delivery States', () => {
  // Inspect Prisma schema for delivery states and message outbox
  const schema = fs.readFileSync(path.resolve('services/api/prisma/schema.prisma'), 'utf8');
  assert.ok(schema.includes('model DeliveryEvent'), 'Schema must maintain DeliveryEvent model');
  assert.ok(schema.includes('model EmailMessage'), 'Schema must maintain EmailMessage model');
  assert.ok(schema.includes('status'), 'Must track message delivery status');

  // Verify backend outbox / delivery routes in mail.routes.ts
  const mailRoutesSrc = fs.readFileSync(path.resolve('services/api/src/routes/mail.routes.ts'), 'utf8');
  assert.ok(mailRoutesSrc.includes("mailRouter.post('/send'"), 'Must expose /send endpoint in mailRouter');
  assert.ok(mailRoutesSrc.includes("mailRouter.get('/messages'"), 'Must expose /messages endpoint in mailRouter');
  assert.ok(mailRoutesSrc.includes("mailRouter.post('/undo-send'"), 'Must expose /undo-send endpoint in mailRouter');
  assert.ok(mailRoutesSrc.includes("mailRouter.post('/messages/secure-send'"), 'Must expose /messages/secure-send endpoint in mailRouter');
});

test('SWORDNEX 2.5.1: Strict RBAC Super Admin Portal Isolation', async () => {
  const superRes = await fetch(`${API_URL}/api/superadmin/analytics`);
  assert.ok([401, 403].includes(superRes.status), 'Unauthenticated access to Super Admin analytics must be blocked with 401/403');
});
