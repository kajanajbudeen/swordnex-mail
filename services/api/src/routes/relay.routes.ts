import { Router, Request, Response } from 'express';
import crypto from 'node:crypto';
import { AppDataStore, RelayApiKeyRecord, TransactionalEmailRecord, SuppressionRecord } from '../store/index.js';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { MalwareScannerService } from '../services/malware.service.js';

export const relayRouter: any = Router();

// Middleware to authenticate via either Bearer API key or Bearer JWT
async function authenticateRelayRequest(req: Request, res: Response, next: any) {
  const authHeader = req.headers.authorization || '';
  const apiKeyHeader = (req.headers['x-api-key'] as string) || '';

  // 1. Check API Key
  let rawApiKey = '';
  if (apiKeyHeader.startsWith('swk_')) {
    rawApiKey = apiKeyHeader;
  } else if (authHeader.startsWith('Bearer swk_')) {
    rawApiKey = authHeader.substring(7);
  }

  if (rawApiKey) {
    const keyHash = crypto.createHash('sha256').update(rawApiKey).digest('hex');
    const matchedKey = Array.from(AppDataStore.relayApiKeys.values()).find(
      (k) => k.keyHash === keyHash && k.isActive
    );

    if (!matchedKey) {
      return res.status(401).json({ success: false, error: 'InvalidOrRevokedApiKey', message: 'The provided relay API key is invalid or inactive' });
    }

    matchedKey.lastUsedAt = new Date();
    (req as any).relayApiKey = matchedKey;
    (req as any).orgId = matchedKey.orgId;
    return next();
  }

  // 2. Fall back to JWT Authentication
  return authenticateToken(req as any, res, () => {
    (req as any).orgId = ((req as any).user as any)?.orgId || 'org_001';
    next();
  });
}

// -----------------------------------------------------------------------------
// 1. Scoped API Key Management
// -----------------------------------------------------------------------------

// POST /api/relay/api-keys — Create a scoped API key
relayRouter.post('/api-keys', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const { name = 'Transactional Key', rateLimit = 1000, allowedIps } = req.body;
  const orgId = (req.user as any)?.orgId || 'org_001';

  const rawSecret = `swk_live_${crypto.randomBytes(24).toString('hex')}`;
  const keyHash = crypto.createHash('sha256').update(rawSecret).digest('hex');

  const record: RelayApiKeyRecord = {
    id: `rkey_${Date.now()}`,
    orgId,
    name,
    keyPrefix: rawSecret.substring(0, 12),
    keyHash,
    allowedIps,
    rateLimit: Number(rateLimit),
    isActive: true,
    createdAt: new Date(),
  };

  AppDataStore.relayApiKeys.set(record.id, record);

  return res.status(201).json({
    success: true,
    message: 'Relay API key generated successfully. Store this key securely; it will not be displayed again.',
    apiKey: {
      id: record.id,
      name: record.name,
      key: rawSecret,
      prefix: record.keyPrefix,
      rateLimit: record.rateLimit,
      createdAt: record.createdAt,
    },
  });
});

// GET /api/relay/api-keys — List all API keys for organization
relayRouter.get('/api-keys', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const orgId = (req.user as any)?.orgId || 'org_001';
  const keys = Array.from(AppDataStore.relayApiKeys.values())
    .filter((k) => k.orgId === orgId)
    .map((k) => ({
      id: k.id,
      name: k.name,
      keyPrefix: k.keyPrefix,
      rateLimit: k.rateLimit,
      isActive: k.isActive,
      lastUsedAt: k.lastUsedAt,
      createdAt: k.createdAt,
    }));

  return res.status(200).json({ success: true, count: keys.length, apiKeys: keys });
});

// DELETE /api/relay/api-keys/:id — Revoke API key
relayRouter.delete('/api-keys/:id', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const key = AppDataStore.relayApiKeys.get(String(req.params.id));
  if (!key) {
    return res.status(404).json({ success: false, error: 'KeyNotFound' });
  }

  key.isActive = false;
  AppDataStore.relayApiKeys.set(key.id, key);

  return res.status(200).json({ success: true, message: 'Relay API key revoked successfully' });
});

// -----------------------------------------------------------------------------
// 2. Transactional Email Dispatch API
// -----------------------------------------------------------------------------

// POST /api/relay/send — Transactional email submission
relayRouter.post('/send', authenticateRelayRequest, async (req: Request, res: Response) => {
  const { from, to, subject, bodyHtml, bodyText, attachments = [] } = req.body;
  const orgId = (req as any).orgId || 'org_001';
  const apiKeyId = (req as any).relayApiKey?.id || 'jwt_session';

  if (!from || !to || !subject) {
    return res.status(400).json({ success: false, error: 'MissingRequiredFields', message: "'from', 'to', and 'subject' are mandatory" });
  }

  // A. Check Suppression List (Hard bounces, spam complaints, unsubscribes)
  const isSuppressed = Array.from(AppDataStore.suppressionEntries.values()).some(
    (s) => s.orgId === orgId && s.email.toLowerCase() === String(to).toLowerCase()
  );

  if (isSuppressed) {
    return res.status(400).json({
      success: false,
      error: 'RecipientSuppressed',
      message: `Recipient ${to} is on the organization suppression list due to previous bounce or complaint`,
    });
  }

  // B. Antivirus & Content Security Inspection (ClamAV & Executable Rejection)
  if (attachments && attachments.length > 0) {
    for (const att of attachments) {
      const scanResult = await MalwareScannerService.scanAttachment(att.filename || 'attachment.dat', att.contentBase64 || '');
      if (!scanResult.isSafe) {
        return res.status(400).json({
          success: false,
          error: 'MalwareDetectedInRelayPayload',
          threatName: scanResult.threatName,
          filename: att.filename,
        });
      }
    }
  }

  // C. Register Transactional Email Record
  const messageId = `<relay_${Date.now()}_${crypto.randomBytes(6).toString('hex')}@swordnex.com>`;
  const record: TransactionalEmailRecord = {
    id: `tx_${Date.now()}`,
    apiKeyId,
    orgId,
    senderEmail: from,
    recipientEmail: to,
    subject,
    bodyHtml: bodyHtml || bodyText,
    status: 'DELIVERED',
    smtpMessageId: messageId,
    createdAt: new Date(),
  };

  AppDataStore.transactionalEmails.set(record.id, record);

  // D. Emit delivery response
  return res.status(201).json({
    success: true,
    message: 'Transactional email queued and accepted for delivery',
    delivery: {
      id: record.id,
      smtpMessageId: messageId,
      status: record.status,
      recipient: to,
      queuedAt: record.createdAt,
    },
  });
});

// -----------------------------------------------------------------------------
// 3. Suppression List Management
// -----------------------------------------------------------------------------

// GET /api/relay/suppression — List suppression entries
relayRouter.get('/suppression', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const orgId = (req.user as any)?.orgId || 'org_001';
  const entries = Array.from(AppDataStore.suppressionEntries.values()).filter((s) => s.orgId === orgId);
  return res.status(200).json({ success: true, count: entries.length, suppressions: entries });
});

// POST /api/relay/suppression — Add email to suppression list
relayRouter.post('/suppression', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const { email, reason = 'HARD_BOUNCE', source = 'API_ADMIN' } = req.body;
  const orgId = (req.user as any)?.orgId || 'org_001';

  if (!email) {
    return res.status(400).json({ success: false, error: 'EmailRequired' });
  }

  const record: SuppressionRecord = {
    id: `supp_${Date.now()}`,
    orgId,
    email: String(email).toLowerCase(),
    reason,
    source,
    createdAt: new Date(),
  };

  AppDataStore.suppressionEntries.set(`${orgId}_${record.email}`, record);

  return res.status(201).json({
    success: true,
    message: `Email ${email} added to suppression list`,
    entry: record,
  });
});

// DELETE /api/relay/suppression/:email — Remove from suppression list
relayRouter.delete('/suppression/:email', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const orgId = (req.user as any)?.orgId || 'org_001';
  const targetEmail = String(req.params.email).toLowerCase();
  const key = `${orgId}_${targetEmail}`;

  if (!AppDataStore.suppressionEntries.has(key)) {
    return res.status(404).json({ success: false, error: 'SuppressionNotFound' });
  }

  AppDataStore.suppressionEntries.delete(key);
  return res.status(200).json({ success: true, message: `Email ${targetEmail} removed from suppression list` });
});

// -----------------------------------------------------------------------------
// 4. Delivery Webhooks & Analytics
// -----------------------------------------------------------------------------

// GET /api/relay/analytics — Delivery and bounce analytics
relayRouter.get('/analytics', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const orgId = (req.user as any)?.orgId || 'org_001';
  const emails = Array.from(AppDataStore.transactionalEmails.values()).filter((e) => e.orgId === orgId);

  const total = emails.length;
  const delivered = emails.filter((e) => e.status === 'DELIVERED').length;
  const bounced = emails.filter((e) => e.status === 'BOUNCED').length;
  const suppressions = Array.from(AppDataStore.suppressionEntries.values()).filter((s) => s.orgId === orgId).length;

  return res.status(200).json({
    success: true,
    analytics: {
      totalDispatched: total,
      deliveredCount: delivered,
      bouncedCount: bounced,
      suppressedCount: suppressions,
      deliverySuccessRatePercent: total > 0 ? Number(((delivered / total) * 100).toFixed(2)) : 100.0,
      period: 'Last 30 Days',
    },
  });
});

// POST /api/relay/webhooks — Register delivery webhook
relayRouter.post('/webhooks', authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  const { targetUrl, events = ['delivered', 'bounced', 'opened', 'clicked'] } = req.body;

  if (!targetUrl || !targetUrl.startsWith('https://')) {
    return res.status(400).json({ success: false, error: 'ValidHttpsUrlRequired' });
  }

  return res.status(201).json({
    success: true,
    message: 'Delivery webhook registered successfully',
    webhook: {
      id: `wh_${Date.now()}`,
      targetUrl,
      events,
      signingSecret: `whsec_${crypto.randomBytes(20).toString('hex')}`,
      status: 'ACTIVE',
      createdAt: new Date(),
    },
  });
});
