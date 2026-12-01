-- ==============================================================================
-- SWORDNEX MAIL 2.3 — SAFE ROLLBACK SCRIPT FOR MIGRATION 005
-- Company: SwordNex Technologies Private Limited
-- ==============================================================================

DROP TABLE IF EXISTS suppression_entries CASCADE;
DROP TABLE IF EXISTS transactional_emails CASCADE;
DROP TABLE IF EXISTS relay_api_keys CASCADE;
DROP TABLE IF EXISTS sync_cursors CASCADE;
DROP TABLE IF EXISTS recovery_tokens CASCADE;
DROP TABLE IF EXISTS approval_requests CASCADE;
DROP TABLE IF EXISTS payouts CASCADE;
DROP TABLE IF EXISTS commissions CASCADE;
DROP TABLE IF EXISTS referrals CASCADE;
DROP TABLE IF EXISTS affiliates CASCADE;
DROP TABLE IF EXISTS storage_add_ons CASCADE;
DROP TABLE IF EXISTS subscription_plans CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS permissions CASCADE;
DROP TABLE IF EXISTS roles CASCADE;
