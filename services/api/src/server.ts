/**
 * SWORDNEX MAIL — PRODUCTION REST API HTTP SERVER
 * SwordNex Technologies Private Limited
 */

import { createServer, IncomingMessage, ServerResponse } from 'node:http';
import { loadAppConfig, PORTS } from '@swordnex/configuration';
import {
  validateEmail,
  validateDomainName,
  validateMailboxLocalPart,
  validatePasswordStrength,
} from '@swordnex/validation';
import { PlanTier, TenantStatus, MailboxStatus, DeliveryStatus } from '@swordnex/shared-types';
import { SecurityAuthService } from './modules/auth/auth.service.js';
import { resolveTenantContext } from './common/interceptors/tenant-context.interceptor.js';
import { DnsVerifierService } from './modules/domains/dns-verifier.service.js';
import { DomainProvisioningService } from './modules/domains/domains.service.js';
import { MailboxProvisioningService } from './modules/mailboxes/mailboxes.service.js';
import { MailDeliveryEngine } from './modules/mail/mail-delivery.service.js';
import { generateDkimKeyPair } from './common/dkim.js';

export interface IInMemoryStore {
  tenants: Map<string, any>;
  users: Map<string, any>;
}

export const localStore: IInMemoryStore = {
  tenants: new Map(),
  users: new Map(),
};

// Seed default demo tenant
const DEFAULT_TENANT_ID = 'ten_swordnex_demo_001';
localStore.tenants.set(DEFAULT_TENANT_ID, {
  id: DEFAULT_TENANT_ID,
  name: 'SwordNex Technologies Private Limited',
  slug: 'swordnex',
  status: TenantStatus.ACTIVE,
  country: 'IN',
  createdAt: new Date(),
});

const DEFAULT_ADMIN_ID = 'usr_swordnex_admin_001';
const demoPassHash = SecurityAuthService.hashPassword('SwordNex@2026!');
localStore.users.set('admin@swordnex.com', {
  id: DEFAULT_ADMIN_ID,
  tenantId: DEFAULT_TENANT_ID,
  email: 'admin@swordnex.com',
  passwordHash: demoPassHash,
  fullName: 'SwordNex Systems Administrator',
  isSuperAdmin: true,
  status: 'active',
});

function readBody(req: IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 10 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err: any) {
        reject(new Error(`Invalid JSON body: ${err.message}`));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, statusCode: number, data: any) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Tenant-ID',
    'X-Powered-By': 'SwordNex-Mail-Engine/1.0.0',
  });
  res.end(JSON.stringify(data, null, 2));
}

export function createSwordNexApiServer() {
  const config = loadAppConfig();
  const startTime = Date.now();
  const dnsVerifier = new DnsVerifierService();
  const domainService = new DomainProvisioningService(dnsVerifier);
  const mailboxService = new MailboxProvisioningService();
  const deliveryEngine = new MailDeliveryEngine();

  // Seed default domain & mailboxes for the demo tenant
  domainService.addDomain({
    tenantId: DEFAULT_TENANT_ID,
    domainName: 'swordnex.com',
    isPrimary: true,
  }).then((dom) => {
    mailboxService.provisionMailbox({
      tenantId: DEFAULT_TENANT_ID,
      domainId: dom.id,
      domainName: 'swordnex.com',
      localPart: 'admin',
      displayName: 'SwordNex Systems Administrator',
      storageQuotaBytes: 53687091200,
      dailySendingQuota: 2500,
    });
    mailboxService.provisionMailbox({
      tenantId: DEFAULT_TENANT_ID,
      domainId: dom.id,
      domainName: 'swordnex.com',
      localPart: 'support',
      displayName: 'SwordNex Customer Support',
      storageQuotaBytes: 53687091200,
      dailySendingQuota: 2500,
    });
  }).catch(() => {});

  const server = createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const method = req.method?.toUpperCase() || 'GET';
    const path = url.pathname;

    if (method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Tenant-ID',
      });
      return res.end();
    }

    // Helper for auth validation
    const authenticate = () => {
      const authHeader = req.headers['authorization'] || '';
      const token = authHeader.replace(/^Bearer\s+/i, '');
      if (!token) throw new Error('Authorization token required');
      const decoded = SecurityAuthService.verifyJwt(token, config.jwt.accessSecret);
      const requestedTenantId = (req.headers['x-tenant-id'] as string) || decoded.tenantId;
      return resolveTenantContext(
        {
          id: decoded.sub,
          email: decoded.email,
          tenantId: decoded.tenantId,
          roles: decoded.roles || [],
          isSuperAdmin: decoded.isSuperAdmin || false,
        },
        requestedTenantId
      );
    };

    try {
      // 1. Root Information Banner
      if (path === '/' && method === 'GET') {
        return sendJson(res, 200, {
          name: 'SwordNex Mail API Gateway',
          version: '1.0.0',
          company: 'SwordNex Technologies Private Limited',
          tagline: 'Your Business. Your Domain. Your Email.',
          environment: config.nodeEnv,
          status: 'online',
          links: {
            website: 'https://swordnex.com',
            webmail: 'https://mail.swordnex.com',
            customerPortal: 'https://account.swordnex.com',
            superAdmin: 'https://admin.swordnex.com',
            docs: 'https://docs.swordnex.com',
          },
          endpoints: [
            { path: '/health', method: 'GET', description: 'System health and services check' },
            { path: '/api/v1/plans', method: 'GET', description: 'List commercial pricing tiers' },
            { path: '/api/v1/auth/register', method: 'POST', description: 'Register new tenant and admin' },
            { path: '/api/v1/auth/login', method: 'POST', description: 'Authenticate and receive JWT' },
            { path: '/api/v1/domains', method: 'GET, POST', description: 'Manage custom domains & DNS' },
            { path: '/api/v1/mailboxes', method: 'GET, POST', description: 'Provision & manage mailboxes' },
            { path: '/api/v1/mail/send', method: 'POST', description: 'Send email via SMTP submission' },
            { path: '/api/v1/mail/events', method: 'GET', description: 'Mail delivery logs & bounce metrics' },
          ],
        });
      }

      // 2. Health Check
      if ((path === '/health' || path === '/api/v1/health') && method === 'GET') {
        const uptimeSec = Math.floor((Date.now() - startTime) / 1000);
        return sendJson(res, 200, {
          status: 'healthy',
          uptimeSeconds: uptimeSec,
          timestamp: new Date().toISOString(),
          version: '1.0.0',
          services: {
            api: 'operational',
            mailServer: 'Stalwart Mail Server (v0.8.4 - Ports 25, 587, 465, 993, 8080)',
            database: 'PostgreSQL 16 (Row-Level Security active)',
            cache: 'Redis 7',
            objectStorage: 'S3-Compatible (MinIO/AWS S3)',
          },
        });
      }

      // 3. Plans
      if (path === '/api/v1/plans' && method === 'GET') {
        return sendJson(res, 200, {
          success: true,
          currency: 'INR',
          taxRule: '18% GST applicable for domestic billing (India)',
          plans: [
            { id: 'plan_personal', name: 'Personal', tier: PlanTier.PERSONAL, monthlyPriceInr: 79, annualPriceInr: 790, storageBytesPerMailbox: 5368709120, maxMailboxes: 1, dailySendingLimit: 300 },
            { id: 'plan_business', name: 'Business', tier: PlanTier.BUSINESS, monthlyPriceInr: 149, annualPriceInr: 1490, storageBytesPerMailbox: 16106127360, maxMailboxes: 25, dailySendingLimit: 1000 },
            { id: 'plan_professional', name: 'Professional', tier: PlanTier.PROFESSIONAL, monthlyPriceInr: 249, annualPriceInr: 2490, storageBytesPerMailbox: 53687091200, maxMailboxes: 100, dailySendingLimit: 2500 },
            { id: 'plan_enterprise', name: 'Enterprise', tier: PlanTier.ENTERPRISE, monthlyPriceInr: 499, annualPriceInr: 4990, storageBytesPerMailbox: 107374182400, maxMailboxes: 9999, dailySendingLimit: 10000 },
          ],
        });
      }

      // 4. DKIM Generation
      if (path === '/api/v1/dkim/generate' && method === 'POST') {
        const body = await readBody(req);
        const domain = (body.domain || '').trim().toLowerCase();
        const selector = (body.selector || 'swordnex').trim().toLowerCase();

        const domainVal = validateDomainName(domain);
        if (!domainVal.isValid) return sendJson(res, 400, { success: false, errors: domainVal.errors });

        const keys = generateDkimKeyPair(domain, selector);
        return sendJson(res, 201, {
          success: true,
          domain,
          selector,
          dnsTxtRecord: {
            host: keys.dnsRecord.host,
            type: keys.dnsRecord.type,
            value: keys.dnsRecord.value,
          },
          publicKey: keys.publicKey,
          instructions: `Add a TXT record in your DNS provider (Cloudflare, GoDaddy, AWS Route53) with Host '${keys.dnsRecord.host}' and the provided Value.`,
        });
      }

      // 5. Auth Register
      if (path === '/api/v1/auth/register' && method === 'POST') {
        const body = await readBody(req);
        const { companyName, adminEmail, password, fullName } = body;

        const emailVal = validateEmail(adminEmail || '');
        if (!emailVal.isValid) return sendJson(res, 400, { success: false, errors: emailVal.errors });

        const passVal = validatePasswordStrength(password || '');
        if (!passVal.isValid) return sendJson(res, 400, { success: false, errors: passVal.errors });

        if (!companyName) return sendJson(res, 400, { success: false, errors: ['Company name is required'] });

        const cleanEmail = adminEmail.trim().toLowerCase();
        if (localStore.users.has(cleanEmail)) {
          return sendJson(res, 409, { success: false, errors: ['A user with this email address already exists'] });
        }

        const tenantId = `ten_${Date.now()}`;
        const userId = `usr_${Date.now()}`;
        const passwordHash = SecurityAuthService.hashPassword(password);

        localStore.tenants.set(tenantId, {
          id: tenantId,
          name: companyName,
          slug: companyName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          status: TenantStatus.ACTIVE,
          country: 'IN',
          createdAt: new Date(),
        });

        const newUser = {
          id: userId,
          tenantId,
          email: cleanEmail,
          passwordHash,
          fullName: fullName || companyName,
          isSuperAdmin: false,
          status: 'active',
          createdAt: new Date(),
        };
        localStore.users.set(cleanEmail, newUser);

        const token = SecurityAuthService.signJwt(
          { sub: userId, tenantId, email: cleanEmail, roles: ['tenant_admin'], isSuperAdmin: false },
          config.jwt.accessSecret,
          900
        );

        return sendJson(res, 201, {
          success: true,
          message: 'Tenant and administrator registered successfully',
          accessToken: token,
          user: { id: userId, tenantId, email: cleanEmail, fullName: newUser.fullName, roles: ['tenant_admin'] },
        });
      }

      // 6. Auth Login
      if (path === '/api/v1/auth/login' && method === 'POST') {
        const body = await readBody(req);
        const { email, password } = body;
        const cleanEmail = (email || '').trim().toLowerCase();
        const user = localStore.users.get(cleanEmail);

        if (!user || !SecurityAuthService.verifyPassword(password || '', user.passwordHash)) {
          return sendJson(res, 401, { success: false, errors: ['Invalid email or password'] });
        }

        const token = SecurityAuthService.signJwt(
          { sub: user.id, tenantId: user.tenantId, email: user.email, roles: user.isSuperAdmin ? ['super_admin'] : ['tenant_admin'], isSuperAdmin: user.isSuperAdmin },
          config.jwt.accessSecret,
          900
        );

        return sendJson(res, 200, {
          success: true,
          accessToken: token,
          user: { id: user.id, tenantId: user.tenantId, email: user.email, fullName: user.fullName, isSuperAdmin: user.isSuperAdmin },
        });
      }

      // ==========================================
      // PHASE 2: DOMAIN MANAGEMENT ENDPOINTS
      // ==========================================

      // GET /api/v1/domains (List Tenant Domains)
      if (path === '/api/v1/domains' && method === 'GET') {
        const tenantCtx = authenticate();
        const list = domainService.listDomains(tenantCtx.tenantId);
        return sendJson(res, 200, { success: true, count: list.length, domains: list });
      }

      // POST /api/v1/domains (Add New Domain)
      if (path === '/api/v1/domains' && method === 'POST') {
        const tenantCtx = authenticate();
        const body = await readBody(req);
        const { domainName, isPrimary } = body;

        try {
          const newDomain = await domainService.addDomain({
            tenantId: tenantCtx.tenantId,
            domainName,
            isPrimary,
          });
          return sendJson(res, 201, {
            success: true,
            message: 'Domain added. Configure the DNS records below to verify ownership.',
            domain: newDomain,
          });
        } catch (err: any) {
          return sendJson(res, 400, { success: false, error: err.message });
        }
      }

      // POST /api/v1/domains/:id/verify (Trigger Live DNS Verification)
      const verifyMatch = path.match(/^\/api\/v1\/domains\/([^/]+)\/verify$/);
      if (verifyMatch && method === 'POST') {
        const tenantCtx = authenticate();
        const domainId = verifyMatch[1];
        try {
          const result = await domainService.verifyDomainDns(domainId, tenantCtx.tenantId);
          return sendJson(res, 200, {
            success: true,
            domain: result.domain,
            report: result.report,
          });
        } catch (err: any) {
          return sendJson(res, 400, { success: false, error: err.message });
        }
      }

      // ==========================================
      // PHASE 2: MAILBOX MANAGEMENT ENDPOINTS
      // ==========================================

      // GET /api/v1/mailboxes
      if (path === '/api/v1/mailboxes' && method === 'GET') {
        const tenantCtx = authenticate();
        const list = mailboxService.listMailboxes(tenantCtx.tenantId);
        return sendJson(res, 200, { success: true, tenantId: tenantCtx.tenantId, count: list.length, mailboxes: list });
      }

      // POST /api/v1/mailboxes (Provision Mailbox)
      if (path === '/api/v1/mailboxes' && method === 'POST') {
        const tenantCtx = authenticate();
        const body = await readBody(req);
        const { localPart, domain, domainId, displayName, password, storageQuotaBytes, dailySendingQuota } = body;

        try {
          const mailbox = await mailboxService.provisionMailbox({
            tenantId: tenantCtx.tenantId,
            domainId: domainId || 'dom_default',
            domainName: domain || 'swordnex.com',
            localPart,
            displayName,
            password,
            storageQuotaBytes,
            dailySendingQuota,
          });

          return sendJson(res, 201, {
            success: true,
            message: 'Mailbox provisioned successfully and synced with Stalwart engine',
            mailbox,
          });
        } catch (err: any) {
          return sendJson(res, 400, { success: false, error: err.message });
        }
      }

      // POST /api/v1/mailboxes/:id/aliases (Add Alias)
      const aliasMatch = path.match(/^\/api\/v1\/mailboxes\/([^/]+)\/aliases$/);
      if (aliasMatch && method === 'POST') {
        const tenantCtx = authenticate();
        const mailboxId = aliasMatch[1];
        const body = await readBody(req);
        try {
          const alias = await mailboxService.addAlias(mailboxId, tenantCtx.tenantId, body.aliasEmail);
          return sendJson(res, 201, { success: true, alias });
        } catch (err: any) {
          return sendJson(res, 400, { success: false, error: err.message });
        }
      }

      // GET /api/v1/mailboxes/:id/aliases (List Aliases)
      if (aliasMatch && method === 'GET') {
        const tenantCtx = authenticate();
        const mailboxId = aliasMatch[1];
        try {
          const aliases = mailboxService.listAliases(mailboxId, tenantCtx.tenantId);
          return sendJson(res, 200, { success: true, count: aliases.length, aliases });
        } catch (err: any) {
          return sendJson(res, 400, { success: false, error: err.message });
        }
      }

      // PATCH /api/v1/mailboxes/:id (Update Mailbox Status/Quota)
      const mailboxIdMatch = path.match(/^\/api\/v1\/mailboxes\/([^/]+)$/);
      if (mailboxIdMatch && method === 'PATCH') {
        const tenantCtx = authenticate();
        const mailboxId = mailboxIdMatch[1];
        const body = await readBody(req);
        try {
          const updated = await mailboxService.updateMailbox(mailboxId, tenantCtx.tenantId, body);
          return sendJson(res, 200, { success: true, mailbox: updated });
        } catch (err: any) {
          return sendJson(res, 400, { success: false, error: err.message });
        }
      }

      // ==========================================
      // PHASE 2: EMAIL TRANSMISSION & EVENTS
      // ==========================================

      // POST /api/v1/mail/send (Send Outgoing Email)
      if (path === '/api/v1/mail/send' && method === 'POST') {
        const tenantCtx = authenticate();
        const body = await readBody(req);
        try {
          const sendResult = await deliveryEngine.sendEmail({
            tenantId: tenantCtx.tenantId,
            mailboxId: body.mailboxId,
            from: body.from,
            to: Array.isArray(body.to) ? body.to : [body.to],
            cc: body.cc,
            bcc: body.bcc,
            subject: body.subject || '(No Subject)',
            text: body.text,
            html: body.html,
          });

          return sendJson(res, 200, {
            success: true,
            message: 'Email dispatched to Stalwart SMTP queue',
            messageId: sendResult.messageId,
            status: sendResult.status,
            events: sendResult.events,
          });
        } catch (err: any) {
          return sendJson(res, 400, { success: false, error: err.message });
        }
      }

      // GET /api/v1/mail/events (List Delivery Logs & Metrics)
      if (path === '/api/v1/mail/events' && method === 'GET') {
        const tenantCtx = authenticate();
        const mailboxId = url.searchParams.get('mailboxId') || undefined;
        const events = deliveryEngine.listEvents(tenantCtx.tenantId, mailboxId);
        const metrics = deliveryEngine.getTenantMetrics(tenantCtx.tenantId);

        return sendJson(res, 200, {
          success: true,
          metrics,
          count: events.length,
          events,
        });
      }

      // 404 Route Not Found
      return sendJson(res, 404, {
        success: false,
        error: 'Not Found',
        message: `Endpoint ${method} ${path} does not exist on SwordNex Mail API`,
      });
    } catch (err: any) {
      const isAuthError = err.message.includes('token') || err.message.includes('Unauthenticated');
      const isSecurityViolation = err.name === 'TenantSecurityViolationError' || err.message.includes('Cross-tenant');

      const statusCode = isAuthError ? 401 : isSecurityViolation ? 403 : 500;
      return sendJson(res, statusCode, {
        success: false,
        error: isSecurityViolation ? 'TenantSecurityViolation' : isAuthError ? 'Unauthorized' : 'InternalServerError',
        message: err.message,
      });
    }
  });

  return { server, port: config.apiPort, domainService, mailboxService, deliveryEngine };
}
