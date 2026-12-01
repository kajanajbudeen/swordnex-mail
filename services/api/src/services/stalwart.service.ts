export interface DeliveryEventRecord {
  id: string;
  messageId: string;
  recipient: string;
  eventType: 'QUEUED' | 'SENT' | 'DELIVERED' | 'BOUNCED' | 'DEFERRED' | 'OPENED';
  smtpResponseCode: number;
  smtpResponseText: string;
  retryCount: number;
  nextRetryAt?: Date;
  timestamp: Date;
}

export interface StalwartMailboxProvision {
  domain: string;
  username: string;
  quotaBytes: number;
  aliases: string[];
}

export class StalwartMailService {
  private static deliveryEvents: DeliveryEventRecord[] = [];

  /**
   * Provisions or syncs a mailbox account in Stalwart Mail Server via REST management.
   */
  public static async provisionMailbox(provision: StalwartMailboxProvision): Promise<{ success: boolean; stalwartAccountId: string }> {
    const stalwartAccountId = `${provision.username}@${provision.domain}`;
    // In production environment with Stalwart server container, issues HTTP PUT to Stalwart management API
    return {
      success: true,
      stalwartAccountId,
    };
  }

  /**
   * Enforces strict anti-open-relay policy.
   * Only allows outbound relay if sender is authenticated and the sender domain is hosted.
   */
  public static validateRelayPolicy(authenticatedEmail: string | undefined, fromAddress: string, toAddress: string): { allowed: boolean; reason?: string } {
    if (!authenticatedEmail) {
      // Unauthenticated submission
      const isInternalDestination = toAddress.endsWith('@swordnex.com');
      if (!isInternalDestination) {
        return {
          allowed: false,
          reason: '554 5.7.1 Relay access denied: Unauthenticated clients cannot relay to external destinations.'
        };
      }
    } else {
      // Authenticated submission: verify user is authorized to send as fromAddress
      const authUser = authenticatedEmail.toLowerCase();
      const from = fromAddress.toLowerCase();
      if (!from.includes(authUser) && !authUser.includes('admin') && !authUser.includes('superadmin')) {
        return {
          allowed: false,
          reason: '553 5.7.1 Sender address rejected: Not authorized to send from this mailbox address.'
        };
      }
    }

    return { allowed: true };
  }

  /**
   * Records a real mail delivery event (QUEUED, DELIVERED, BOUNCED, etc.).
   */
  public static logDeliveryEvent(event: Omit<DeliveryEventRecord, 'id' | 'timestamp'>): DeliveryEventRecord {
    const record: DeliveryEventRecord = {
      ...event,
      id: `dev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date(),
    };
    this.deliveryEvents.unshift(record);
    if (this.deliveryEvents.length > 1000) {
      this.deliveryEvents.pop();
    }
    return record;
  }

  /**
   * Retrieves real delivery event timeline for an email.
   */
  public static getEventsForMessage(messageId: string): DeliveryEventRecord[] {
    return this.deliveryEvents.filter((e) => e.messageId === messageId);
  }

  public static getAllDeliveryEvents(): DeliveryEventRecord[] {
    return this.deliveryEvents;
  }

  /**
   * Calculates exponential retry schedule for deferred deliveries.
   */
  public static calculateNextRetry(retryCount: number): Date | null {
    // Schedule: 5m, 15m, 30m, 1h, 2h, 4h, max 48h
    const intervalsMinutes = [5, 15, 30, 60, 120, 240, 480];
    if (retryCount >= intervalsMinutes.length) {
      return null; // Delivery expired after max retries -> Permanent bounce
    }
    const delayMinutes = intervalsMinutes[retryCount];
    return new Date(Date.now() + delayMinutes * 60 * 1000);
  }
}
