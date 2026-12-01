"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedDatabase = seedDatabase;
const client_1 = require("@prisma/client");
const bcrypt_1 = __importDefault(require("bcrypt"));
const node_crypto_1 = __importDefault(require("node:crypto"));
const prisma = new client_1.PrismaClient();
async function seedDatabase() {
    console.log('Seeding SwordNex Mail database...');
    const domainName = 'swordnex.com';
    const { publicKey, privateKey } = node_crypto_1.default.generateKeyPairSync('rsa', {
        modulusLength: 2048,
        publicKeyEncoding: { type: 'spki', format: 'pem' },
        privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    const formattedPubKey = publicKey
        .replace('-----BEGIN PUBLIC KEY-----', '')
        .replace('-----END PUBLIC KEY-----', '')
        .replace(/\s+/g, '');
    const domain = await prisma.domain.upsert({
        where: { name: domainName },
        update: {},
        create: {
            name: domainName,
            isPrimary: true,
            status: client_1.DomainStatus.VERIFIED,
            dkimSelector: 'swordnex',
            dkimPrivateKey: privateKey,
            dkimPublicKey: formattedPubKey,
            spfRecord: 'v=spf1 include:_spf.swordnex.com ~all',
            dmarcRecord: 'v=DMARC1; p=quarantine; rua=mailto:dmarc@swordnex.com; pct=100',
            maxMailboxes: 1000,
            storageQuota: BigInt(1073741824000),
        },
    });
    console.log(`Domain configured: ${domain.name} (Primary: ${domain.isPrimary})`);
    const BCRYPT_ROUNDS = 12;
    const superAdminPassHash = await bcrypt_1.default.hash('Super@SwordNex2026!', BCRYPT_ROUNDS);
    const adminPassHash = await bcrypt_1.default.hash('Admin@SwordNex2026!', BCRYPT_ROUNDS);
    const userPassHash = await bcrypt_1.default.hash('User@SwordNex2026!', BCRYPT_ROUNDS);
    const superAdmin = await prisma.user.upsert({
        where: { email: 'superadmin@swordnex.com' },
        update: {
            passwordHash: superAdminPassHash,
            role: client_1.Role.SUPERADMIN,
            forcePasswordChange: true,
        },
        create: {
            email: 'superadmin@swordnex.com',
            passwordHash: superAdminPassHash,
            fullName: 'SwordNex Platform Super Admin',
            role: client_1.Role.SUPERADMIN,
            status: client_1.AccountStatus.ACTIVE,
            domainId: domain.id,
            forcePasswordChange: true,
            quotaBytes: BigInt(107374182400),
            storageUsedBytes: BigInt(524288000),
        },
    });
    await prisma.mailbox.upsert({
        where: { email: 'superadmin@swordnex.com' },
        update: {},
        create: {
            userId: superAdmin.id,
            domainId: domain.id,
            email: 'superadmin@swordnex.com',
            localPart: 'superadmin',
            status: client_1.AccountStatus.ACTIVE,
            quotaBytes: BigInt(107374182400),
            usedBytes: BigInt(524288000),
            dailyLimit: 2000,
            signature: '<p>--<br/><strong>Super Admin</strong><br/>SwordNex Technologies Private Limited</p>',
        },
    });
    console.log('Seeded Super Admin: superadmin@swordnex.com / Super@SwordNex2026!');
    const admin = await prisma.user.upsert({
        where: { email: 'admin@swordnex.com' },
        update: {
            passwordHash: adminPassHash,
            role: client_1.Role.ADMIN,
            forcePasswordChange: true,
        },
        create: {
            email: 'admin@swordnex.com',
            passwordHash: adminPassHash,
            fullName: 'SwordNex Domain Administrator',
            role: client_1.Role.ADMIN,
            status: client_1.AccountStatus.ACTIVE,
            domainId: domain.id,
            forcePasswordChange: true,
            quotaBytes: BigInt(53687091200),
            storageUsedBytes: BigInt(2147483648),
        },
    });
    const adminMailbox = await prisma.mailbox.upsert({
        where: { email: 'admin@swordnex.com' },
        update: {},
        create: {
            userId: admin.id,
            domainId: domain.id,
            email: 'admin@swordnex.com',
            localPart: 'admin',
            status: client_1.AccountStatus.ACTIVE,
            quotaBytes: BigInt(53687091200),
            usedBytes: BigInt(2147483648),
            dailyLimit: 1000,
            signature: '<p>--<br/><strong>SwordNex Systems Administrator</strong><br/>SwordNex Technologies</p>',
        },
    });
    console.log('Seeded Domain Admin: admin@swordnex.com / Admin@SwordNex2026!');
    const user = await prisma.user.upsert({
        where: { email: 'user@swordnex.com' },
        update: {
            passwordHash: userPassHash,
            role: client_1.Role.USER,
            forcePasswordChange: true,
        },
        create: {
            email: 'user@swordnex.com',
            passwordHash: userPassHash,
            fullName: 'SwordNex Corporate User',
            role: client_1.Role.USER,
            status: client_1.AccountStatus.ACTIVE,
            domainId: domain.id,
            forcePasswordChange: true,
            quotaBytes: BigInt(16106127360),
            storageUsedBytes: BigInt(850000000),
        },
    });
    const userMailbox = await prisma.mailbox.upsert({
        where: { email: 'user@swordnex.com' },
        update: {},
        create: {
            userId: user.id,
            domainId: domain.id,
            email: 'user@swordnex.com',
            localPart: 'user',
            status: client_1.AccountStatus.ACTIVE,
            quotaBytes: BigInt(16106127360),
            usedBytes: BigInt(850000000),
            dailyLimit: 500,
            signature: '<p>--<br/><strong>Corporate User</strong><br/>SwordNex Mail</p>',
        },
    });
    console.log('Seeded User: user@swordnex.com / User@SwordNex2026!');
    await prisma.alias.upsert({
        where: { aliasEmail: 'security@swordnex.com' },
        update: {},
        create: {
            aliasEmail: 'security@swordnex.com',
            targetMailboxId: adminMailbox.id,
            domainId: domain.id,
        },
    });
    await prisma.alias.upsert({
        where: { aliasEmail: 'helpdesk@swordnex.com' },
        update: {},
        create: {
            aliasEmail: 'helpdesk@swordnex.com',
            targetMailboxId: userMailbox.id,
            domainId: domain.id,
        },
    });
    await prisma.group.upsert({
        where: { email: 'all@swordnex.com' },
        update: {},
        create: {
            name: 'All Employees',
            email: 'all@swordnex.com',
            domainId: domain.id,
            description: 'Company-wide announcement distribution list',
            members: ['superadmin@swordnex.com', 'admin@swordnex.com', 'user@swordnex.com'],
        },
    });
    const welcomeMsgId = `<msg_${Date.now()}_001@swordnex.com>`;
    await prisma.emailMessage.upsert({
        where: { messageId: welcomeMsgId },
        update: {},
        create: {
            messageId: welcomeMsgId,
            mailboxId: userMailbox.id,
            folder: 'inbox',
            fromAddress: 'security@swordnex.com',
            fromName: 'SwordNex Security Operations',
            toAddresses: ['user@swordnex.com'],
            subject: 'Welcome to SwordNex Mail — Carrier-Grade Deliverability Enforced',
            preview: 'Your enterprise mailbox is protected with DKIM-2048, DMARC quarantine alignment, and TLS 1.3 encryption...',
            bodyHtml: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #e2e8f0; background: #0b0f19; padding: 24px; border-radius: 12px;">
          <h2 style="color: #38bdf8; margin-top: 0;">Welcome to SwordNex Mail</h2>
          <p>Dear User,</p>
          <p>Your enterprise email account on domain <strong>swordnex.com</strong> is fully activated and ready for secure business communication.</p>
          <div style="background: #111827; border: 1px solid #1e293b; border-radius: 8px; padding: 16px; margin: 20px 0;">
            <h4 style="color: #38bdf8; margin: 0 0 10px 0;">Authentication & Deliverability Status:</h4>
            <ul style="color: #cbd5e1; padding-left: 20px; margin: 0;">
              <li><strong>SPF:</strong> PASS (v=spf1 include:_spf.swordnex.com ~all)</li>
              <li><strong>DKIM-2048:</strong> PASS (selector: swordnex._domainkey)</li>
              <li><strong>DMARC:</strong> PASS (p=quarantine; pct=100)</li>
              <li><strong>Transport:</strong> TLS 1.3 Encrypted</li>
            </ul>
          </div>
          <p>If you have any questions, contact your IT Administrator at <a href="mailto:admin@swordnex.com" style="color: #38bdf8;">admin@swordnex.com</a>.</p>
          <p style="margin-top: 24px;">Best regards,<br/><strong>SwordNex Technologies Private Limited</strong></p>
        </div>
      `,
            bodyText: 'Welcome to SwordNex Mail. Your mailbox on swordnex.com is activated and protected with SPF, DKIM, and DMARC.',
            isRead: false,
            isStarred: true,
            isImportant: true,
            labels: ['Security', 'Infra'],
            spfPass: true,
            dkimPass: true,
            dmarcPass: true,
            tlsVersion: 'TLSv1.3',
        },
    });
    const configs = [
        { key: 'SMTP_HOST', value: 'mail.swordnex.com', category: 'smtp', description: 'Primary SMTP submission gateway' },
        { key: 'SMTP_PORT', value: '587', category: 'smtp', description: 'STARTTLS Submission Port' },
        { key: 'IMAP_HOST', value: 'mail.swordnex.com', category: 'imap', description: 'Secure IMAP Host' },
        { key: 'IMAP_PORT', value: '993', category: 'imap', description: 'IMAPS TLS Port' },
        { key: 'SPAM_SCORE_THRESHOLD', value: '5.0', category: 'spam', description: 'Rspamd rejection threshold' },
        { key: 'DEFAULT_USER_QUOTA_MB', value: '15360', category: 'general', description: 'Default quota 15GB' },
        { key: 'BACKUP_RETENTION_DAYS', value: '30', category: 'security', description: 'Daily backup retention window' },
    ];
    for (const cfg of configs) {
        await prisma.systemConfig.upsert({
            where: { key: cfg.key },
            update: { value: cfg.value },
            create: cfg,
        });
    }
    await prisma.auditLog.create({
        data: {
            userEmail: 'superadmin@swordnex.com',
            action: 'SYSTEM_INITIALIZATION',
            targetType: 'SYSTEM',
            ipAddress: '127.0.0.1',
            userAgent: 'SwordNex Setup Utility 1.0',
            details: {
                message: 'System seeded with Super Admin, Domain Admin, and User accounts',
                timestamp: new Date().toISOString(),
            },
        },
    });
    console.log('Seeding completed successfully!');
}
if (process.argv[1] && process.argv[1].includes('seed')) {
    seedDatabase()
        .catch((e) => {
        console.error('Error during seeding:', e);
        process.exit(1);
    })
        .finally(async () => {
        await prisma.$disconnect();
    });
}
//# sourceMappingURL=seed.js.map