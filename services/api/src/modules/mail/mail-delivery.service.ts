/**
 * SWORDNEX MAIL — EMAIL TRANSMISSION & DELIVERY EVENT SERVICE
 * SwordNex Technologies Private Limited
 */

import { randomUUID } from 'node:crypto';
import {
  DeliveryDirection,
  DeliveryStatus,
  IMailDeliveryEvent,
} from '@swordnex/shared-types';
import { validateEmail } from '@swordnex/validation';

export interface ISendEmailRequest {
  tenantId: string;
  mailboxId?: string;
  from: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  text?: string;
  html?: string;
  attachments?: Array<{
    filename: string;
    contentType: string;
    sizeBytes: number;
    s3Key?: string;
  }>;
}

export interface ISendEmailResult {
  success: boolean;
  messageId: string;
  status: DeliveryStatus;
  events: IMailDeliveryEvent[];
  error?: string;
}

export class MailDeliveryEngine {
  private readonly events: IMailDeliveryEvent[] = [];

  /**
   * Process an outgoing email submission
   */
  async sendEmail(req: ISendEmailRequest): Promise<ISendEmailResult> {
    const fromVal = validateEmail(req.from);
    if (!fromVal.isValid) {
      throw new Error(`Invalid sender address: ${fromVal.errors.join(', ')}`);
    }

    if (!req.to || req.to.length === 0) {
      throw new Error('At least one recipient (To) address is required');
    }

    for (const recipient of req.to) {
      const toVal = validateEmail(recipient);
      if (!toVal.isValid) {
        throw new Error(`Invalid recipient '${recipient}': ${toVal.errors.join(', ')}`);
      }
    }

    const messageId = `<${Date.now()}.${randomUUID()}@swordnex.com>`;
    const createdEvents: IMailDeliveryEvent[] = [];

    // Record delivery attempt for each recipient
    for (const recipient of req.to) {
      const isInternalRecipient = recipient.toLowerCase().endsWith('@swordnex.com');

      // Internal delivers immediately; external queues for SMTP MX delivery
      const status = isInternalRecipient ? DeliveryStatus.DELIVERED : DeliveryStatus.QUEUED;

      const event: IMailDeliveryEvent = {
        id: `mde_${randomUUID()}`,
        tenantId: req.tenantId,
        mailboxId: req.mailboxId,
        messageId,
        direction: DeliveryDirection.OUTBOUND,
        senderAddress: req.from.trim().toLowerCase(),
        recipientAddress: recipient.trim().toLowerCase(),
        subjectPreview: req.subject.slice(0, 100),
        status,
        tlsVersion: 'TLSv1.3',
        createdAt: new Date(),
      };

      this.events.push(event);
      createdEvents.push(event);
    }

    return {
      success: true,
      messageId,
      status: DeliveryStatus.QUEUED,
      events: createdEvents,
    };
  }

  /**
   * Ingest an inbound email delivery event from Stalwart or Postfix
   */
  recordInboundEvent(event: Omit<IMailDeliveryEvent, 'id' | 'createdAt'>): IMailDeliveryEvent {
    const fullEvent: IMailDeliveryEvent = {
      ...event,
      id: `mde_${randomUUID()}`,
      createdAt: new Date(),
    };
    this.events.push(fullEvent);
    return fullEvent;
  }

  /**
   * Update delivery status (e.g., bounced, delivered, rejected)
   */
  updateEventStatus(
    messageId: string,
    recipient: string,
    status: DeliveryStatus,
    bounceReason?: string,
    bounceCode?: string
  ): boolean {
    const match = this.events.find(
      (e) => e.messageId === messageId && e.recipientAddress.toLowerCase() === recipient.toLowerCase()
    );
    if (!match) return false;

    match.status = status;
    if (bounceReason) match.bounceReason = bounceReason;
    if (bounceCode) match.bounceCode = bounceCode;
    return true;
  }

  /**
   * List delivery events for a tenant or mailbox
   */
  listEvents(tenantId: string, mailboxId?: string): IMailDeliveryEvent[] {
    return this.events
      .filter((e) => e.tenantId === tenantId && (!mailboxId || e.mailboxId === mailboxId))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  /**
   * Get delivery metrics and bounce rate
   */
  getTenantMetrics(tenantId: string) {
    const tenantEvents = this.events.filter((e) => e.tenantId === tenantId);
    const total = tenantEvents.length;
    const delivered = tenantEvents.filter((e) => e.status === DeliveryStatus.DELIVERED).length;
    const bounced = tenantEvents.filter((e) => e.status === DeliveryStatus.BOUNCED).length;
    const rejected = tenantEvents.filter((e) => e.status === DeliveryStatus.REJECTED).length;
    const queued = tenantEvents.filter((e) => e.status === DeliveryStatus.QUEUED).length;

    const bounceRatePercent = total > 0 ? ((bounced / total) * 100).toFixed(2) : '0.00';

    return {
      total,
      delivered,
      bounced,
      rejected,
      queued,
      bounceRatePercent: parseFloat(bounceRatePercent),
    };
  }
}
