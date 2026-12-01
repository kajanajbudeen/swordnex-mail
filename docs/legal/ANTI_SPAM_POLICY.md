# SWORDNEX MAIL — ANTI-SPAM POLICY
**Effective Date:** November 26, 2026  
**Platform Version:** 2.4.0  
**Company:** SwordNex Technologies Private Limited  
**Website:** https://mail.swordnex.com  
**Contact:** postmaster@swordnex.com | abuse@swordnex.com  

---

## 1. Zero-Tolerance Anti-Spam Commitment
SwordNex Technologies Private Limited strictly enforces a **Zero-Tolerance Anti-Spam Policy**. We prohibit the sending of Unsolicited Commercial Email (UCE) or Unsolicited Bulk Email (UBE) through any SwordNex Mail infrastructure or transactional SMTP relay.

All email dispatched through `mail.swordnex.com` and `relay.swordnex.com` must comply with:
- The **CAN-SPAM Act**.
- The European Union **ePrivacy Directive & GDPR**.
- Indian **TRAI commercial communication regulations**.
- **RFC 5321, RFC 5322, RFC 7208 (SPF), RFC 6376 (DKIM), and RFC 7489 (DMARC)**.

---

## 2. Requirements for Bulk & Transactional Email
1. **Explicit Permission:** Recipients must have actively opted-in (confirmed single or double opt-in) to receive communications.
2. **One-Click Unsubscribe:** All commercial mail must include an RFC 8058 compliant `List-Unsubscribe` header and a visible unsubscribe link in the message body.
3. **Accurate Sender Identification:** The `From` header must clearly represent the authentic organization sending the message.
4. **Automated Suppression Defense:** Hard bounces (`550 5.1.1`) and spam complaints are automatically recorded in the tenant's suppression list (`/api/relay/suppression`) and permanently blocked from future dispatches.

---

## 3. Deliverability Telemetry & Metrics Thresholds
Tenant sending reputation is monitored in real-time. Accounts that violate the following thresholds are automatically throttled or suspended:
- **Spam Complaint Rate:** Must remain strictly below **0.1%** (< 1 complaint per 1,000 sent emails).
- **Hard Bounce Rate:** Must remain below **2.0%**.
- **DKIM & SPF Alignment:** Outbound mail must pass DKIM-2048 signing and SPF alignment 100% of the time.

Violations can be reported to `postmaster@swordnex.com` with RFC 5322 headers.

