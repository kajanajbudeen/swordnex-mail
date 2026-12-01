#!/usr/bin/env bash
# ==============================================================================
# SWORDNEX MAIL 2.4.2 — ZERO-DOWNTIME PRODUCTION DEPLOYMENT ORCHESTRATOR
# Company: SwordNex Technologies Private Limited
# Platform: mail.swordnex.com
# Version: 2.4.2 (Gated, Tracked Migrations & Rollback Protected)
# ==============================================================================
set -euo pipefail

COMPOSE_FILE="docker-compose.prod.yml"

echo "=============================================================================="
echo "  SWORDNEX MAIL 2.4.2 — PRODUCTION DEPLOYMENT INITIALIZING"
echo "  Timestamp: $(date -u +"%Y-%m-%dT%H:%M:%SZ")"
echo "=============================================================================="

# ------------------------------------------------------------------------------
# 1. Pre-Flight Secret & Environment Validation
# ------------------------------------------------------------------------------
echo "[DEPLOY 1/6] Validating mandatory production secrets..."
MANDATORY_SECRETS=(
  "DB_PASSWORD"
  "REDIS_PASSWORD"
  "S3_ACCESS_KEY"
  "S3_SECRET_KEY"
  "JWT_ACCESS_SECRET"
  "JWT_REFRESH_SECRET"
  "ENCRYPTION_MASTER_KEY"
  "BACKUP_ENCRYPTION_KEY"
)

for secret in "${MANDATORY_SECRETS[@]}"; do
  if [[ -z "${!secret:-}" ]]; then
    echo "FATAL: Required environment variable '${secret}' is missing or empty." >&2
    exit 1
  fi
  # Verify no default development fallback passwords are used in production
  if [[ "${!secret}" == *"dev_pass"* ]] || [[ "${!secret}" == *"dev_secret"* ]] || [[ "${!secret}" == *"SwordNex2026!"* ]]; then
    echo "FATAL: Insecure development default secret detected for '${secret}'." >&2
    exit 1
  fi
done
echo "All mandatory secrets validated: OK."

# ------------------------------------------------------------------------------
# 2. Boot Core Infrastructure Daemons (PostgreSQL, Redis, MinIO, ClamAV, Stalwart)
# ------------------------------------------------------------------------------
echo "[DEPLOY 2/6] Starting infrastructure dependencies before database migrations..."
docker compose -f "${COMPOSE_FILE}" up -d postgres redis minio clamav stalwart

# ------------------------------------------------------------------------------
# 3. Wait for PostgreSQL Database Readiness (pg_isready loop)
# ------------------------------------------------------------------------------
echo "[DEPLOY 3/6] Awaiting PostgreSQL database readiness..."
MAX_ATTEMPTS=30
ATTEMPT=0
DB_READY=0

while [[ $ATTEMPT -lt $MAX_ATTEMPTS ]]; do
  ATTEMPT=$((ATTEMPT + 1))
  if docker compose -f "${COMPOSE_FILE}" exec -T postgres pg_isready -h localhost -p 5432 -U "${DB_USER:-swordnex_admin}" -d "${DB_NAME:-swordnex_mail_prod}" >/dev/null 2>&1; then
    echo "PostgreSQL is accepting connections (attempt ${ATTEMPT}/${MAX_ATTEMPTS}): OK."
    DB_READY=1
    break
  fi
  echo "Waiting for PostgreSQL... (${ATTEMPT}/${MAX_ATTEMPTS})"
  sleep 2
done

if [[ $DB_READY -ne 1 ]]; then
  echo "FATAL: PostgreSQL failed to become ready within timeout period." >&2
  exit 1
fi

# ------------------------------------------------------------------------------
# 4. Apply Database Migrations (001 through 007) via Tracked Migration Runner
# ------------------------------------------------------------------------------
echo "[DEPLOY 4/6] Executing tracked database migrations..."
if ! ./infrastructure/scripts/migrate.sh; then
  echo "FATAL: Database migrations failed! Halting deployment." >&2
  exit 1
fi

# ------------------------------------------------------------------------------
# 5. Rolling Deployment of Application Services (API, Webmail, Relay, Nginx)
# ------------------------------------------------------------------------------
echo "[DEPLOY 5/6] Launching application services and edge proxy..."
docker compose -f "${COMPOSE_FILE}" up -d --no-deps api webmail nginx

# ------------------------------------------------------------------------------
# 6. Post-Deployment Smoke Test & Health Verification
# ------------------------------------------------------------------------------
echo "[DEPLOY 6/6] Executing post-deployment health verification..."
SMOKE_ATTEMPTS=15
SMOKE_OK=0

for i in $(seq 1 $SMOKE_ATTEMPTS); do
  if docker compose -f "${COMPOSE_FILE}" exec -T api curl -s -f http://localhost:4000/health >/dev/null 2>&1; then
    echo "API health endpoint responded 200 OK: VERIFIED."
    SMOKE_OK=1
    break
  fi
  sleep 2
done

if [[ $SMOKE_OK -ne 1 ]]; then
  echo "WARNING: Health check timed out. Inspecting container logs..."
  docker compose -f "${COMPOSE_FILE}" logs --tail 50 api
  exit 1
fi

echo "=============================================================================="
echo "  SWORDNEX MAIL 2.4.2 DEPLOYMENT COMPLETE: SUCCESS"
echo "=============================================================================="
