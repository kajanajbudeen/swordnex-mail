#!/usr/bin/env bash
# ==============================================================================
# SWORDNEX MAIL 2.4.2 — TRACKED DATABASE MIGRATION RUNNER WITH AUTOMATIC ROLLBACK
# Company: SwordNex Technologies Private Limited
# Supports fresh installations and existing production upgrades
# ==============================================================================
set -euo pipefail

COMPOSE_FILE="docker-compose.prod.yml"
MIGRATIONS_DIR="infrastructure/database/migrations"
DB_USER="${DB_USER:-swordnex_admin}"
DB_NAME="${DB_NAME:-swordnex_mail_prod}"

echo "[MIGRATE] Initializing tracked migration execution on ${DB_NAME}..."

# 1. Ensure migration tracking table exists
docker compose -f "${COMPOSE_FILE}" exec -T postgres psql -U "${DB_USER}" -d "${DB_NAME}" -c "
CREATE TABLE IF NOT EXISTS _swordnex_schema_migrations (
    id SERIAL PRIMARY KEY,
    migration_name VARCHAR(255) NOT NULL UNIQUE,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    checksum VARCHAR(64)
);
" >/dev/null

MIGRATION_FILES=(
  "001_initial_schema.sql"
  "002_swordnex_2.0_schema.sql"
  "003_swordnex_2.1_expanded_schema.sql"
  "004_swordnex_2.2_commercial_launch_schema.sql"
  "005_swordnex_2.3_enterprise_stability_schema.sql"
  "006_swordnex_2.4_final_validation_schema.sql"
  "007_swordnex_2.4.2_release_blocker_resolution.sql"
)

for mig in "${MIGRATION_FILES[@]}"; do
  # Check if migration was already applied
  APPLIED=$(docker compose -f "${COMPOSE_FILE}" exec -T postgres psql -U "${DB_USER}" -d "${DB_NAME}" -t -A -c "
    SELECT COUNT(*) FROM _swordnex_schema_migrations WHERE migration_name = '${mig}';
  ")

  if [[ "${APPLIED}" == "1" ]]; then
    echo "[MIGRATE] Skipping already applied migration: ${mig}"
    continue
  fi

  echo "[MIGRATE] Applying pending migration: ${mig}..."
  MIG_PATH="${MIGRATIONS_DIR}/${mig}"

  if ! docker compose -f "${COMPOSE_FILE}" exec -T postgres psql -U "${DB_USER}" -d "${DB_NAME}" < "${MIG_PATH}"; then
    echo "ERROR: Failed applying migration ${mig}!" >&2
    echo "Attempting failure rollback..." >&2

    # If migration 007 failed, run rollback script
    if [[ "${mig}" == "007_swordnex_2.4.2_release_blocker_resolution.sql" ]]; then
      docker compose -f "${COMPOSE_FILE}" exec -T postgres psql -U "${DB_USER}" -d "${DB_NAME}" < "${MIGRATIONS_DIR}/007_rollback_swordnex_2.4.2.sql" || true
    fi
    exit 1
  fi

  # Record successful migration
  docker compose -f "${COMPOSE_FILE}" exec -T postgres psql -U "${DB_USER}" -d "${DB_NAME}" -c "
    INSERT INTO _swordnex_schema_migrations (migration_name) VALUES ('${mig}');
  " >/dev/null
  echo "[MIGRATE] Migration ${mig} applied and recorded successfully."
done

echo "[MIGRATE] All database migrations verified and up to date."
