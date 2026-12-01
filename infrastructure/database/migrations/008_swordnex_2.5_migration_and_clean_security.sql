-- ==============================================================================
-- SWORDNEX MAIL 2.5.0 — DATABASE MIGRATION 008
-- Enterprise Mail Migration Center, Checkpointing & Zero-Trust RLS Hardening
-- Company: SwordNex Technologies Private Limited
-- Platform: mail.swordnex.com
-- ==============================================================================

-- 1. Extend MigrationStatus enum with CANCELLED
ALTER TYPE "MigrationStatus" ADD VALUE IF NOT EXISTS 'CANCELLED';

-- 2. Alter existing migration_jobs table to add enterprise tracking columns
ALTER TABLE IF EXISTS "migration_jobs" 
  ADD COLUMN IF NOT EXISTS "batch_id" VARCHAR(64),
  ADD COLUMN IF NOT EXISTS "source_port" INTEGER DEFAULT 993,
  ADD COLUMN IF NOT EXISTS "bytes_total" BIGINT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "bytes_transferred" BIGINT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "is_incremental" BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP;

-- 3. Create Migration Batches Table
CREATE TABLE IF NOT EXISTS "migration_batches" (
  "id" VARCHAR(64) PRIMARY KEY,
  "organization_id" VARCHAR(64) NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "name" VARCHAR(255) NOT NULL,
  "status" "MigrationStatus" NOT NULL DEFAULT 'PENDING',
  "total_mailboxes" INTEGER NOT NULL DEFAULT 0,
  "completed_mailboxes" INTEGER NOT NULL DEFAULT 0,
  "failed_mailboxes" INTEGER NOT NULL DEFAULT 0,
  "started_at" TIMESTAMP(3),
  "completed_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_mig_batch_org" ON "migration_batches"("organization_id");

-- 4. Create Migration Sources Table
CREATE TABLE IF NOT EXISTS "migration_sources" (
  "id" VARCHAR(64) PRIMARY KEY,
  "organization_id" VARCHAR(64) NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "provider" VARCHAR(64) NOT NULL,
  "host" VARCHAR(255) NOT NULL,
  "port" INTEGER NOT NULL DEFAULT 993,
  "auth_type" VARCHAR(32) NOT NULL DEFAULT 'PASSWORD',
  "use_tls" BOOLEAN NOT NULL DEFAULT true,
  "is_verified" BOOLEAN NOT NULL DEFAULT false,
  "max_concurrency" INTEGER NOT NULL DEFAULT 5,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_mig_source_org" ON "migration_sources"("organization_id");

-- 5. Create Migration Mailbox Mappings Table
CREATE TABLE IF NOT EXISTS "migration_mailbox_mappings" (
  "id" VARCHAR(64) PRIMARY KEY,
  "job_id" VARCHAR(64) NOT NULL,
  "batch_id" VARCHAR(64),
  "organization_id" VARCHAR(64) NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "source_email" VARCHAR(255) NOT NULL,
  "destination_email" VARCHAR(255) NOT NULL,
  "status" "MigrationStatus" NOT NULL DEFAULT 'PENDING',
  "items_migrated" INTEGER NOT NULL DEFAULT 0,
  "items_failed" INTEGER NOT NULL DEFAULT 0,
  "bytes_transferred" BIGINT NOT NULL DEFAULT 0,
  "started_at" TIMESTAMP(3),
  "completed_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_mig_mapping_org" ON "migration_mailbox_mappings"("organization_id");
CREATE INDEX IF NOT EXISTS "idx_mig_mapping_job" ON "migration_mailbox_mappings"("job_id");

-- 6. Create Migration Folder Mappings Table
CREATE TABLE IF NOT EXISTS "migration_folder_mappings" (
  "id" VARCHAR(64) PRIMARY KEY,
  "mapping_id" VARCHAR(64) NOT NULL REFERENCES "migration_mailbox_mappings"("id") ON DELETE CASCADE,
  "organization_id" VARCHAR(64) NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "source_folder" VARCHAR(255) NOT NULL,
  "destination_folder" VARCHAR(255) NOT NULL,
  "is_excluded" BOOLEAN NOT NULL DEFAULT false,
  "items_total" INTEGER NOT NULL DEFAULT 0,
  "items_migrated" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_mig_folder_org" ON "migration_folder_mappings"("organization_id");

-- 7. Create Migration Items Table
CREATE TABLE IF NOT EXISTS "migration_items" (
  "id" VARCHAR(64) PRIMARY KEY,
  "mapping_id" VARCHAR(64) NOT NULL REFERENCES "migration_mailbox_mappings"("id") ON DELETE CASCADE,
  "organization_id" VARCHAR(64) NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "source_uid" VARCHAR(128) NOT NULL,
  "message_id_header" VARCHAR(255),
  "subject" VARCHAR(512),
  "size_bytes" INTEGER NOT NULL DEFAULT 0,
  "status" VARCHAR(32) NOT NULL DEFAULT 'MIGRATED',
  "checksum_sha256" VARCHAR(64),
  "migrated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_mig_items_org" ON "migration_items"("organization_id");
CREATE INDEX IF NOT EXISTS "idx_mig_items_uid" ON "migration_items"("mapping_id", "source_uid");

-- 8. Create Migration Checkpoints Table
CREATE TABLE IF NOT EXISTS "migration_checkpoints" (
  "id" VARCHAR(64) PRIMARY KEY,
  "mapping_id" VARCHAR(64) NOT NULL REFERENCES "migration_mailbox_mappings"("id") ON DELETE CASCADE,
  "organization_id" VARCHAR(64) NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "folder_name" VARCHAR(255) NOT NULL,
  "last_uid_processed" VARCHAR(128) NOT NULL,
  "uid_validity" VARCHAR(64),
  "highest_mod_seq" VARCHAR(64),
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "uq_checkpoint_folder" UNIQUE ("mapping_id", "folder_name")
);
CREATE INDEX IF NOT EXISTS "idx_mig_chk_org" ON "migration_checkpoints"("organization_id");

-- 9. Create Migration Errors Table
CREATE TABLE IF NOT EXISTS "migration_errors" (
  "id" VARCHAR(64) PRIMARY KEY,
  "job_id" VARCHAR(64) NOT NULL,
  "mapping_id" VARCHAR(64),
  "organization_id" VARCHAR(64) NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "item_identifier" VARCHAR(255),
  "error_code" VARCHAR(64) NOT NULL,
  "error_message" TEXT NOT NULL,
  "retry_count" INTEGER NOT NULL DEFAULT 0,
  "is_resolved" BOOLEAN NOT NULL DEFAULT false,
  "occurred_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_mig_err_org" ON "migration_errors"("organization_id");

-- 10. Create Migration Credentials Table (Encrypted)
CREATE TABLE IF NOT EXISTS "migration_credentials" (
  "id" VARCHAR(64) PRIMARY KEY,
  "source_id" VARCHAR(64) NOT NULL REFERENCES "migration_sources"("id") ON DELETE CASCADE,
  "organization_id" VARCHAR(64) NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "encrypted_secret" TEXT NOT NULL,
  "key_version" INTEGER NOT NULL DEFAULT 1,
  "credential_type" VARCHAR(32) NOT NULL DEFAULT 'APP_PASSWORD',
  "expires_at" TIMESTAMP(3),
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_mig_cred_org" ON "migration_credentials"("organization_id");

-- 11. Create Migration Reports Table
CREATE TABLE IF NOT EXISTS "migration_reports" (
  "id" VARCHAR(64) PRIMARY KEY,
  "job_id" VARCHAR(64) NOT NULL,
  "batch_id" VARCHAR(64),
  "organization_id" VARCHAR(64) NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "total_duration_secs" INTEGER NOT NULL DEFAULT 0,
  "total_bytes_transferred" BIGINT NOT NULL DEFAULT 0,
  "total_messages_migrated" INTEGER NOT NULL DEFAULT 0,
  "total_errors" INTEGER NOT NULL DEFAULT 0,
  "report_pdf_url" VARCHAR(512),
  "generated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_mig_report_org" ON "migration_reports"("organization_id");

-- 12. Create Migration Schedules Table
CREATE TABLE IF NOT EXISTS "migration_schedules" (
  "id" VARCHAR(64) PRIMARY KEY,
  "organization_id" VARCHAR(64) NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "job_id" VARCHAR(64) NOT NULL,
  "cron_schedule" VARCHAR(64) NOT NULL,
  "next_sync_at" TIMESTAMP(3),
  "is_incremental" BOOLEAN NOT NULL DEFAULT true,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_mig_sched_org" ON "migration_schedules"("organization_id");

-- 13. Create Migration Verifications Table
CREATE TABLE IF NOT EXISTS "migration_verifications" (
  "id" VARCHAR(64) PRIMARY KEY,
  "job_id" VARCHAR(64) NOT NULL,
  "organization_id" VARCHAR(64) NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "source_item_count" INTEGER NOT NULL DEFAULT 0,
  "destination_item_count" INTEGER NOT NULL DEFAULT 0,
  "checksum_match_ratio" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
  "discrepancy_count" INTEGER NOT NULL DEFAULT 0,
  "verified_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "status" VARCHAR(32) NOT NULL DEFAULT 'PASSED'
);
CREATE INDEX IF NOT EXISTS "idx_mig_verif_org" ON "migration_verifications"("organization_id");

-- 14. Create Migration Audit Logs Table
CREATE TABLE IF NOT EXISTS "migration_audit_logs" (
  "id" VARCHAR(64) PRIMARY KEY,
  "organization_id" VARCHAR(64) NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
  "actor_id" VARCHAR(64) NOT NULL,
  "action" VARCHAR(64) NOT NULL,
  "target_type" VARCHAR(64) NOT NULL DEFAULT 'MIGRATION_JOB',
  "target_id" VARCHAR(64) NOT NULL,
  "ip_address" VARCHAR(45),
  "user_agent" VARCHAR(255),
  "details" JSONB,
  "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_mig_audit_org" ON "migration_audit_logs"("organization_id");

-- ==============================================================================
-- ZERO-TRUST ROW LEVEL SECURITY (RLS) FOR ALL 12 MIGRATION TABLES
-- ==============================================================================

DO $$
DECLARE
  t TEXT;
  migration_tables TEXT[] := ARRAY[
    'migration_batches',
    'migration_sources',
    'migration_mailbox_mappings',
    'migration_folder_mappings',
    'migration_items',
    'migration_checkpoints',
    'migration_errors',
    'migration_credentials',
    'migration_reports',
    'migration_schedules',
    'migration_verifications',
    'migration_audit_logs'
  ];
BEGIN
  FOREACH t IN ARRAY migration_tables LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', t);
    
    -- Drop policy if exists then recreate
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I;', 'policy_' || t || '_tenant_isolation', t);
    EXECUTE format('CREATE POLICY %I ON %I FOR ALL USING (organization_id = NULLIF(current_setting(''app.current_org_id'', true), ''''));', 'policy_' || t || '_tenant_isolation', t);
  END LOOP;
END $$;
