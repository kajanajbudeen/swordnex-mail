# SWORDNEX MAIL — ACCEPTABLE USE POLICY (AUP)
**Effective Date:** November 26, 2026  
**Platform Version:** 2.4.0  
**Company:** SwordNex Technologies Private Limited  
**Website:** https://mail.swordnex.com  
**Contact:** abuse@swordnex.com  

---

## 1. Overview
This Acceptable Use Policy ("AUP") defines the acceptable standards of conduct when utilizing SwordNex Mail (`mail.swordnex.com`), its webmail clients, transactional relay APIs, and server infrastructure.

---

## 2. Prohibited Activities
Customers and end-users may NOT use SwordNex Mail to:
1. **Distribute Malware or Harmful Code:** Transmit viruses, trojans, ransomware, worms, zip bombs, or malicious executables. All outbound attachments are scanned in real-time by ClamAV and rate-limited.
2. **Execute Phishing or Identity Spoofing:** Forge email headers, impersonate domains, spoof identity, or deceptively misrepresent the sender's origin.
3. **Conduct Denial-of-Service (DoS) or Exploitation:** Attempt to disrupt, flood, overload, reverse-engineer, or probe the vulnerability of SwordNex Mail servers or external recipients.
4. **Operate Open SMTP Relays:** Relay email without authenticated user sessions or scoped relay API keys (`swk_live_...`).
5. **Circumvent Security Boundaries:** Attempt Server-Side Request Forgery (SSRF) against private networks (127.0.0.1, 10.0.0.0/8, 169.254.169.254, 192.168.0.0/16, ::1) or cross-tenant access.
6. **Violate Intellectual Property or Applicable Laws:** Store or disseminate pirated materials, illegal pornography, terrorism-related content, or defamatory communications.

---

## 3. Enforcement & Remediation
- **Automated Quarantine:** Emails flagged with malicious payloads or archive compression ratios exceeding 100:1 are quarantined automatically.
- **Suspension:** SwordNex reserves the right to suspend any mailbox, domain, or tenant found in violation of this AUP immediately upon incident detection.
- **Abuse Reporting:** Suspected violations should be reported immediately to `abuse@swordnex.com`.

