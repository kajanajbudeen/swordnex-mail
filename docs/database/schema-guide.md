# SWORDNEX MAIL — DATABASE SCHEMA & MULTI-TENANCY GUIDE
SwordNex Technologies Private Limited

## Database Engine
PostgreSQL 16+ with Row-Level Security (RLS) enabled.

## Core Schema Tables (32 Tables)
1. `tenants`: Primary customer organization entities.
2. `tenant_settings`: Tenant-specific storage limits, allowed IP ranges, retention days, MFA enforcement.
3. `tenant_admins`: Links users with administrative ownership over a tenant.
4. `users`: Identity and authentication records (bcrypt password hash, MFA secret).
5. `roles`: System and custom permission roles (`super_admin`, `tenant_admin`, `mailbox_user`, `billing_manager`).
6. `permissions`: Granular permission flags.
7. `role_permissions`: Many-to-many role to permission mappings.
8. `user_roles`: Role assignments per user.
9. `domains`: Customer custom domains associated with a tenant.
10. `domain_verifications`: Cryptographic TXT/CNAME verification tokens with expiration.
11. `domain_dns_records`: Required DNS records (MX, SPF, DKIM, DMARC) with real-time status tracking.
12. `mailboxes`: Provisioned email accounts mapped to Stalwart.
13. `mailbox_aliases`: Secondary email aliases routing to a parent mailbox.
14. `mailbox_forwarding`: External forwarding addresses with local copy toggle.
15. `mailbox_quotas`: Storage thresholds, used bytes, and warning notification markers.
16. `plans`: Commercial pricing tiers (Personal ₹79, Business ₹149, Professional ₹249, Enterprise Custom).
17. `plan_features`: Dynamic feature flags per plan.
18. `subscriptions`: Active recurring subscriptions linked to payment gateways.
19. `subscription_items`: Itemized seats, add-on storage, and dedicated IPs.
20. `invoices`: Compliant invoices with GST/VAT calculations and due dates.
21. `payments`: Captured payment transactions.
22. `payment_webhooks`: Audit log of inbound Razorpay and Stripe webhooks.
23. `usage_metrics`: Daily aggregated telemetry of emails sent, received, storage consumed.
24. `mail_delivery_events`: Detailed delivery log (delivered, bounced, queued, rejected) with bounce codes.
25. `mail_queue_metrics`: Periodic queue health snapshots.
26. `audit_logs`: Immutable security audit log tracking critical administrative and user actions.
27. `login_history`: Login audit with IP, user-agent, geolocation, and status.
28. `device_sessions`: Active device tokens for web, mobile, and desktop clients.
29. `notification_preferences`: User notification choices.
30. `support_tickets`: Built-in customer support ticketing system.
31. `reseller_accounts`: Partner and reseller commission accounts.
32. `api_keys`: Scoped API tokens for tenant developers.

## Row-Level Security (RLS)
Every query executed within a tenant context runs inside a transaction with:
```sql
SET LOCAL app.current_tenant_id = '<tenant-uuid>';
```
Or for Super Admins:
```sql
SET LOCAL app.is_super_admin = 'true';
```
PostgreSQL automatically enforces the `USING (tenant_id = current_setting('app.current_tenant_id'))` policy at the database engine level.
