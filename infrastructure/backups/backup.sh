#!/usr/bin/env bash
# ============================================================================
# SWORDNEX MAIL — PRODUCTION AUTOMATED BACKUP SCRIPT
# Company: SwordNex Technologies Private Limited
# Targets: PostgreSQL Database, Stalwart RocksDB Directory, DKIM Keys
# Encryption: AES-256-CBC via OpenSSL
# ============================================================================

set -euo pipefail

BACKUP_DATE=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="${BACKUP_DIR:-/opt/swordnex/backups}"
BACKUP_ARCHIVE="${BACKUP_DIR}/swordnex_backup_${BACKUP_DATE}.tar.gz"
BACKUP_ENC="${BACKUP_ARCHIVE}.enc"
ENCRYPTION_KEY="${BACKUP_ENCRYPTION_KEY:-$(cat /opt/swordnex/secrets/backup.key 2>/dev/null || echo 'swordnex_backup_encryption_secret_key_2026')}"

mkdir -p "${BACKUP_DIR}/temp_${BACKUP_DATE}"

echo "[$(date)] Starting SwordNex Mail Backup..."

# 1. Dump PostgreSQL Database
echo "[$(date)] Backing up PostgreSQL multi-tenant database..."
PGPASSWORD="${DB_PASSWORD:-swordnex_secure_dev_pass_2026}" pg_dump \
  -h "${DB_HOST:-localhost}" \
  -U "${DB_USER:-swordnex_admin}" \
  -d "${DB_NAME:-swordnex_mail_db}" \
  -F c -b -v \
  -f "${BACKUP_DIR}/temp_${BACKUP_DATE}/postgres_dump.dump"

# 2. Backup DKIM Keys & Config
echo "[$(date)] Backing up DKIM keys and configs..."
cp -r /opt/swordnex-mail/infrastructure/stalwart/dkim "${BACKUP_DIR}/temp_${BACKUP_DATE}/dkim" 2>/dev/null || true
cp /opt/swordnex-mail/infrastructure/stalwart/config.toml "${BACKUP_DIR}/temp_${BACKUP_DATE}/config.toml" 2>/dev/null || true

# 3. Create compressed archive
echo "[$(date)] Compressing archive..."
tar -czf "${BACKUP_ARCHIVE}" -C "${BACKUP_DIR}/temp_${BACKUP_DATE}" .

# 4. Encrypt archive with OpenSSL AES-256
echo "[$(date)] Encrypting archive with AES-256..."
openssl enc -aes-256-cbc -salt -pbkdf2 \
  -in "${BACKUP_ARCHIVE}" \
  -out "${BACKUP_ENC}" \
  -pass "pass:${ENCRYPTION_KEY}"

# 5. Cleanup plain text unencrypted files
rm -rf "${BACKUP_DIR}/temp_${BACKUP_DATE}" "${BACKUP_ARCHIVE}"

# 6. Upload encrypted backup to offsite S3 / Cold Storage
if command -v aws >/dev/null 2>&1; then
  echo "[$(date)] Uploading encrypted archive to offsite S3 backup bucket..."
  aws s3 cp "${BACKUP_ENC}" "s3://${S3_BUCKET_BACKUPS:-swordnex-backups}/daily/$(basename "${BACKUP_ENC}")"
fi

# 7. Prune backups older than retention policy (30 days)
find "${BACKUP_DIR}" -type f -name "swordnex_backup_*.tar.gz.enc" -mtime +30 -exec rm {} +

echo "[$(date)] SwordNex Mail Backup completed successfully: ${BACKUP_ENC}"
