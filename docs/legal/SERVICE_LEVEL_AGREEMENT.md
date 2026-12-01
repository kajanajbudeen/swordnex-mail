# SWORDNEX MAIL — SERVICE LEVEL AGREEMENT (SLA)
**Effective Date:** November 26, 2026  
**Platform Version:** 2.4.0  
**Company:** SwordNex Technologies Private Limited  
**Website:** https://mail.swordnex.com  
**Contact:** support@swordnex.com  

---

## 1. Service Commitment
SwordNex Technologies Private Limited commits to providing an enterprise-grade service availability of at least **99.9% Uptime** during each calendar month for all production SwordNex Mail services (`mail.swordnex.com`, IMAP 993, SMTP 587, and Transactional Relay).

---

## 2. Uptime Calculation & Exclusions
**Monthly Uptime Percentage** is calculated as:
$$\text{Uptime \%} = \frac{\text{Total Minutes in Month} - \text{Downtime Minutes}}{\text{Total Minutes in Month}} \times 100$$

**Downtime Exclusions:**
- Scheduled maintenance announced at least 48 hours in advance (performed during low-traffic windows: 02:00 - 04:00 IST).
- Customer-caused DNS misconfigurations (missing MX records, incorrect DKIM/SPF TXT records).
- Force majeure events, upstream cloud carrier outages, or government-mandated internet shutdowns.

---

## 3. Service Level Credits (SLA Credits)
If the Monthly Uptime Percentage falls below 99.9%, the Customer is entitled to claim Financial Service Credits applied against the subsequent invoice:

| Monthly Uptime Percentage | Service Credit Percentage |
| :--- | :--- |
| **99.0% to < 99.9%** | **10% of monthly bill** |
| **95.0% to < 99.0%** | **25% of monthly bill** |
| **< 95.0%** | **50% of monthly bill** |

---

## 4. Credit Request Procedure
To receive a service credit, the customer administrator must submit a ticket via the SwordNex Support Console (`/api/mail/support`) within thirty (30) days of the downtime incident with timestamp evidence.

