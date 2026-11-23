# SwordNex Mail 🛡️✉️

> **Enterprise Multi-Tenant Email Hosting & SaaS Platform**  
> Owned and Operated by **SwordNex Technologies Private Limited**  
> Official Domain: [https://swordnex.com](https://swordnex.com)

---

## 1. Overview

SwordNex Mail is a carrier-grade, multi-tenant business email hosting SaaS platform designed to offer high-deliverability, sovereign data isolation, and modern web, desktop, and mobile email experiences comparable to Zoho Mail, Google Workspace, and Titan Mail.

### Key Architecture Pillars:
- **Rust-Powered Mail Core:** Powered by **Stalwart Mail Server** providing JMAP, IMAP4rev2, SMTP Submission, and S3-backed blob storage.
- **PostgreSQL 16 Multi-Tenancy:** Hard cryptographic and Row-Level Security (RLS) tenant isolation on all business tables.
- **Carrier-Grade Deliverability:** Strict SPF, DKIM (RSA-2048 / Ed25519), DMARC (`p=quarantine`/`p=reject`), MTA-STS, and TLS-RPT support.
- **Enterprise SaaS Services:** Built with NestJS, Redis 7 (BullMQ), MinIO/S3 object storage, and dual-rail payments via Razorpay (India/UPI) and Stripe (International).

---

## 2. Directory Structure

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
