/**
 * SWORDNEX MAIL — STALWART MAIL SERVER CLIENT ADAPTER
 * SwordNex Technologies Private Limited
 * 
 * Communicates with Stalwart via its documented Management REST API.
 * Handles mailbox provisioning, alias routing, domain registration, and quota sync.
 */

export interface IStalwartAccountPayload {
  accountName: string;
  secret: string;
  description: string;
  quotaBytes: number;
}

export interface IStalwartProvisionResult {
  success: boolean;
  accountName: string;
  error?: string;
}

export class StalwartClientService {
  private readonly baseUrl: string;
  private readonly adminToken: string;

  constructor(baseUrl: string, adminToken: string) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.adminToken = adminToken;
  }

  private getHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.adminToken}`,
      'User-Agent': 'SwordNex-Mail-Engine/1.0.0',
    };
  }

  /**
   * Provision a new mailbox account in Stalwart
   */
  async createMailbox(payload: IStalwartAccountPayload): Promise<IStalwartProvisionResult> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/accounts`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          name: payload.accountName,
          secret: payload.secret,
          description: payload.description,
          quota: payload.quotaBytes,
          type: 'individual',
        }),
      });

      if (!response.ok && response.status !== 201) {
        const errorText = await response.text();
        return {
          success: false,
          accountName: payload.accountName,
          error: `Stalwart API error (${response.status}): ${errorText}`,
        };
      }

      return {
        success: true,
        accountName: payload.accountName,
      };
    } catch (err: any) {
      return {
        success: false,
        accountName: payload.accountName,
        error: `Network failure contacting Stalwart mail server: ${err.message}`,
      };
    }
  }

  /**
   * Update mailbox quota or suspension status
   */
  async updateMailboxStatus(accountName: string, status: 'active' | 'suspended'): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/accounts/${encodeURIComponent(accountName)}`, {
        method: 'PATCH',
        headers: this.getHeaders(),
        body: JSON.stringify({
          enabled: status === 'active',
        }),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Create an email alias in Stalwart
   */
  async createAlias(aliasEmail: string, targetEmail: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/aliases`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          alias: aliasEmail,
          target: targetEmail,
        }),
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}
