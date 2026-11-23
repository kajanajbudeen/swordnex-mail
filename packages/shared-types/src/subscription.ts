export enum PlanTier {
  PERSONAL = 'personal',
  BUSINESS = 'business',
  PROFESSIONAL = 'professional',
  ENTERPRISE = 'enterprise',
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  PAST_DUE = 'past_due',
  CANCELLED = 'cancelled',
  INCOMPLETE = 'incomplete',
  TRIALING = 'trialing',
}

export enum BillingCycle {
  MONTHLY = 'monthly',
  ANNUAL = 'annual',
}

export interface IPlan {
  id: string;
  name: string;
  description: string;
  tier: PlanTier;
  monthlyPriceInr: number;
  annualPriceInr: number;
  monthlyPriceUsd: number;
  annualPriceUsd: number;
  defaultStorageBytesPerMailbox: number;
  maxMailboxesAllowed: number;
  dailySendingLimitPerMailbox: number;
  customDomainsAllowed: number;
  hasCustomBranding: boolean;
  hasPrioritySupport: boolean;
  isActive: boolean;
}

export interface ISubscription {
  id: string;
  tenantId: string;
  planId: string;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  currency: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  paymentProvider: 'razorpay' | 'stripe' | 'manual';
  providerSubscriptionId?: string;
  providerCustomerId?: string;
}

export interface IInvoice {
  id: string;
  tenantId: string;
  subscriptionId?: string;
  invoiceNumber: string;
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  currency: string;
  status: 'draft' | 'open' | 'paid' | 'uncollectible' | 'void';
  dueDate: Date;
  paidAt?: Date;
  pdfUrl?: string;
  createdAt: Date;
}
