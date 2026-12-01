# SWORDNEX MAIL — CUSTOMER PRIVACY POLICY
**Effective Date:** November 26, 2026  
**Platform Version:** 2.4.0  
**Company:** SwordNex Technologies Private Limited  
**Website:** https://mail.swordnex.com  
**Contact:** privacy@swordnex.com | legal@swordnex.com  

---

## 1. Introduction
SwordNex Technologies Private Limited ("SwordNex", "we", "us", or "our") operates SwordNex Mail (`mail.swordnex.com`). We are committed to upholding the highest standards of data privacy, sovereignty, and security for our enterprise, governmental, SME, and individual users.

This Privacy Policy explains how we collect, process, store, protect, and dispose of personal and corporate data in compliance with:
- The Indian **Digital Personal Data Protection Act (DPDP Act 2023)**.
- The European Union **General Data Protection Regulation (GDPR)**.
- Applicable global data protection legislation.

---

## 2. Data We Collect
1. **Account & Tenant Information:** Organization name, domain names, administrator full name, corporate email address, business phone number, billing address, and GSTIN.
2. **Mailbox Data:** Email headers (From, To, Date, Subject, Message-ID), encrypted email message bodies, attachments, calendar entries, contacts, notes, and task lists.
3. **Telemetry & Audit Information:** IP addresses, browser user-agents, authentication timestamps, session tokens, and cryptographic signing logs.
4. **Payment Records:** Razorpay payment identifiers, order IDs, invoice amounts, and tax breakdowns. SwordNex never stores raw credit/debit card numbers or netbanking passwords.

---

## 3. Cryptographic Protection & Data Sovereignty
- **Data at Rest:** All message databases, attachment stores, and cryptographic keys are encrypted using AES-256-GCM.
- **Data in Transit:** Enforced via TLS 1.3 across all client interfaces (HTTPS, IMAP over SSL port 993, SMTP submission over TLS port 587, and JMAP).
- **Tenant Isolation:** Multi-tenant boundaries are enforced at the PostgreSQL database kernel layer through PostgreSQL Row-Level Security (RLS). No tenant can inspect cross-tenant records under any circumstance.
- **Data Sovereignty:** Enterprise customer mailboxes are hosted in tier-4 data centers located within the Republic of India.

---

## 4. Sub-Processors & Data Sharing
SwordNex does not sell, lease, or monetize customer data. We never scan email contents for advertising purposes. We engage only vetted sub-processors under strict Data Processing Agreements:
- **Payment Processing:** Razorpay Software Private Limited (PCI-DSS Level 1 compliant).
- **Malware Scanning:** Local on-premise ClamAV 1.4.1 scanning engine (zero third-party data egress).

---

## 5. Your Data Rights (GDPR & DPDP Act)
Subject to verified tenant administrator authentication, users have the right to:
- Access and obtain a portable copy of all mailbox contents (EML / MBOX format).
- Correct inaccurate personal data.
- Enforce the "Right to be Forgotten" (GDPR Article 17 / DPDP Section 12) via cryptographic erasure of customer mailboxes and backups upon account termination.
- Designate authorized representatives for legal compliance.

---

## 6. Contact our Data Protection Officer
For privacy inquiries, audit requests, or grievance redressal:  
**Data Protection Officer (DPO)**  
SwordNex Technologies Private Limited  
Email: `dpo@swordnex.com` | `privacy@swordnex.com`  
Platform: https://mail.swordnex.com

