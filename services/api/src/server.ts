import { createServer } from 'node:http';
import { app } from './app.js';
import { config } from './config/index.js';
import { AppDataStore } from './store/index.js';
import { SocketService } from './services/socket.service.js';

export async function createSwordNexApiServer(): Promise<{ server: any; app: any }> {
  await AppDataStore.initialize();
  const server = createServer(app);
  SocketService.initialize(server, config.cors.origin);
  return { server, app };
}

export async function bootstrap(): Promise<{ httpServer: any; app: any }> {
  // Initialize repository with seed data
  await AppDataStore.initialize();

  const httpServer = createServer(app);

  // Attach Socket.IO
  SocketService.initialize(httpServer, config.cors.origin);

  httpServer.listen(config.port, '0.0.0.0', 2048, () => {
    console.log(`
=============================================================
  SWORDNEX MAIL 2.5.0 — PRODUCTION REST API GATEWAY & WEBSOCKET
  Company:  SwordNex Technologies Private Limited
  Domain:   mail.swordnex.com
  Status:   ONLINE & LISTENING ON PORT ${config.port}
  Base URL: http://localhost:${config.port}
=============================================================
  Roles & Endpoints:
  - Super Admin:   /api/superadmin/*  (Zero-Trust Platform Control)
  - Domain Admin:  /api/admin/*       (Domain Scoped & Migration)
  - Webmail User:  /api/mail/*        (Email Client & E2EE)
  - Relay Engine:  /api/relay/*       (Transactional SMTP & API)
  - Auth:          /api/auth/*        (JWT + 2FA + Passkeys + Onboarding)
=============================================================
    `);
  });

  return { httpServer, app };
}

if (process.argv[1] && (process.argv[1].endsWith('server.js') || process.argv[1].endsWith('server.ts'))) {
  bootstrap().catch((err) => {
    console.error('Failed to start SwordNex API server:', err);
    process.exit(1);
  });
}
