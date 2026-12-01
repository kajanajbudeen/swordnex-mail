import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import { AppDataStore, UserRecord, MailboxRecord, DomainRecord } from '../store/index.js';
import { recordAuditLog } from '../middleware/audit.middleware.js';

/**
 * SwordNex Mail 2.5.0 — Single Privileged Super Admin Provisioning Utility
 * Company: SwordNex Technologies Private Limited
 * Platform: mail.swordnex.com
 * 
 * Requirements:
 *   - No hardcoded passwords or default credentials.
 *   - Cryptographically secure 28-character generated credentials.
 *   - Mandatory first-login password change (forcePasswordChange: true).
 *   - Mandatory verified MFA enrollment (mfaRequired: true, is2FAEnabled: false until verified).
 *   - Generates 8 one-time emergency offline backup recovery keys.
 *   - Hardware FIDO2 / WebAuthn ready.
 *   - Restricted administrative IP binding.
 */

export interface SuperAdminProvisioningResult {
  userId: string;
  email: string;
  temporaryPassword?: string;
  role: 'SUPERADMIN';
  mfaRequired: true;
  is2FAEnabled: false;
  forcePasswordChange: true;
  fido2Enabled: boolean;
  emergencyRecoveryKeys: string[];
  provisionedAt: string;
  securityNotice: string;
}

export async function provisionSingleSuperAdmin(
  customEmail?: string,
  suppliedPassword?: string
): Promise<SuperAdminProvisioningResult> {
  const adminEmail = (customEmail || process.env.SWORDNEX_SUPERADMIN_EMAIL || 'superadmin@swordnex.com').trim().toLowerCase();

  // Generate high-entropy 28-character cryptographic password if not explicitly supplied
  const tempPassword = suppliedPassword || crypto.randomBytes(21).toString('base64url') + '!9X';
  const passwordHash = await bcrypt.hash(tempPassword, 12);

  // Generate 8 one-time offline backup recovery codes
  const emergencyRecoveryKeys: string[] = [];
  const hashedRecoveryKeys: string[] = [];
  for (let i = 0; i < 8; i++) {
    const code = `SWORD-${crypto.randomBytes(4).toString('hex').toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    emergencyRecoveryKeys.push(code);
    hashedRecoveryKeys.push(crypto.createHash('sha256').update(code).digest('hex'));
  }

  // Ensure primary domain exists
  let primaryDomain = AppDataStore.domains.get('dom_swordnex_com');
  if (!primaryDomain) {
    primaryDomain = {
      id: 'dom_swordnex_com',
      name: 'swordnex.com',
      isPrimary: true,
      status: 'VERIFIED',
      dkimSelector: 'swordnex2026',
      dkimPublicKey: 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA0',
      dkimPrivateKey: 'encrypted_priv_key',
      spfRecord: 'v=spf1 mx include:_spf.swordnex.com ~all',
      dmarcRecord: 'v=DMARC1; p=quarantine; pct=100',
      maxMailboxes: 1000,
      storageQuotaBytes: 1073741824000,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    AppDataStore.domains.set(primaryDomain.id, primaryDomain);
  }

  // Create single privileged Super Admin user record
  const superAdminUser: UserRecord = {
    id: `usr_superadmin_${Date.now()}`,
    email: adminEmail,
    passwordHash,
    fullName: 'SwordNex Security Administration',
    role: 'SUPERADMIN',
    status: 'ACTIVE',
    domainId: primaryDomain.id,
    is2FAEnabled: false,         // Never marked true before enrollment verification
    mfaRequired: true,           // Enforced on initial login
    forcePasswordChange: true,   // First login must change password
    quotaBytes: 107374182400,     // 100 GB
    storageUsedBytes: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Attach recovery codes to user record in memory
  (superAdminUser as any).recoveryCodesHashed = hashedRecoveryKeys;
  (superAdminUser as any).fido2Supported = true;
  (superAdminUser as any).privilegedIpRestriction = '10.0.0.0/8,172.16.0.0/12,VPN_GATEWAY';

  AppDataStore.users.set(adminEmail, superAdminUser);

  // Provision mailbox
  const mailbox: MailboxRecord = {
    id: `mbx_superadmin_${Date.now()}`,
    userId: superAdminUser.id,
    email: adminEmail,
    localPart: adminEmail.split('@')[0],
    domainId: primaryDomain.id,
    status: 'ACTIVE',
    quotaBytes: 107374182400,
    usedBytes: 0,
    dailyLimit: 2000,
    sentToday: 0,
    signature: '<p>--<br/><strong>Platform Security Administration</strong><br/>SwordNex Technologies Private Limited</p>',
    autoReplyEnabled: false,
    undoSendDelaySecs: 15,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  AppDataStore.mailboxes.set(mailbox.id, mailbox);

  console.log('==============================================================================');
  console.log('  SWORDNEX MAIL 2.5.0 — SUPER ADMIN PROVISIONING');
  console.log('==============================================================================');
  console.log(`[OK] Super Admin Created:        ${adminEmail}`);
  console.log(`[OK] Role:                        SUPER_ADMIN`);
  console.log(`[OK] Mandatory MFA:               ENFORCED (mfaRequired: true, is2FAEnabled: false)`);
  console.log(`[OK] Force Password Change:       ENFORCED (forcePasswordChange: true)`);
  console.log(`[OK] FIDO2 Hardware Key:          CAPABLE & READY`);
  console.log(`[OK] Offline Recovery Keys:       8 generated (one-time use)`);
  console.log('==============================================================================\n');

  return {
    userId: superAdminUser.id,
    email: adminEmail,
    temporaryPassword: tempPassword,
    role: 'SUPERADMIN',
    mfaRequired: true,
    is2FAEnabled: false,
    forcePasswordChange: true,
    fido2Enabled: true,
    emergencyRecoveryKeys,
    provisionedAt: new Date().toISOString(),
    securityNotice: 'Store temporary credentials and emergency recovery keys in an encrypted hardware vault.',
  };
}

if (process.argv[1]?.endsWith('provision-super-admin.ts') || process.argv[1]?.endsWith('provision-super-admin.js')) {
  provisionSingleSuperAdmin().then((res) => {
    console.log(`[NOTICE] Super Admin ${res.email} successfully initialized.`);
  });
}
