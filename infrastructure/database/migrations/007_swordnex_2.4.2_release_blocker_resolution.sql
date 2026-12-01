-- ==============================================================================
-- SWORDNEX MAIL 2.4.2 — FINAL RELEASE BLOCKER RESOLUTION SCHEMA
-- Company: SwordNex Technologies Private Limited
-- Platform: mail.swordnex.com
-- Version: 2.4.2
-- ==============================================================================

-- 1. Create Payout & Payment Idempotency Records Table
CREATE TABLE IF NOT EXISTS payout_idempotency_records (
    id VARCHAR(64) PRIMARY KEY,
    idempotency_key VARCHAR(128) NOT NULL UNIQUE,
    payout_type VARCHAR(32) NOT NULL, -- 'RESELLER' or 'AFFILIATE'
    target_id VARCHAR(64) NOT NULL,
    amount_inr NUMERIC(12, 2) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'SETTLED', -- 'PROCESSING', 'SETTLED', 'FAILED'
    reference_id VARCHAR(128),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    locked_until TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_payout_idemp_key ON payout_idempotency_records(idempotency_key);
CREATE INDEX IF NOT EXISTS idx_payout_target_type ON payout_idempotency_records(target_id, payout_type);

-- 2. Create Corporate Devices Management Table
CREATE TABLE IF NOT EXISTS corporate_devices (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_name VARCHAR(255) NOT NULL,
    device_type VARCHAR(32) NOT NULL, -- 'ANDROID', 'IOS', 'WINDOWS', 'MACOS', 'LINUX'
    client_version VARCHAR(32) NOT NULL,
    os_version VARCHAR(64),
    is_wiped BOOLEAN DEFAULT FALSE,
    is_revoked BOOLEAN DEFAULT FALSE,
    wipe_requested_at TIMESTAMP WITH TIME ZONE,
    last_seen_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_devices_user ON corporate_devices(user_id);
CREATE INDEX IF NOT EXISTS idx_devices_wipe ON corporate_devices(is_wiped);

-- 3. Force Row Level Security on Tenant Tables (Prevents Table Owner Bypass)
DO $$
DECLARE
    tbl text;
    tables text[] := ARRAY[
        'mailboxes', 'folders', 'labels', 'email_messages', 'attachments', 
        'drafts', 'tasks', 'calendar_events', 'contacts', 'shared_mailboxes', 
        'group_members', 'message_labels', 'relay_api_keys', 'dlp_policies', 
        'legal_holds', 'retention_policies', 'quarantine_messages', 'conversation_notes', 
        'meeting_rooms', 'room_bookings', 'booking_links', 'contact_groups', 
        'oauth_credentials', 'sync_jobs', 'employee_workflows', 'team_files', 
        'guest_shares', 'follow_up_reminders', 'read_receipts', 'delivery_events', 
        'priority_inbox_rules'
    ];
BEGIN
    FOREACH tbl IN ARRAY tables LOOP
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = tbl) THEN
            EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
            EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
        END IF;
    END LOOP;
END
$$;
