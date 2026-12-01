/**
 * SwordNex Mail 2.4 — Secure Initial Administrator Provisioning Utility
 * Company: SwordNex Technologies Private Limited
 * Platform: mail.swordnex.com
 */
import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import { AppDataStore } from '../store/index.js';

export async function provisionInitialAdmin(options?: {
  email?: string;
  fullName?: string;
  password?: string;
}) {
  const email = (options?.email || process.env.ADMIN_INITIAL_EMAIL || 'admin@swordnex.com').toLowerCase().trim();
  const fullName = options?.fullName || process.env.ADMIN_INITIAL_NAME || 'SwordNex Administrator';
  
  // Generate cryptographically secure random password if not supplied
  const rawPassword = options?.password || process.env.ADMIN_INITIAL_PASSWORD || crypto.randomBytes(18).toString('base64url') + '!A9';
  const passwordHash = await bcrypt.hash(rawPassword, 12);

  const adminId = `usr_admin_${Date.now()}`;
  const adminUser = {
    id: adminId,
    email,
    passwordHash,
    fullName,
    role: 'SUPERADMIN' as const,
    status: 'ACTIVE' as const,
    domainId: 'dom_swordnex_001',
    is2FAEnabled: false, // Mandatory MFA required, but NOT marked enabled until user verifies enrollment
    mfaRequired: true,   // Enforce enrollment workflow on first login
    forcePasswordChange: true, // Force password rotation on initial login
    quotaBytes: 107374182400, // 100 GB
    storageUsedBytes: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  AppDataStore.users.set(email, adminUser as any);

  return {
    success: true,
    userId: adminId,
    email,
    temporaryPassword: rawPassword,
    enforceMfa: true,
    forcePasswordChange: true,
    provisionedAt: new Date().toISOString(),
  };
}

if (process.argv[1]?.includes('provision-admin')) {
  provisionInitialAdmin().then((res) => {
    console.log('[SWORDNEX PROVISIONING] Initial Administrator Created Successfully:');
    console.log(JSON.stringify(res, null, 2));
    process.exit(0);
  }).catch((err) => {
    console.error('[SWORDNEX PROVISIONING ERROR]', err);
    process.exit(1);
  });
}
