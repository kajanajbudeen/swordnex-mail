# SwordNex Mail — Ubuntu 22.04 LTS Production VPS Deployment Guide

**Target Domain:** `mail.swordnex.com` & `api.swordnex.com`  
**Company:** SwordNex Technologies Private Limited  
**Platform Architecture:** Multi-Tenant Email SaaS + Webmail Client (React/Vite) + Stalwart / Mailcow Engine + PostgreSQL 16 + Redis 7  

---

## 1. Server Prerequisites

- **OS:** Clean Ubuntu 22.04 LTS x64 (Hetzner, OVH, AWS EC2, or DigitalOcean)
- **Minimum Hardware:**
  - 2 vCPU, 4GB RAM (8GB recommended if hosting multi-tenant clamav/rspamd)
  - 40GB+ NVMe SSD
- **Network Requirements:**
  - Dedicated Static Public IPv4 (and IPv6 if available)
  - **Crucial:** Port 25 (outbound & inbound SMTP) unblocked by your VPS hosting provider. *(Request PTR / rDNS delegation from your VPS control panel before launch)*.

---

## 2. DNS Records Configuration Blueprint

Configure the following records in your DNS manager (e.g., Cloudflare, AWS Route 53, or Namecheap):

| Type | Name / Host | Value / Target | Priority | TTL | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **A** | `mail` | `<YOUR_SERVER_STATIC_IP>` | - | Auto | Webmail interface (`mail.swordnex.com`) |
| **A** | `api` | `<YOUR_SERVER_STATIC_IP>` | - | Auto | SaaS REST API (`api.swordnex.com`) |
| **A** | `mx1` | `<YOUR_SERVER_STATIC_IP>` | - | Auto | Primary SMTP Host (`mx1.swordnex.com`) |
| **MX** | `@` (root) | `mx1.swordnex.com.` | `10` | 300 | Primary MX mail routing |
| **TXT** | `@` (root) | `v=spf1 mx ip4:<YOUR_SERVER_STATIC_IP> include:_spf.swordnex.com ~all` | - | 300 | SPF Authenticated senders |
| **TXT** | `_dmarc` | `v=DMARC1; p=quarantine; pct=100; rua=mailto:dmarc@swordnex.com` | - | 300 | DMARC Anti-phishing policy |
| **TXT** | `swordnex._domainkey` | `v=DKIM1; k=rsa; p=<GENERATE_VIA_API_OR_SCRIPT>` | - | 300 | 2048-bit RSA DKIM Key |
| **PTR** | Reverse DNS | `mx1.swordnex.com` | - | ISP | Inbound server reputation (set in VPS host panel) |

---

## 3. Server Preparation & Docker Installation

SSH into your clean Ubuntu 22.04 server as `root`:

```bash
# Update system packages
apt update && apt upgrade -y
apt install -y curl git ufw fail2ban certbot

# Set system hostname
hostnamectl set-hostname mail.swordnex.com

# Configure UFW Firewall
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp    # SSH
ufw allow 80/tcp    # HTTP (Let's Encrypt renewal)
ufw allow 443/tcp   # HTTPS (Webmail & API)
ufw allow 25/tcp    # SMTP Inbound
ufw allow 587/tcp   # SMTP Submission (STARTTLS)
ufw allow 465/tcp   # SMTPS (Implicit TLS)
ufw allow 993/tcp   # IMAPS (Encrypted IMAP)
ufw --force enable

# Install Docker Engine and Docker Compose Plugin
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
usermod -aG docker ubuntu
```

---

## 4. Deploying SwordNex Mail Repository

```bash
# Clone the SwordNex Mail monorepo
cd /opt
git clone https://github.com/SwordNex-Technologies/swordnex-mail.git
cd /opt/swordnex-mail

# Setup environment secrets
cp .env.example .env
nano .env
```

Ensure production secrets are generated:
```bash
# Generate a cryptographically secure JWT Secret:
openssl rand -hex 32
# Generate DB & Redis passwords:
openssl rand -hex 16
```

---

## 5. SSL / TLS Certificate Provisioning (Let's Encrypt)

Before starting the Nginx container, obtain the SSL certificates:

```bash
# Stop any temporary web server
systemctl stop nginx 2>/dev/null || true

# Request wildcard or multi-domain certificate
certbot certonly --standalone \
  -d mail.swordnex.com \
  -d api.swordnex.com \
  --email security@swordnex.com \
  --agree-tos \
  --non-interactive
```

Verify certificate output in `/etc/letsencrypt/live/mail.swordnex.com/`.

---

## 6. DKIM Key Generation

Generate a dedicated 2048-bit RSA DKIM key for `swordnex.com`:

```bash
# Run the built-in generator
node scripts/generate-dkim.js swordnex.com swordnex
```
Copy the printed `v=DKIM1; k=rsa; p=...` string into your DNS provider TXT record for `swordnex._domainkey`.

---

## 7. Starting the Full Stack

```bash
# Build and launch all container services in background
docker compose up -d --build

# Verify container status
docker compose ps
```

Expected healthy services:
- `swordnex-webmail` (Port 3000 -> 80)
- `swordnex-api` (Port 4000)
- `swordnex-postgres` (Port 5432)
- `swordnex-redis` (Port 6379)
- `swordnex-minio` (Port 9000, 9001)
- `swordnex-stalwart` (Ports 25, 587, 465, 993, 8080)
- `swordnex-nginx` (Ports 80, 443)

---

## 8. Verifying Deliverability & Health

1. Open your browser and navigate to `https://mail.swordnex.com`.
2. Sign in with the primary administrator account:
   - **Email:** `admin@swordnex.com`
   - **Password:** `<YOUR_CONFIGURED_PASSWORD>`
3. Send a test email to [mail-tester.com](https://www.mail-tester.com) or an external Gmail address.
4. Verify your deliverability score: You should achieve **10/10** with valid SPF, DKIM-2048, and DMARC passes.
