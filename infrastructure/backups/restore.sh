#!/usr/bin/env bash
# ============================================================================
# SWORDNEX MAIL — PRODUCTION RESTORATION & DISASTER RECOVERY SCRIPT
# Company: SwordNex Technologies Private Limited
# ============================================================================

set -euo pipefail

if [ "$#" -ne 1 ]; then
    echo "Usage: $0 <path-to-encrypted-backup-file.tar.gz.enc>"
    exit 1
fi

BACKUP_ENC="$1"
RESTORE_DIR="/tmp/swordnex_restore_$(date +%s)"
ENCRYPTION_KEY="${BACKUP_ENCRYPTION_KEY:-$(cat /opt/swordnex/secrets/backup.key 2>/dev/null || echo 'swordnex_backup_encryption_secret_key_2026')}"

mkdir -p "${RESTORE_DIR}"

echo "[$(date)] Decrypting backup archive..."
openssl enc -d -aes-256-cbc -pbkdf2 \
  -in "${BACKUP_ENC}" \
  -out "${RESTORE_DIR}/backup.tar.gz" \
  -pass "pass:${ENCRYPTION_KEY}"

echo "[$(date)] Unpacking archive..."
tar -xzf "${RESTORE_DIR}/backup.tar.gz" -C "${RESTORE_DIR}"

echo "[$(date)] Restoring PostgreSQL database..."
PGPASSWORD="${DB_PASSWORD:-swordnex_secure_dev_pass_2026}" pg_restore \
  -h "${DB_HOST:-localhost}" \
  -U "${DB_USER:-swordnex_admin}" \
  -d "${DB_NAME:-swordnex_mail_db}" \
  --clean --if-exists \
  "${RESTORE_DIR}/postgres_dump.dump"

if [ -d "${RESTORE_DIR}/dkim" ]; then
  echo "[$(date)] Restoring DKIM keys..."
  cp -r "${RESTORE_DIR}/dkim/"* /opt/swordnex-mail/infrastructure/stalwart/dkim/
fi

rm -rf "${RESTORE_DIR}"
echo "[$(date)] Restoration process completed successfully."
