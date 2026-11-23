/**
 * SWORDNEX MAIL — MAILBOX PROVISIONING & QUOTA SERVICE
 * SwordNex Technologies Private Limited
 */

import { randomUUID } from 'node:crypto';
import {
  MailboxStatus,
  IMailbox,
  IMailboxAlias,
  IMailboxForwarding,
  ICreateMailboxDto,
} from '@swordnex/shared-types';
import { validateMailboxLocalPart, validatePasswordStrength } from '@swordnex/validation';
import { StalwartClientService } from '../stalwart/stalwart.service.js';
import { SecurityAuthService } from '../auth/auth.service.js';

export interface IProvisionMailboxOptions extends ICreateMailboxDto {
  tenantId: string;
  domainName: string;
}

export class MailboxProvisioningService {
  private readonly mailboxes: Map<string, IMailbox> = new Map();
  private readonly aliases: Map<string, IMailboxAlias[]> = new Map(); // mailboxId -> aliases
  private readonly forwarding: Map<string, IMailboxForwarding[]> = new Map(); // mailboxId -> forwards
  private readonly stalwartClient?: StalwartClientService;

  constructor(stalwartClient?: StalwartClientService) {
    this.stalwartClient = stalwartClient;
  }

  /**
   * Provision a new mailbox for a tenant
   */
  async provisionMailbox(options: IProvisionMailboxOptions): Promise<IMailbox> {
    const localPartVal = validateMailboxLocalPart(options.localPart);
    if (!localPartVal.isValid) {
      throw new Error(`Invalid mailbox username: ${localPartVal.errors.join(', ')}`);
    }

    if (options.password) {
      const passVal = validatePasswordStrength(options.password);
      if (!passVal.isValid) {
        throw new Error(`Weak password: ${passVal.errors.join(', ')}`);
      }
    }

    const emailAddress = `${options.localPart.trim().toLowerCase()}@${options.domainName.trim().toLowerCase()}`;

    // Verify email uniqueness across all mailboxes
    for (const mbx of this.mailboxes.values()) {
      if (mbx.emailAddress === emailAddress) {
        throw new Error(`Mailbox '${emailAddress}' already exists`);
      }
    }

    const mailboxId = `mbx_${randomUUID()}`;
    const storageQuota = options.storageQuotaBytes || 16106127360; // 15 GB default
    const dailyQuota = options.dailySendingQuota || 1000;

    // Sync account with Stalwart Mail Server
    if (this.stalwartClient && options.password) {
      const provisionResult = await this.stalwartClient.createMailbox({
        accountName: emailAddress,
        secret: options.password,
        description: options.displayName,
        quotaBytes: storageQuota,
      });

      if (!provisionResult.success) {
        console.warn(`Stalwart sync warning for ${emailAddress}: ${provisionResult.error}`);
      }
    }

    const mailbox: IMailbox = {
      id: mailboxId,
      tenantId: options.tenantId,
      domainId: options.domainId,
      localPart: options.localPart.trim().toLowerCase(),
      emailAddress,
      displayName: options.displayName || options.localPart,
      status: MailboxStatus.ACTIVE,
      storageUsedBytes: 0,
      storageQuotaBytes: storageQuota,
      dailySendingQuota: dailyQuota,
      emailsSentToday: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.mailboxes.set(mailboxId, mailbox);
    this.aliases.set(mailboxId, []);
    this.forwarding.set(mailboxId, []);

    return mailbox;
  }

  /**
   * List mailboxes for a tenant
   */
  listMailboxes(tenantId: string): IMailbox[] {
    return Array.from(this.mailboxes.values()).filter((m) => m.tenantId === tenantId);
  }

  /**
   * Get mailbox by ID
   */
  getMailbox(mailboxId: string, tenantId: string): IMailbox {
    const mailbox = this.mailboxes.get(mailboxId);
    if (!mailbox || mailbox.tenantId !== tenantId) {
      throw new Error(`Mailbox not found or unauthorized access`);
    }
    return mailbox;
  }

  /**
   * Update mailbox status (suspend, reactivate) or quota
   */
  async updateMailbox(
    mailboxId: string,
    tenantId: string,
    updates: {
      displayName?: string;
      status?: MailboxStatus;
      storageQuotaBytes?: number;
      dailySendingQuota?: number;
    }
  ): Promise<IMailbox> {
    const mailbox = this.getMailbox(mailboxId, tenantId);

    if (updates.displayName) mailbox.displayName = updates.displayName;
    if (updates.storageQuotaBytes !== undefined) mailbox.storageQuotaBytes = updates.storageQuotaBytes;
    if (updates.dailySendingQuota !== undefined) mailbox.dailySendingQuota = updates.dailySendingQuota;
    if (updates.status) {
      mailbox.status = updates.status;
      if (this.stalwartClient) {
        await this.stalwartClient.updateMailboxStatus(
          mailbox.emailAddress,
          updates.status === MailboxStatus.ACTIVE ? 'active' : 'suspended'
        );
      }
    }

    mailbox.updatedAt = new Date();
    this.mailboxes.set(mailboxId, mailbox);
    return mailbox;
  }

  /**
   * Add alias to mailbox
   */
  async addAlias(
    mailboxId: string,
    tenantId: string,
    aliasEmail: string
  ): Promise<IMailboxAlias> {
    const mailbox = this.getMailbox(mailboxId, tenantId);
    const cleanAlias = aliasEmail.trim().toLowerCase();

    // Check alias uniqueness
    for (const aliasList of this.aliases.values()) {
      if (aliasList.some((a) => a.aliasEmail === cleanAlias)) {
        throw new Error(`Alias '${cleanAlias}' already exists`);
      }
    }

    const alias: IMailboxAlias = {
      id: `ali_${randomUUID()}`,
      tenantId,
      mailboxId,
      aliasEmail: cleanAlias,
      isActive: true,
      createdAt: new Date(),
    };

    const currentAliases = this.aliases.get(mailboxId) || [];
    currentAliases.push(alias);
    this.aliases.set(mailboxId, currentAliases);

    if (this.stalwartClient) {
      await this.stalwartClient.createAlias(cleanAlias, mailbox.emailAddress);
    }

    return alias;
  }

  /**
   * List aliases for a mailbox
   */
  listAliases(mailboxId: string, tenantId: string): IMailboxAlias[] {
    this.getMailbox(mailboxId, tenantId);
    return this.aliases.get(mailboxId) || [];
  }

  /**
   * Configure forwarding for a mailbox
   */
  setForwarding(
    mailboxId: string,
    tenantId: string,
    destinationEmail: string,
    keepLocalCopy = true
  ): IMailboxForwarding {
    this.getMailbox(mailboxId, tenantId);

    const forwardRule: IMailboxForwarding = {
      id: `fwd_${randomUUID()}`,
      tenantId,
      mailboxId,
      destinationEmail: destinationEmail.trim().toLowerCase(),
      keepLocalCopy,
      isActive: true,
      createdAt: new Date(),
    };

    const currentFwds = this.forwarding.get(mailboxId) || [];
    currentFwds.push(forwardRule);
    this.forwarding.set(mailboxId, currentFwds);

    return forwardRule;
  }
}
