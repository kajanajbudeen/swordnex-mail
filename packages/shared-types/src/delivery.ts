export enum DeliveryDirection {
  INBOUND = 'inbound',
  OUTBOUND = 'outbound',
}

export enum DeliveryStatus {
  DELIVERED = 'delivered',
  QUEUED = 'queued',
  BOUNCED = 'bounced',
  REJECTED = 'rejected',
  DEFERRED = 'deferred',
}

export interface IMailDeliveryEvent {
  id: string;
  tenantId: string;
  mailboxId?: string;
  messageId: string;
  direction: DeliveryDirection;
  senderAddress: string;
  recipientAddress: string;
  subjectPreview?: string;
  status: DeliveryStatus;
  bounceCode?: string;
  bounceReason?: string;
  clientIp?: string;
  tlsVersion?: string;
  createdAt: Date;
}

export interface IMailQueueMetrics {
  id: string;
  snapshotTime: Date;
  queuedCount: number;
  deferredCount: number;
  bouncedLastHour: number;
  deliveredLastHour: number;
}
