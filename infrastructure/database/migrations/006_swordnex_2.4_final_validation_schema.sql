-- ==============================================================================
-- SWORDNEX MAIL 2.4 — FINAL PRODUCTION VALIDATION & COMMERCIAL RELEASE SCHEMA
-- Company: SwordNex Technologies Private Limited
-- Platform: mail.swordnex.com
-- Version: 2.4.0
-- ==============================================================================

-- 1. Explicit Group Members Join Table
CREATE TABLE IF NOT EXISTS group_members (
    id VARCHAR(64) PRIMARY KEY,
    group_id VARCHAR(64) NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    user_id VARCHAR(64) REFERENCES users(id) ON DELETE SET NULL,
    email VARCHAR(255) NOT NULL,
    role VARCHAR(32) DEFAULT 'MEMBER', -- 'OWNER', 'MODERATOR', 'MEMBER'
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_group_member_email UNIQUE (group_id, email)
);

-- 2. Explicit Message-to-Label Normalization Join Table
CREATE TABLE IF NOT EXISTS message_labels (
    id VARCHAR(64) PRIMARY KEY,
    message_id VARCHAR(64) NOT NULL REFERENCES email_messages(id) ON DELETE CASCADE,
    label_id VARCHAR(64) NOT NULL REFERENCES labels(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_message_label UNIQUE (message_id, label_id)
);

-- 3. Row-Level Security on Group Members and Message Labels
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_labels ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'org_isolation_policy_group_members') THEN
        CREATE POLICY org_isolation_policy_group_members ON group_members
            AS RESTRICTIVE FOR ALL
            USING (
                group_id IN (
                    SELECT g.id FROM groups g
                    JOIN domains d ON g.domain_id = d.id
                    WHERE d.org_id = NULLIF(current_setting('app.current_org_id', true), '')
                )
            );
    END IF;
END
$$;

-- 4. Indices for Performance
CREATE INDEX IF NOT EXISTS idx_group_members_group ON group_members(group_id);
CREATE INDEX IF NOT EXISTS idx_group_members_email ON group_members(email);
CREATE INDEX IF NOT EXISTS idx_message_labels_message ON message_labels(message_id);
CREATE INDEX IF NOT EXISTS idx_message_labels_label ON message_labels(label_id);

