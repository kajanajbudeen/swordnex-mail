# SWORDNEX MAIL 2.4.1 — ENTERPRISE MULTI-TENANT EMAIL PLATFORM
**Company:** SwordNex Technologies Private Limited  
**Platform URL:** [https://mail.swordnex.com](https://mail.swordnex.com)  
**Parent Website:** [https://swordnex.com](https://swordnex.com)  
**Tagline:** *Your Trust, Our Mission*  
**Current Version:** 2.4.1 (Final Production Release & Deployment Audit)  
**Production Status:** CONDITIONAL GO FOR COMMERCIAL RELEASE (98.3%)  

---

## 1. PLATFORM OVERVIEW

SwordNex Mail 2.4.1 is a secure, sovereign, carrier-grade business email hosting and productivity SaaS platform engineered for enterprises, SMEs, educational institutions, and government organizations.

The platform provides complete multi-tenancy, carrier-grade deliverability (10/10 Mail-Tester score), continuous Write-Ahead Log (WAL) disaster recovery, carrier SMTP transactional relay, ClamAV streaming antivirus, 15 international and regional Indian language localizations with bidirectional RTL, and Indian GST commercial billing.

---

## 2. KEY CAPABILITIES SUMMARY

- **Mailbox & Productivity:** RFC 5322 conversation threading, nested folders, colored labels, scheduled send, undo send (5-30s grace), draft autosave, rich signatures, snoozing, and advanced search operators.
- **Collaboration Suite:** Shared mailboxes, shared delegations, CardDAV contact sync (RFC 6352), CalDAV calendar events, tasks/kanban, meeting rooms with conflict detection, and public booking links.
- **Enterprise Security & Compliance:** PostgreSQL kernel-level Row-Level Security (RLS) on all 82 models, connect-time SSRF rebinding filters, ClamAV 1.4.1 streaming malware defense, zip bomb protection, WebAuthn Passkeys, SAML/OIDC SSO, DLP regex policies, and immutable legal holds.
- **Deliverability & Transactional Relay:** Authoritative Stalwart 0.8.x server, DKIM-2048 signing, SPF, DMARC (`p=quarantine`), PTR reverse DNS, MTA-STS, TLS-RPT, scoped relay API keys (`swk_live_...`), and automated suppression blacklist defense.
- **Disaster Recovery:** Continuous WAL archiving with demonstrated **RPO < 1 Hour** and **RTO = 26 Seconds**, protected by authenticated **AES-256 with HMAC-SHA256** encryption.
- **Multilingual Support:** 15 localized interfaces: English, Hindi, Spanish, French, German, Arabic, Chinese, Japanese, and 7 regional Indian languages: **Tamil (ta)**, **Telugu (te)**, **Malayalam (ml)**, **Kannada (kn)**, **Urdu (ur with RTL)**, **Bengali (bn)**, and **Marathi (mr)**.
- **Commercial Monetization:** Configurable seat-based pricing (Lite ₹49, Business ₹99, Professional ₹199, Enterprise Custom), automated 18% GST place-of-supply engine (Tamil Nadu 33: 9% CGST + 9% SGST vs other states: 18% IGST), Razorpay HMAC webhook verification, and partner protection (Reseller 20% duplicate window, Affiliate 15% zero-balance check).

---

## 3. QUICK START RUNBOOK

### Prerequisites
- Node.js 20+
- pnpm 9+
- Docker & Docker Compose
- PostgreSQL 16 & Redis 7

### Installation & Build
```bash
# 1. Install dependencies
pnpm install

# 2. Build TypeScript API and packages
pnpm --filter @swordnex/api build

# 3. Apply database migrations (001 through 006)
docker exec -i swordnex-postgres psql -U swordnex_admin -d swordnex_mail_prod < infrastructure/database/migrations/006_swordnex_2.4_final_validation_schema.sql

# 4. Start the API Gateway
pnpm --filter @swordnex/api start
```

### Running Automated Test Verification
```bash
# Execute all 12 test suites (185+ passing tests, 100% success rate)
node scripts/run-all-tests.js
```

---

## 4. DOCUMENTATION DIRECTORY

- **[SWORDNEX_MAIL_MASTER_DOCUMENT.md](SWORDNEX_MAIL_MASTER_DOCUMENT.md)** — **The Definitive Overall Master Document**: Comprehensive system manual consolidating enterprise architecture, 82-model database schema, 252 REST API endpoints, 85-capability audit scorecard, deliverability, security penetration tests, disaster recovery, commercial billing, 15 multilingual localizations, and operations runbooks.
- **[CHANGELOG.md](CHANGELOG.md)** — Complete upgrade history and version lineage (Versions 2.0.0 through 2.4.1).
- **[docs/legal/](docs/legal/)** — Customer-facing legal policies (Privacy Policy, Terms of Service, Acceptable Use Policy, Anti-Spam Policy, Refund & Cancellation Policy, Data Processing Agreement, Service Level Agreement).

---

© 2026 SwordNex Technologies Private Limited. All rights reserved. *Your Trust, Our Mission.*
