-- ==============================================================================
-- SWORDNEX MAIL 2.4.2 — ROLLBACK SCRIPT FOR MIGRATION 007
-- Company: SwordNex Technologies Private Limited
-- ==============================================================================

DROP TABLE IF EXISTS corporate_devices CASCADE;
DROP TABLE IF EXISTS payout_idempotency_records CASCADE;
