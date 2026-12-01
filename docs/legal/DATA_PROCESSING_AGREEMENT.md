# SWORDNEX MAIL — DATA PROCESSING AGREEMENT (DPA)
**Effective Date:** November 26, 2026  
**Platform Version:** 2.4.0  
**Company:** SwordNex Technologies Private Limited  
**Website:** https://mail.swordnex.com  
**Contact:** legal@swordnex.com  

---

## 1. Scope & Definitions
This Data Processing Agreement ("DPA") supplements the SwordNex Mail Terms of Service between **SwordNex Technologies Private Limited** ("Data Processor") and the Customer organization ("Data Controller").

This agreement regulates the processing of personal data transmitted, stored, or processed through SwordNex Mail in compliance with Article 28 of the GDPR and Section 8 of the Indian DPDP Act 2023.

---

## 2. Technical & Organizational Measures (TOMs)
SwordNex implements carrier-grade technical and organizational security measures:
1. **Access Control:** Role-Based Access Control (RBAC) with 5 granular tiers, mandatory MFA for administrators, and session revocation with family token reuse detection.
2. **Cryptographic Protection:** AES-256-GCM encryption at rest, TLS 1.3 in transit, and HSM-protected DKIM-2048 private keys.
3. **Tenant Isolation:** Kernel-level PostgreSQL Row-Level Security (RLS) separating tenant databases and storage buckets.
4. **Malware Defense:** ClamAV streaming scanning and archive expansion ratio restrictions (> 100:1 blocked).
5. **Continuous Backups:** Write-Ahead Log (WAL) archiving with RPO < 1 hour, RTO < 15 minutes, and authenticated HMAC-SHA256 encrypted archives.

---

## 3. Incident Notification & Breach Response
In the event of a confirmed personal data breach affecting Customer data, SwordNex shall notify the Customer's primary security contact without undue delay and in any event within **seventy-two (72) hours** of becoming aware of the breach. The notice will describe the nature of the breach, affected records, and remedial actions taken.

---

## 4. Return and Erasure of Data
Upon termination of the service agreement, the Data Processor shall, at the choice of the Data Controller, delete or return all personal data to the Controller within thirty (30) days, unless applicable statutory law requires continuing retention.

