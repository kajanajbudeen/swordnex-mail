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
  - Rspamd reputation filtering and virus protection

## 4. Role-Based Access Control (RBAC) & Portal Matrix

| Role | Target Portal | Capabilities | Default Test Account |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `admin.swordnex.com` | Global platform metrics, revenue tracking, cross-tenant suspension, pricing tier configuration, cluster health | `superadmin@swordnex.com` / `SuperAdmin@2026!` |
| **Tenant Admin** | `account.swordnex.com` | Customer organization management, domain DNS verification, employee mailbox provisioning, quotas, aliases, GST invoices | `admin@tcs-cloud.in` / `TenantAdmin@2026!` |
| **Mailbox User** | `mail.swordnex.com` | Full 3-pane email client, message compose, search, folder management, signatures, out-of-office vacation responder | `user@tcs-cloud.in` / `UserMail@2026!` |
| **Platform Owner** | `admin.swordnex.com` | Internal SwordNex root administrator | `admin@swordnex.com` / `SwordNex@2026!` |

## 5. Security & Isolation Guarantee
1. **Application Interceptor:** Every REST API request extracts the `sub` and `tenantId` from the cryptographically signed JWT. Cross-tenant header overrides are rejected with a 403 `TenantSecurityViolationError`.
2. **Database Engine:** PostgreSQL Row-Level Security (`ENABLE ROW LEVEL SECURITY`) enforces `USING tenant_id = current_setting('app.current_tenant_id')::UUID`.
3. **DKIM-2048 Signing:** Every customer domain is provisioned with a dedicated 2048-bit RSA keypair. Outbound emails are cryptographically signed before SMTP submission.
4. **Deliverability Verification:** Node DNS verification automatically validates `MX`, `SPF`, `DKIM`, and `DMARC` records before permitting live external routing.
