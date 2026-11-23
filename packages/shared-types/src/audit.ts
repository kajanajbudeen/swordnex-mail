export enum AuditEventType {
  AUTH_LOGIN_SUCCESS = 'auth.login.success',
  AUTH_LOGIN_FAILURE = 'auth.login.failure',
  AUTH_MFA_ENABLED = 'auth.mfa.enabled',
  TENANT_CREATED = 'tenant.created',
  TENANT_SUSPENDED = 'tenant.suspended',
  DOMAIN_ADDED = 'domain.added',
  DOMAIN_VERIFIED = 'domain.verified',
  DOMAIN_REMOVED = 'domain.removed',
  MAILBOX_CREATED = 'mailbox.created',
  MAILBOX_SUSPENDED = 'mailbox.suspended',
  MAILBOX_PASSWORD_RESET = 'mailbox.password_reset',
  SUBSCRIPTION_UPGRADED = 'subscription.upgraded',
  SUBSCRIPTION_CANCELLED = 'subscription.cancelled',
  PAYMENT_PROCESSED = 'payment.processed',
  ADMIN_BREAK_GLASS = 'admin.break_glass',
}

export interface IAuditLog {
  id: string;
  tenantId?: string;
  userId?: string;
  action: AuditEventType | string;
  resourceType: string;
  resourceId?: string;
  ipAddress: string;
  userAgent?: string;
  details?: Record<string, any>;
  createdAt: Date;
}
