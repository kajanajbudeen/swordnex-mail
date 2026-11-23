/**
 * SWORDNEX MAIL — API ENTRYPOINT
 * SwordNex Technologies Private Limited
 */

import { createSwordNexApiServer } from './server.js';

const { server, port } = createSwordNexApiServer();

server.listen(port, () => {
  console.log(`
=============================================================
  SWORDNEX MAIL — PRODUCTION REST API GATEWAY
  Company: SwordNex Technologies Private Limited
  Status:  ONLINE & LISTENING ON PORT ${port}
  Base URL: http://localhost:${port}
=============================================================
  Core Endpoints:
  - GET  /                           Welcome & Discovery API
  - GET  /health                     System Health & Dependencies
  - GET  /api/v1/plans               Commercial Subscription Plans
  - POST /api/v1/auth/register       Register Tenant Company & Admin
  - POST /api/v1/auth/login          Authenticate User & Issue JWT
  - POST /api/v1/domains/verify-dns  Live MX/SPF/DKIM/DMARC Resolution
  - POST /api/v1/dkim/generate       Generate 2048-bit RSA DKIM Keys
  - GET  /api/v1/mailboxes           List Mailboxes (Multi-Tenant RLS)
  - POST /api/v1/mailboxes           Provision Mailbox
=============================================================
`);
});

process.on('SIGTERM', () => {
  console.log('Received SIGTERM, gracefully shutting down SwordNex Mail API...');
  server.close(() => {
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('Received SIGINT, gracefully shutting down SwordNex Mail API...');
  server.close(() => {
    process.exit(0);
  });
});
