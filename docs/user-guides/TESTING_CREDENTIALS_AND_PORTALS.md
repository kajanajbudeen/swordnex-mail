# SwordNex Mail — Testing Credentials & Multi-Portal Guide
**Company:** SwordNex Technologies Private Limited  
**System:** Enterprise Multi-Tenant Email Hosting SaaS Platform  
**Live UI Port:** `http://localhost:3000`  
**API Gateway Port:** `http://localhost:4000`  

---

## 1. Quick Testing Credentials Summary

The system is pre-configured with four authenticated test accounts representing the full multi-tenant role hierarchy. On the login screen (`http://localhost:3000`), you can click any persona button to instantly load their credentials and access their respective interface.

| Role | Username / Email | Password | Primary Subdomain | Default Panel View |
| :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@swordnex.com` | `SuperAdmin@2026!` | `admin.swordnex.com` | **Super Admin Console** |
| **Tenant Admin** | `admin@tcs-cloud.in` | `TenantAdmin@2026!` | `account.swordnex.com` | **Customer Admin Portal** |
| **Mailbox User** | `user@tcs-cloud.in` | `UserMail@2026!` | `mail.swordnex.com` | **Webmail Client (Inbox)** |
| **Platform Owner** | `admin@swordnex.com` | `SwordNex@2026!` | `mail.swordnex.com` | **Platform Master Admin** |

---

## 2. Multi-Portal Architecture & Features

```mermaid
flowchart TD
    Login["Auth Portal (http://localhost:3000)"]
    Login -->|superadmin@swordnex.com| SuperAdmin["Super Admin Console (admin.swordnex.com)"]
    Login -->|admin@tcs-cloud.in| TenantAdmin["Customer Admin Portal (account.swordnex.com)"]
    Login -->|user@tcs-cloud.in| Webmail["Webmail Client (mail.swordnex.com)"]

    subgraph "Super Admin Scope"
        SuperAdmin --> Metrics["Global MRR / ARR & Cluster Health"]
        SuperAdmin --> TenantMgmt["Tenant Suspend / Reactivate"]
        SuperAdmin --> Pricing["Commercial Pricing Tiers"]
        SuperAdmin --> Topo["Stalwart, Postgres RLS, Redis, MinIO"]
    end

    subgraph "Customer Tenant Admin Scope"
        TenantAdmin --> Domains["Domain DNS Verification (MX, SPF, DKIM, DMARC)"]
        TenantAdmin --> Mailboxes["Mailbox Provisioning & Quota Sliders"]
        TenantAdmin --> Aliases["Email Aliases (e.g. sales@, info@)"]
        TenantAdmin --> Billing["GST Tax Invoices & Seat Meter"]
    end

    subgraph "Standard Mailbox User Scope"
        Webmail --> Folders["Inbox, Sent, Drafts, Starred, Trash, Spam"]
        Webmail --> Reader["Email Reader with SPF / DKIM / DMARC Badges"]
        Webmail --> Composer["Floating Rich-Text Composer & Attachments"]
        Webmail --> Settings["Signature, Display Name, Auto-Responder"]
    end
```

---

## 3. Walkthrough: Testing Each Portal

### Portal 1: Super Admin Console (`admin.swordnex.com` / `/super-admin`)
- **Login as:** `superadmin@swordnex.com` / `SuperAdmin@2026!`
- **Capabilities & What to Test:**
  1. **Global Platform Metrics:** View real-time cluster metrics including Total Tenants (42), Active Mailboxes (1,480), Monthly Recurring Revenue (₹1,84,760 MRR / ₹22,17,120 ARR), Inbound/Outbound traffic, and Spam blocks (3,120 dropped today).
  2. **Tenant Organizations Tab:**
     - Search tenants across the platform (e.g., filter by "Tata" or "BlueDart").
     - Click **"Suspend"** or **"Reactivate"** on any customer tenant (e.g. *BlueDart Logistics*). State updates immediately with toast notification.
  3. **Commercial Pricing Tiers Tab:** Review the 4 subscription tiers (Personal ₹79, Business ₹149, Professional ₹249, Enterprise Custom) with feature breakdowns.
  4. **Server Topology & Mail Engine Tab:** Inspect the status of Stalwart Mail Server (Ports 25, 587, 465, 993, 8080), PostgreSQL 16 (Row-Level Security active), Redis 7 (Queue active), and MinIO S3 Object Storage (`swordnex-attachments`).
  5. **Portal Switcher:** Use the sidebar switcher to jump directly into the Webmail client to compose emails, then switch back to Super Admin in one click.

---

### Portal 2: Customer Admin Portal (`account.swordnex.com` / `/admin`)
- **Login as:** `admin@tcs-cloud.in` / `TenantAdmin@2026!`
- **Tenant Context:** Tata Consultancy Services (`tcs-cloud.in`)
- **Capabilities & What to Test:**
  1. **Custom Domains & DNS Tab:**
     - View connected domains and their verification status (`PASS (VERIFIED)`).
     - Click **"View DNS Records"** on any domain to inspect the 5 generated deliverability records (MX, SPF, DKIM-2048 RSA key, DMARC quarantine policy, CNAME).
     - Click **"Copy"** next to any record value.
     - Click **"Add Custom Domain"** to connect a new corporate domain (e.g. `subsidiary.tcs.in`) and trigger verification.
  2. **Mailbox Provisioning Tab:**
     - Inspect active mailbox users, current storage usage, and sent messages today.
     - Click **"Create New Mailbox"**: enter local-part (e.g. `rahul`), full name, password, storage quota (5 GB, 15 GB, 50 GB), and daily sending limit (300, 500, 1000).
     - Click **"+ Add alias"** to add an alias such as `procurement@tcs-cloud.in`.
     - Click **"Suspend"** / **"Reactivate"** to manage user mailbox status.
  3. **Subscription & GST Invoices Tab:**
     - View plan details (Professional Plan — ₹249/user/month).
     - View active seat utilization meter (e.g. 8 of 100 seats used).
     - Inspect GST Tax Invoices (`INV-2026-8849`, amount ₹2,938.20 including 18% IGST ₹448.20).
     - Click **"PDF"** to trigger tax receipt download.

---

### Portal 3: Webmail Client (`mail.swordnex.com` / `/webmail`)
- **Login as:** `user@tcs-cloud.in` / `UserMail@2026!`
- **User Context:** Ananya Sharma (TCS Associate)
- **Capabilities & What to Test:**
  1. **Message List & Search:**
     - Search emails by subject, sender, or content snippet (e.g., search for "DKIM" or "Migration").
     - Filter messages using the top pills: **All**, **Unread**, **Starred**, **Files**.
     - Star or mark messages read/unread.
  2. **Reading Pane & Deliverability Verification:**
     - Click on any message to view the full HTML body.
     - Notice the **Deliverability Verification Badge** showing `SPF: PASS`, `DKIM-2048: PASS`, `DMARC: PASS`, and `TLS: TLSv1.3`.
     - Download simulated attachment files (e.g. `SwordNex_Deliverability_Audit.pdf`).
  3. **Floating Compose Modal:**
     - Click **"New Message"** in the sidebar.
     - Enter recipient, subject, and rich message body.
     - Click **"Send Message"** to dispatch through the backend SMTP submission queue.
  4. **Settings Dialog:**
     - Click the gear icon in the bottom left sidebar.
     - Customize your display name and HTML email signature.
     - Enable the **Out of Office Auto-Responder** with custom subject and body.
     - Change your password.

---

## 4. Manual API Testing via cURL

You can test all endpoints directly using `curl` against the API server on port 4000:

### 1. Authenticate as Super Admin & Get Global Overview
```bash
# Login
TOKEN=$(curl -s -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"superadmin@swordnex.com","password":"SuperAdmin@2026!"}' | jq -r .accessToken)

# Get Platform Global Overview
curl -s http://localhost:4000/api/v1/admin/overview \
  -H "Authorization: Bearer $TOKEN" | jq .
```

### 2. Authenticate as Tenant Admin & Provision a Mailbox
```bash
# Login
TENANT_TOKEN=$(curl -s -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@tcs-cloud.in","password":"TenantAdmin@2026!"}' | jq -r .accessToken)

# Provision Mailbox
curl -s -X POST http://localhost:4000/api/v1/mailboxes \
  -H "Authorization: Bearer $TENANT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "localPart": "rajesh",
    "domainId": "dom_tcs_001",
    "fullName": "Rajesh Varma",
    "password": "VarmaSecure@2026!",
    "storageQuotaBytes": 16106127360,
    "dailySendLimit": 500
  }' | jq .
```

### 3. Verify Cross-Tenant Isolation Enforcement (Expected 403)
```bash
# Attempt to access Super Admin overview with a Tenant Admin token
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4000/api/v1/admin/overview \
  -H "Authorization: Bearer $TENANT_TOKEN"
# Output: 403 Forbidden
```

---

## 5. Automated Test Suite Execution

Run the complete automated test suite covering all 17 test suites and 48 tests:
```bash
node --test tests/
```
Expected output:
```
# tests 48
# suites 17
# pass 48
# fail 0
```
