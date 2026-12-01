-- ==============================================================================
-- SWORDNEX MAIL 2.5.0 — ROLLBACK MIGRATION 008
-- Reverts Migration Tables and Restores Database Schema to 2.4.2 State
-- Company: SwordNex Technologies Private Limited
-- ==============================================================================

DROP TABLE IF EXISTS "migration_audit_logs" CASCADE;
DROP TABLE IF EXISTS "migration_verifications" CASCADE;
DROP TABLE IF EXISTS "migration_schedules" CASCADE;
DROP TABLE IF EXISTS "migration_reports" CASCADE;
DROP TABLE IF EXISTS "migration_credentials" CASCADE;
DROP TABLE IF EXISTS "migration_errors" CASCADE;
DROP TABLE IF EXISTS "migration_checkpoints" CASCADE;
DROP TABLE IF EXISTS "migration_items" CASCADE;
DROP TABLE IF EXISTS "migration_folder_mappings" CASCADE;
DROP TABLE IF EXISTS "migration_mailbox_mappings" CASCADE;
DROP TABLE IF EXISTS "migration_sources" CASCADE;
DROP TABLE IF EXISTS "migration_batches" CASCADE;
DROP TABLE IF EXISTS migration_batches CASCADE;

ALTER TABLE IF EXISTS "migration_jobs"
  DROP COLUMN IF EXISTS "batch_id",
  DROP COLUMN IF EXISTS "source_port",
  DROP COLUMN IF EXISTS "bytes_total",
  DROP COLUMN IF EXISTS "bytes_transferred",
  DROP COLUMN IF EXISTS "is_incremental",
  DROP COLUMN IF EXISTS "updated_at";
