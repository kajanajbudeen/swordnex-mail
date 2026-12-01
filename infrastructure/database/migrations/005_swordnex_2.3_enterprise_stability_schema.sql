-- ==============================================================================
-- SWORDNEX MAIL 2.3 — ENTERPRISE STABILITY, GRANULAR RBAC & TRANSACTIONAL SCHEMA
-- Company: SwordNex Technologies Private Limited
-- Platform: mail.swordnex.com
-- Version: 2.3.0
-- ==============================================================================

-- 1. Granular Role-Based Access Control (RBAC)
CREATE TABLE IF NOT EXISTS roles (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(64) UNIQUE NOT NULL,
    display_name VARCHAR(128) NOT NULL,
    description TEXT,
    is_system BOOLEAN DEFAULT TRUE,
    org_id VARCHAR(64) REFERENCES organizations(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS permissions (
    id VARCHAR(64) PRIMARY KEY,
    action VARCHAR(64) NOT NULL,
    resource VARCHAR(64) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_perm_action_resource UNIQUE (action, resource)
);

-- Seed core system roles & default permissions
INSERT INTO roles (id, name, display_name, description, is_system)
VALUES 
    ('role_superadmin', 'SUPER_ADMIN', 'Super Administrator', 'Full platform administrative control', true),
    ('role_domainadmin', 'DOMAIN_ADMIN', 'Domain Administrator', 'Domain-scoped administrative control', true),
    ('role_deptadmin', 'DEPT_ADMIN', 'Department Administrator', 'Departmental management and delegation', true),
    ('role_compliance', 'COMPLIANCE_OFFICER', 'Compliance Officer', 'Audit logs, legal hold and retention', true),
    ('role_user', 'USER', 'Standard User', 'Standard corporate webmail access', true)
ON CONFLICT (name) DO NOTHING;

-- 2. Commercial Payments & Transaction Ledger
CREATE TABLE IF NOT EXISTS payments (
    id VARCHAR(64) PRIMARY KEY,
    org_id VARCHAR(64) NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    invoice_id VARCHAR(64) REFERENCES invoices(id),
    amount NUMERIC(12, 2) NOT NULL,
    currency VARCHAR(8) DEFAULT 'INR',
    status VARCHAR(32) DEFAULT 'PENDING', -- PENDING, SUCCESS, FAILED, REFUNDED
    gateway VARCHAR(32) DEFAULT 'RAZORPAY',
    gateway_payment_id VARCHAR(128),
    gateway_order_id VARCHAR(128),
    method VARCHAR(32), -- UPI, NETBANKING, CARD
    gstin VARCHAR(32),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Commercial Subscription Plans Catalog
CREATE TABLE IF NOT EXISTS subscription_plans (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    price_monthly_inr NUMERIC(8, 2) NOT NULL,
    price_annual_inr NUMERIC(8, 2) NOT NULL,
    included_mailboxes INT NOT NULL,
    storage_gb INT NOT NULL,
    features_json TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO subscription_plans (id, name, price_monthly_inr, price_annual_inr, included_mailboxes, storage_gb, features_json)
VALUES
    ('LITE_49', 'SwordNex Lite', 49.00, 499.00, 5, 5, '{"domains":1,"sharedMailbox":1,"aiFeatures":false}'),
    ('BIZ_99', 'SwordNex Business', 99.00, 999.00, 25, 15, '{"domains":5,"sharedMailbox":5,"aiFeatures":true}'),
    ('PRO_199', 'SwordNex Professional', 199.00, 1999.00, 100, 50, '{"domains":unlimited,"sharedMailbox":25,"aiFeatures":true}'),
    ('ENT_CUSTOM', 'SwordNex Enterprise', 0.00, 0.00, 1000, 500, '{"dedicated":true,"sla":"99.99%","compliance":true}')
ON CONFLICT (id) DO NOTHING;

-- 4. Storage & AI Add-Ons
CREATE TABLE IF NOT EXISTS storage_add_ons (
    id VARCHAR(64) PRIMARY KEY,
    org_id VARCHAR(64) NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    storage_gb INT NOT NULL,
    price_inr NUMERIC(8, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Affiliate, Referral & Commission Tracking
CREATE TABLE IF NOT EXISTS affiliates (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code VARCHAR(64) UNIQUE NOT NULL,
    commission_rate NUMERIC(5, 2) DEFAULT 15.00,
    total_earnings NUMERIC(12, 2) DEFAULT 0.00,
    status VARCHAR(32) DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS referrals (
    id VARCHAR(64) PRIMARY KEY,
    affiliate_id VARCHAR(64) NOT NULL REFERENCES affiliates(id) ON DELETE CASCADE,
    referred_org_id VARCHAR(64) UNIQUE NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    commission_earned NUMERIC(10, 2) DEFAULT 0.00,
    status VARCHAR(32) DEFAULT 'CONVERTED',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS commissions (
    id VARCHAR(64) PRIMARY KEY,
    affiliate_id VARCHAR(64) NOT NULL REFERENCES affiliates(id) ON DELETE CASCADE,
    invoice_id VARCHAR(64) NOT NULL REFERENCES invoices(id),
    amount NUMERIC(10, 2) NOT NULL,
    status VARCHAR(32) DEFAULT 'PENDING', -- PENDING, APPROVED, PAID
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payouts (
    id VARCHAR(64) PRIMARY KEY,
    affiliate_id VARCHAR(64) NOT NULL REFERENCES affiliates(id) ON DELETE CASCADE,
    amount NUMERIC(10, 2) NOT NULL,
    reference VARCHAR(128),
    status VARCHAR(32) DEFAULT 'COMPLETED',
    paid_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Multi-Admin Dual Control Approval Requests
CREATE TABLE IF NOT EXISTS approval_requests (
    id VARCHAR(64) PRIMARY KEY,
    action_type VARCHAR(64) NOT NULL,
    requested_by_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    approver_id VARCHAR(64) REFERENCES users(id),
    status VARCHAR(32) DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED
    reason TEXT NOT NULL,
    details_json TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    responded_at TIMESTAMP WITH TIME ZONE
);

-- 7. One-Time Cryptographic Account Recovery Tokens
CREATE TABLE IF NOT EXISTS recovery_tokens (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(128) UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. External Email Incremental Sync Cursors
CREATE TABLE IF NOT EXISTS sync_cursors (
    id VARCHAR(64) PRIMARY KEY,
    connected_account_id VARCHAR(64) UNIQUE NOT NULL REFERENCES connected_accounts(id) ON DELETE CASCADE,
    folder_name VARCHAR(128) NOT NULL,
    last_synced_uid BIGINT DEFAULT 0,
    highest_mod_seq BIGINT DEFAULT 0,
    last_sync_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. Transactional SMTP Relay Service & API
CREATE TABLE IF NOT EXISTS relay_api_keys (
    id VARCHAR(64) PRIMARY KEY,
    org_id VARCHAR(64) NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(128) NOT NULL,
    key_prefix VARCHAR(16) NOT NULL,
    key_hash VARCHAR(128) UNIQUE NOT NULL,
    allowed_ips VARCHAR(512),
    rate_limit INT DEFAULT 1000, -- max emails / hour
    is_active BOOLEAN DEFAULT TRUE,
    last_used_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS transactional_emails (
    id VARCHAR(64) PRIMARY KEY,
    api_key_id VARCHAR(64) NOT NULL REFERENCES relay_api_keys(id) ON DELETE CASCADE,
    sender_email VARCHAR(255) NOT NULL,
    recipient_email VARCHAR(255) NOT NULL,
    subject VARCHAR(512) NOT NULL,
    status VARCHAR(32) DEFAULT 'QUEUED', -- QUEUED, SENT, DELIVERED, BOUNCED, DROPPED
    smtp_message_id VARCHAR(255),
    error_message TEXT,
    opened_at TIMESTAMP WITH TIME ZONE,
    clicked_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS suppression_entries (
    id VARCHAR(64) PRIMARY KEY,
    org_id VARCHAR(64) NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    reason VARCHAR(32) NOT NULL, -- HARD_BOUNCE, SPAM_COMPLAINT, UNSUBSCRIBE
    source VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_suppression_org_email UNIQUE (org_id, email)
);

-- 10. Enable PostgreSQL Row-Level Security on New Tenant Tables
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE storage_add_ons ENABLE ROW LEVEL SECURITY;
ALTER TABLE relay_api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppression_entries ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'org_isolation_policy_payments') THEN
        CREATE POLICY org_isolation_policy_payments ON payments
            AS RESTRICTIVE FOR ALL
            USING (org_id = NULLIF(current_setting('app.current_org_id', true), ''));
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'org_isolation_policy_relay') THEN
        CREATE POLICY org_isolation_policy_relay ON relay_api_keys
            AS RESTRICTIVE FOR ALL
            USING (org_id = NULLIF(current_setting('app.current_org_id', true), ''));
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'org_isolation_policy_suppression') THEN
        CREATE POLICY org_isolation_policy_suppression ON suppression_entries
            AS RESTRICTIVE FOR ALL
            USING (org_id = NULLIF(current_setting('app.current_org_id', true), ''));
    END IF;
END
$$;

-- Indices for rapid lookup
CREATE INDEX IF NOT EXISTS idx_payments_org ON payments(org_id);
CREATE INDEX IF NOT EXISTS idx_affiliates_user ON affiliates(user_id);
CREATE INDEX IF NOT EXISTS idx_referrals_affiliate ON referrals(affiliate_id);
CREATE INDEX IF NOT EXISTS idx_relay_keys_org ON relay_api_keys(org_id);
CREATE INDEX IF NOT EXISTS idx_trans_emails_key ON transactional_emails(api_key_id);
CREATE INDEX IF NOT EXISTS idx_suppression_email ON suppression_entries(email);
