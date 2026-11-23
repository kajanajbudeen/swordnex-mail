# SWORDNEX MAIL — ARCHITECTURE OVERVIEW
SwordNex Technologies Private Limited

## 1. Domain Separation
- **Public Marketing Website:** `https://swordnex.com`
- **Webmail Interface:** `https://mail.swordnex.com`
- **Customer Portal:** `https://account.swordnex.com`
- **Super Admin Portal:** `https://admin.swordnex.com`
- **Public & Management API:** `https://api.swordnex.com`
- **Documentation Hub:** `https://docs.swordnex.com`

## 2. Multi-Tenant Architecture
- Every customer organization represents a unique `tenant` entity.
- Tenants have their own users, domains, mailboxes, quotas, subscriptions, and audit logs.
- Enforced with PostgreSQL Row-Level Security (RLS) on all business tables.
- Cross-tenant data leaks are mathematically prevented at the database connection scope.

## 3. Mail Infrastructure
- **Core Engine:** Stalwart Mail Server (v0.8+).
- **Protocols Supported:**
  - Inbound SMTP: Port 25
  - SMTP Submission: Port 587 (STARTTLS) and Port 465 (SMTPS)
  - IMAP: Port 993 (IMAPS)
  - JMAP / Admin API: Port 8080 / 443
  - CalDAV & CardDAV
- **Anti-Spam & Deliverability:**
  - SPF, DKIM (RSA 2048-bit / Ed25519), DMARC (`p=quarantine` / `p=reject`)
  - MTA-STS and TLS-RPT
  - Reverse DNS (PTR) alignment
  - Rspamd / SpamAssassin reputation checks
