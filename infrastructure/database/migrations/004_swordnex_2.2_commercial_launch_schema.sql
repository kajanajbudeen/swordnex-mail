-- ==============================================================================
-- SWORDNEX MAIL 2.2 — COMMERCIAL LAUNCH & PRODUCTION HARDENING MIGRATION
-- Company: SwordNex Technologies Private Limited
-- Platform: mail.swordnex.com
-- Version: 2.2.0
-- ==============================================================================

-- 1. Enable Row-Level Security on Multi-Tenant Tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE mailboxes ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE shared_mailboxes ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- 2. Create Tenant Isolation Policies (PostgreSQL RLS)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'org_isolation_policy_mailboxes') THEN
        CREATE POLICY org_isolation_policy_mailboxes ON mailboxes
            AS RESTRICTIVE
            FOR ALL
            USING (org_id = NULLIF(current_setting('app.current_org_id', true), ''));
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'org_isolation_policy_messages') THEN
        CREATE POLICY org_isolation_policy_messages ON email_messages
            AS RESTRICTIVE
            FOR ALL
            USING (org_id = NULLIF(current_setting('app.current_org_id', true), ''));
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'org_isolation_policy_domains') THEN
        CREATE POLICY org_isolation_policy_domains ON domains
            AS RESTRICTIVE
            FOR ALL
            USING (org_id = NULLIF(current_setting('app.current_org_id', true), ''));
    END IF;
END
$$;

-- 3. Employee Onboarding & Offboarding Workflows
CREATE TABLE IF NOT EXISTS employee_workflows (
    id VARCHAR(64) PRIMARY KEY,
    org_id VARCHAR(64) NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(32) NOT NULL, -- 'ONBOARDING' or 'OFFBOARDING'
    status VARCHAR(32) NOT NULL DEFAULT 'IN_PROGRESS', -- 'IN_PROGRESS', 'COMPLETED', 'FAILED'
    transfer_mailbox_to_user_id VARCHAR(64) REFERENCES users(id),
    auto_responder_enabled BOOLEAN DEFAULT FALSE,
    auto_responder_message TEXT,
    forward_to_email VARCHAR(255),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- 4. Team Files & Organization Storage Vault
CREATE TABLE IF NOT EXISTS team_files (
    id VARCHAR(64) PRIMARY KEY,
    org_id VARCHAR(64) NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    uploaded_by_user_id VARCHAR(64) NOT NULL REFERENCES users(id),
    department_id VARCHAR(64) REFERENCES departments(id),
    name VARCHAR(255) NOT NULL,
    size_bytes BIGINT NOT NULL,
    mime_type VARCHAR(128) NOT NULL,
    s3_key VARCHAR(512) NOT NULL,
    version INT DEFAULT 1,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Expiring Guest File Shares
CREATE TABLE IF NOT EXISTS guest_shares (
    id VARCHAR(64) PRIMARY KEY,
    file_id VARCHAR(64) NOT NULL REFERENCES team_files(id) ON DELETE CASCADE,
    created_by_user_id VARCHAR(64) NOT NULL REFERENCES users(id),
    share_token VARCHAR(128) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    max_downloads INT DEFAULT 10,
    download_count INT DEFAULT 0,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_revoked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Email Follow-up Reminders
CREATE TABLE IF NOT EXISTS follow_up_reminders (
    id VARCHAR(64) PRIMARY KEY,
    mailbox_id VARCHAR(64) NOT NULL REFERENCES mailboxes(id) ON DELETE CASCADE,
    message_id VARCHAR(64) NOT NULL REFERENCES email_messages(id) ON DELETE CASCADE,
    thread_id VARCHAR(128) NOT NULL,
    reminder_at TIMESTAMP WITH TIME ZONE NOT NULL,
    condition VARCHAR(32) DEFAULT 'IF_NO_REPLY', -- 'IF_NO_REPLY', 'ALWAYS'
    is_triggered BOOLEAN DEFAULT FALSE,
    is_cancelled BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Read Receipts & Recipient Consent
CREATE TABLE IF NOT EXISTS read_receipts (
    id VARCHAR(64) PRIMARY KEY,
    message_id VARCHAR(64) NOT NULL REFERENCES email_messages(id) ON DELETE CASCADE,
    sender_email VARCHAR(255) NOT NULL,
    recipient_email VARCHAR(255) NOT NULL,
    status VARCHAR(32) DEFAULT 'REQUESTED', -- 'REQUESTED', 'CONSENTED', 'DECLINED', 'SENT'
    consented_at TIMESTAMP WITH TIME ZONE,
    sent_at TIMESTAMP WITH TIME ZONE,
    ip_address VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Priority Inbox Rules & Scoring Heuristics
CREATE TABLE IF NOT EXISTS priority_inbox_rules (
    id VARCHAR(64) PRIMARY KEY,
    mailbox_id VARCHAR(64) NOT NULL REFERENCES mailboxes(id) ON DELETE CASCADE,
    name VARCHAR(128) NOT NULL,
    vip_senders TEXT[] DEFAULT '{}',
    keyword_boosts TEXT[] DEFAULT '{}',
    minimum_score INT DEFAULT 70,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. User Preferences, Keybindings & Notifications
CREATE TABLE IF NOT EXISTS user_preferences (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    keyboard_shortcuts JSONB DEFAULT '{"compose": "c", "archive": "e", "delete": "d", "star": "s", "reply": "r", "forward": "f"}'::jsonb,
    desktop_notifications BOOLEAN DEFAULT TRUE,
    sound_notifications BOOLEAN DEFAULT TRUE,
    unread_reminder_interval_hours INT DEFAULT 24,
    theme VARCHAR(32) DEFAULT 'dark',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. Commercial SaaS Coupons & Promotional Discounts
CREATE TABLE IF NOT EXISTS coupons (
    id VARCHAR(64) PRIMARY KEY,
    code VARCHAR(64) UNIQUE NOT NULL,
    discount_type VARCHAR(32) NOT NULL, -- 'PERCENTAGE' or 'FLAT_INR'
    discount_value NUMERIC(10, 2) NOT NULL,
    max_redemptions INT DEFAULT 100,
    times_redeemed INT DEFAULT 0,
    valid_from TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    valid_until TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. White-label Reseller Portals
CREATE TABLE IF NOT EXISTS reseller_tenants (
    id VARCHAR(64) PRIMARY KEY,
    org_id VARCHAR(64) NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    brand_name VARCHAR(128) NOT NULL,
    custom_cname VARCHAR(255) UNIQUE NOT NULL,
    logo_url VARCHAR(512),
    primary_color VARCHAR(16) DEFAULT '#38bdf8',
    commission_rate_percent NUMERIC(5, 2) DEFAULT 20.00,
    total_revenue_inr NUMERIC(14, 2) DEFAULT 0.00,
    payout_account_info JSONB DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 12. Encryption Key Rotation Logs
CREATE TABLE IF NOT EXISTS key_rotation_logs (
    id VARCHAR(64) PRIMARY KEY,
    secret_type VARCHAR(64) NOT NULL, -- 'ENCRYPTION_KEY', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'
    previous_key_id VARCHAR(64),
    new_key_id VARCHAR(64) NOT NULL,
    rotated_by VARCHAR(64) NOT NULL,
    re_encrypted_records_count INT DEFAULT 0,
    status VARCHAR(32) DEFAULT 'COMPLETED',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 13. Real Mail Delivery Events (No Fabricated Statuses)
CREATE TABLE IF NOT EXISTS delivery_events (
    id VARCHAR(64) PRIMARY KEY,
    message_id VARCHAR(128) NOT NULL,
    recipient VARCHAR(255) NOT NULL,
    event_type VARCHAR(32) NOT NULL, -- 'QUEUED', 'SENT', 'DELIVERED', 'BOUNCED', 'DEFERRED', 'OPENED'
    smtp_response_code INT,
    smtp_response_text TEXT,
    retry_count INT DEFAULT 0,
    next_retry_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indices for performance
CREATE INDEX IF NOT EXISTS idx_employee_workflows_org ON employee_workflows(org_id);
CREATE INDEX IF NOT EXISTS idx_team_files_org ON team_files(org_id);
CREATE INDEX IF NOT EXISTS idx_follow_up_mailbox ON follow_up_reminders(mailbox_id);
CREATE INDEX IF NOT EXISTS idx_read_receipts_message ON read_receipts(message_id);
CREATE INDEX IF NOT EXISTS idx_delivery_events_message ON delivery_events(message_id);
