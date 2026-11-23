# SwordNex Mail 🛡️✉️

> **Enterprise Multi-Tenant Email Hosting & SaaS Platform**  
> Owned and Operated by **SwordNex Technologies Private Limited**  
> Official Domain: [https://swordnex.com](https://swordnex.com)

---

## 1. Overview

SwordNex Mail is a carrier-grade, multi-tenant business email hosting SaaS platform designed to offer high-deliverability, sovereign data isolation, and modern web, desktop, and mobile email experiences comparable to Zoho Mail, Google Workspace, and Titan Mail.

---

## 2. Testing Credentials & Multi-Portal Access

The system provides 3 pre-configured personas with pre-seeded accounts for testing and demonstration. On the web interface at `http://localhost:3000`, 1-click credential selector buttons are provided.

| Role | Username / Email | Password | Allowed Panels | Subdomain |
| :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@swordnex.com` | `SuperAdmin@2026!` | Super Admin Console, Tenant Admin, Webmail | `admin.swordnex.com` |
| **Tenant Admin** | `admin@tcs-cloud.in` | `TenantAdmin@2026!` | Customer Admin Portal, Webmail | `account.swordnex.com` |
| **Mailbox User** | `user@tcs-cloud.in` | `UserMail@2026!` | Webmail Client (Standard User) | `mail.swordnex.com` |
| **Platform Owner** | `admin@swordnex.com` | `SwordNex@2026!` | Super Admin, Tenant Admin, Webmail | `admin.swordnex.com` |

> 📖 **Full Guide:** See [`docs/user-guides/TESTING_CREDENTIALS_AND_PORTALS.md`](file:///e:/MAIL/docs/user-guides/TESTING_CREDENTIALS_AND_PORTALS.md) for detailed portal walkthroughs and API test commands.

### Portal Features:
1. **Super Admin Console (`admin.swordnex.com`):**
   - Global Platform Metrics: Tenants count, active mailboxes, Monthly Recurring Revenue (₹1,84,760 MRR), Annual ARR (₹22,17,120).
   - Tenant Management: Searchable directory, suspend/reactivate customer tenants with real-time state persistence.
   - Commercial Pricing Manager: Configure tiers (Personal ₹79, Business ₹149, Professional ₹249, Enterprise Custom).
   - Server Topology & Health: Live telemetry for Stalwart Mail Engine (ports 25, 587, 465, 993, 8080), PostgreSQL 16 RLS, Redis 7, MinIO S3.
2. **Customer Tenant Admin Portal (`account.swordnex.com`):**
   - Domain Management: Live DNS verification (MX, SPF, DKIM-2048 RSA key, DMARC quarantine policy, CNAME).
   - Mailbox Provisioning: Create mailboxes, assign storage quotas (5GB, 15GB, 50GB), set daily limits (300/500/1000 msgs/day), and manage department aliases.
   - Subscription & Invoices: Active seat utilization meter, GST-compliant tax invoices (`INV-2026-8849`, 18% IGST), PDF receipt downloads.
3. **User Webmail Interface (`mail.swordnex.com`):**
   - Full 3-pane client inspired by Zoho Mail & Outlook: Left sidebar, message list, reading pane with SPF/DKIM verification badges.
   - Floating compose modal with attachments, formatting toolbar, and background delivery.
   - User settings: Custom HTML signatures, Out-of-Office auto-responder, display name, and password changes.

---

## 3. Directory Structure

```text
swordnex-mail/
├── apps/
│   ├── webmail/              # Next.js webmail interface (mail.swordnex.com)
│   ├── customer-portal/      # Customer organization portal (account.swordnex.com)
│   ├── admin-portal/         # Super Admin operations portal (admin.swordnex.com)
│   ├── desktop/              # Tauri + React cross-platform desktop app
│   ├── mobile/               # Flutter Android and iOS mobile apps
│   └── marketing/            # Public marketing website (swordnex.com)
├── services/
│   ├── api/                  # NestJS Core REST API (api.swordnex.com)
│   ├── mail-provisioning/    # Stalwart provisioning adapter
│   ├── billing/              # Razorpay & Stripe subscription billing
│   ├── notifications/        # Push notifications and SSE delivery
│   ├── domain-verification/  # DNS resolution & verification engine
│   └── background-jobs/      # BullMQ async workers
├── packages/
│   ├── ui/                   # Shared React/Tailwind design system components
│   ├── shared-types/         # Domain models, enums, DTOs
│   ├── api-client/           # Typed REST client SDK
│   ├── validation/           # Zod/class-validator schemas
│   └── configuration/        # Environment schema, ports, and constants
├── infrastructure/
│   ├── docker/               # Dockerfiles and service containers
│   ├── nginx/                # Nginx reverse proxy virtual hosts
│   ├── stalwart/             # Stalwart config, DKIM key store
│   ├── database/             # PostgreSQL migrations & RLS policies
│   ├── redis/                # Redis config
│   ├── monitoring/           # Prometheus and Grafana alerts
│   ├── backups/              # Encrypted backup & restore scripts
│   └── deployment/           # Production scripts & Helm charts
├── docs/                     # Full engineering specifications
├── scripts/                  # Operational utilities & key generators
└── tests/                    # Automated unit, integration, and e2e tests
```

---

## 3. Quick Start

### Prerequisites
- Node.js 20+ LTS
- pnpm 12+
- Docker & Docker Compose

### 1. Setup Environment
```bash
cp .env.example .env
```

### 2. Install Dependencies & Build Packages
```bash
pnpm install
pnpm build
```

### 3. Run Automated Tests
```bash
pnpm test
```

### 4. Start Local Infrastructure
```bash
docker compose up -d
```

### 5. Generate DKIM Keys for a Domain
```bash
node scripts/generate-dkim.js yourdomain.com swordnex
```

---

## 4. Port Allocations

| Service | Port | Description |
| :--- | :--- | :--- |
| **SMTP Inbound** | `25` | Mail server to server delivery |
| **SMTP Submission** | `587` | Client mail submission with STARTTLS |
| **SMTPS** | `465` | Implicit TLS submission |
| **IMAPS** | `993` | Secure IMAP over TLS |
| **JMAP / Admin** | `8080` | Stalwart JMAP & Management REST API |
| **PostgreSQL** | `5432` | Primary multi-tenant DB |
| **Redis** | `6379` | Cache, queues & rate limiting |
| **MinIO API** | `9000` | S3-compatible attachment storage |
| **NestJS API** | `4000` | SaaS Platform API Gateway |
| **Webmail** | `3000` | Next.js Webmail Client |
| **Customer Portal**| `3001` | Account & Domain Management |
| **Super Admin** | `3002` | SwordNex Operations Dashboard |

---

## 5. Security & Multi-Tenancy

SwordNex Mail enforces multi-tenancy at both the application interceptor layer and the PostgreSQL Row-Level Security layer. Cross-tenant queries are blocked at the database engine level.

---

## 6. Commercial Plans

- **Personal:** ₹79/month — 5 GB storage, 1 mailbox, 300 daily emails
- **Business:** ₹149/month — 15 GB storage, 25 mailboxes, 1,000 daily emails
- **Professional:** ₹249/month — 50 GB storage, 100 mailboxes, 2,500 daily emails
- **Enterprise:** Custom Pricing — Dedicated storage, SLA, Custom Limits

---

© 2026 SwordNex Technologies Private Limited. All rights reserved.
