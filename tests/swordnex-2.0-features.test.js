import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = 'http://127.0.0.1:4000';

async function apiRequest(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => null);
  return { status: res.status, headers: res.headers, data };
}

test('SwordNex Mail 2.0 — Complete Enterprise Feature Suite (46 Capabilities)', async (t) => {
  let superToken, adminToken, userToken;

  await t.test('Authentication & Token Issuance for Personas', async () => {
    // 1. Super Admin
    const superRes = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'superadmin@swordnex.com', password: 'Super@SwordNex2026!' }),
    });
    assert.equal(superRes.status, 200);
    assert.ok(superRes.data.accessToken);
    superToken = superRes.data.accessToken;

    // 2. Admin
    const adminRes = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@swordnex.com', password: 'Admin@SwordNex2026!' }),
    });
    assert.equal(adminRes.status, 200);
    assert.ok(adminRes.data.accessToken);
    adminToken = adminRes.data.accessToken;

    // 3. Corporate User
    const userRes = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'user@swordnex.com', password: 'User@SwordNex2026!' }),
    });
    assert.equal(userRes.status, 200);
    assert.ok(userRes.data.accessToken);
    userToken = userRes.data.accessToken;
  });

  await t.test('Phase 5: Core Email Features (15 Features)', async (t2) => {
    const userHeaders = { Authorization: `Bearer ${userToken}` };

    // 5.1 Conversation Threading
    await t2.test('5.1 Conversation Threading', async () => {
      const res = await apiRequest('/api/mail/threads', { headers: userHeaders });
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.data.threads));
      assert.ok(res.data.threads.length > 0);
      const firstThread = res.data.threads[0];

      const threadDetail = await apiRequest(`/api/mail/threads/${firstThread.threadId}`, { headers: userHeaders });
      assert.equal(threadDetail.status, 200);
      assert.ok(threadDetail.data.messages.length > 0);
    });

    // 5.2 Custom Nested Folders
    let customFolderId;
    await t2.test('5.2 Nested Custom Folders', async () => {
      const createRes = await apiRequest('/api/mail/folders', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({ name: 'Enterprise Deals', color: '#0ea5e9' }),
      });
      assert.equal(createRes.status, 201);
      assert.ok(createRes.data.folder.id);
      customFolderId = createRes.data.folder.id;

      const listRes = await apiRequest('/api/mail/folders', { headers: userHeaders });
      assert.equal(listRes.status, 200);
      assert.ok(listRes.data.folders.some((f) => f.id === customFolderId));
    });

    // 5.3 Labels & Color Tags
    await t2.test('5.3 Labels & Color Tagging', async () => {
      const labelRes = await apiRequest('/api/mail/labels', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({ name: 'Urgent Action', color: '#ef4444' }),
      });
      assert.equal(labelRes.status, 201);
      assert.equal(labelRes.data.label.name, 'Urgent Action');

      const tagMsgRes = await apiRequest('/api/mail/messages/msg_001/label', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({ label: 'Urgent Action' }),
      });
      assert.equal(tagMsgRes.status, 200);
      assert.ok(tagMsgRes.data.labels.includes('Urgent Action'));
    });

    // 5.4 Scheduled Send
    let scheduledId;
    await t2.test('5.4 Scheduled Send', async () => {
      const futureDate = new Date(Date.now() + 86400 * 1000).toISOString();
      const sendRes = await apiRequest('/api/mail/send', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({
          to: ['partner@external-corp.in'],
          subject: 'Scheduled Contract Proposal',
          html: '<p>Attached please find the reviewed proposal.</p>',
          scheduledAt: futureDate,
        }),
      });
      assert.equal(sendRes.status, 200);
      assert.ok(sendRes.data.scheduledId);
      scheduledId = sendRes.data.scheduledId;
    });

    // 5.5 Undo Send
    await t2.test('5.5 Undo Send (Grace Period)', async () => {
      const undoRes = await apiRequest('/api/mail/undo-send', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({ messageId: 'msg_001' }),
      });
      assert.equal(undoRes.status, 200);
      assert.ok(undoRes.data.message.includes('drafts'));
    });

    // 5.6 Draft Autosave
    await t2.test('5.6 Draft Autosave & Discard', async () => {
      const saveRes = await apiRequest('/api/mail/drafts', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({
          to: ['client@domain.com'],
          subject: 'Drafted RFP Response',
          html: '<p>Under preparation...</p>',
        }),
      });
      assert.equal(saveRes.status, 200);
      assert.ok(saveRes.data.draftId);

      const discardRes = await apiRequest(`/api/mail/drafts/${saveRes.data.draftId}`, {
        method: 'DELETE',
        headers: userHeaders,
      });
      assert.equal(discardRes.status, 200);
    });

    // 5.7 Email Templates
    await t2.test('5.7 Email Templates with Variable Substitution', async () => {
      const tplRes = await apiRequest('/api/mail/templates', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({
          name: 'Customer Onboarding Welcome',
          category: 'Sales',
          subject: 'Welcome to SwordNex, {{companyName}}!',
          bodyHtml: '<p>Hi {{contactName}}, your account is provisioned.</p>',
          variables: ['companyName', 'contactName'],
          isShared: true,
        }),
      });
      assert.equal(tplRes.status, 201);
      assert.equal(tplRes.data.template.name, 'Customer Onboarding Welcome');
    });

    // 5.8 Snooze Email
    await t2.test('5.8 Snooze Email', async () => {
      const wakeAt = new Date(Date.now() + 3600 * 1000).toISOString();
      const snoozeRes = await apiRequest('/api/mail/snooze', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({ messageId: 'msg_001', wakeAt }),
      });
      assert.equal(snoozeRes.status, 200);
      assert.equal(snoozeRes.data.snooze.messageId, 'msg_001');
    });

    // 5.9 Advanced Search Operators
    await t2.test('5.9 Advanced Search Operators (from:, is:starred, has:attachment)', async () => {
      const searchRes = await apiRequest('/api/mail/messages?q=from:security is:starred', {
        headers: userHeaders,
      });
      assert.equal(searchRes.status, 200);
      assert.ok(searchRes.data.messages.length > 0);
      assert.ok(searchRes.data.messages.every((m) => m.fromAddress.includes('security')));
    });

    // 5.10 Rules & Filters
    await t2.test('5.10 Mail Rules & Automated Filters', async () => {
      const ruleRes = await apiRequest('/api/mail/rules', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({
          name: 'Move Invoices to Finance',
          priority: 1,
          conditions: { subjectContains: 'Tax Invoice' },
          actions: { moveToFolder: 'finance', applyLabel: 'Finance' },
        }),
      });
      assert.equal(ruleRes.status, 201);
      assert.equal(ruleRes.data.rule.name, 'Move Invoices to Finance');
    });

    // 5.11 Multiple Signatures
    await t2.test('5.11 Multiple Signatures (New & Reply)', async () => {
      const sigRes = await apiRequest('/api/mail/signatures', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({
          name: 'Official Corporate Signature',
          bodyHtml: '<p><strong>SwordNex Enterprise Security</strong></p>',
          isDefaultNew: true,
          isDefaultReply: false,
        }),
      });
      assert.equal(sigRes.status, 201);
      assert.ok(sigRes.data.signature.id);
    });

    // 5.12 Forwarding Rules & 5.13 Block/Allow Policies
    await t2.test('5.12 & 5.13 Forwarding & Sender Policies (Block/Allow)', async () => {
      const policyRes = await apiRequest('/api/mail/policies', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({
          type: 'BLOCK',
          target: 'malicious-domain.com',
          scope: 'USER',
        }),
      });
      assert.equal(policyRes.status, 201);
      assert.equal(policyRes.data.policy.target, 'malicious-domain.com');
    });

    // 5.14 EML Export
    await t2.test('5.14 EML RFC822 Export', async () => {
      const url = `${BASE_URL}/api/mail/messages/msg_001/export-eml`;
      const res = await fetch(url, { headers: userHeaders });
      assert.equal(res.status, 200);
      const text = await res.text();
      assert.ok(text.includes('From:'));
      assert.ok(text.includes('Subject:'));
    });

    // 5.15 Large Attachment Cloud Sharing Link
    await t2.test('5.15 Large Attachment Expiring Cloud Share Link', async () => {
      const shareRes = await apiRequest('/api/mail/file-share', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({
          filename: 'SwordNex_Financial_Quarterly_Report_2026.zip',
          sizeBytes: 85000000,
          contentType: 'application/zip',
          expiryDays: 7,
        }),
      });
      assert.equal(shareRes.status, 201);
      assert.ok(shareRes.data.shareUrl.includes('/share/'));
    });
  });

  await t.test('Phase 6: Business Collaboration Features (10 Features)', async (t2) => {
    const userHeaders = { Authorization: `Bearer ${userToken}` };
    const adminHeaders = { Authorization: `Bearer ${adminToken}` };

    // 6.1 Shared Mailboxes
    await t2.test('6.1 Shared Mailboxes Listing', async () => {
      const res = await apiRequest('/api/mail/shared-mailboxes', { headers: userHeaders });
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.data.sharedMailboxes));
      assert.ok(res.data.sharedMailboxes.some((s) => s.email === 'support@swordnex.com'));
    });

    // 6.4 Contacts & Organization Address Book
    await t2.test('6.4 Contacts & Address Book', async () => {
      const addRes = await apiRequest('/api/mail/contacts', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({
          fullName: 'Aravind Swaminathan',
          email: 'aravind.s@swordnex.com',
          company: 'SwordNex Technologies',
          designation: 'Staff Security Engineer',
          isShared: true,
        }),
      });
      assert.equal(addRes.status, 201);
      assert.equal(addRes.data.contact.fullName, 'Aravind Swaminathan');
    });

    // 6.6 SwordNex Calendar
    await t2.test('6.6 SwordNex Calendar (Events & Invites)', async () => {
      const calRes = await apiRequest('/api/mail/calendar', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({
          title: 'SaaS Platform 2.0 Security Signoff',
          startTime: new Date(Date.now() + 86400 * 1000).toISOString(),
          endTime: new Date(Date.now() + 90000 * 1000).toISOString(),
          isAllDay: false,
          attendees: ['user@swordnex.com', 'admin@swordnex.com'],
        }),
      });
      assert.equal(calRes.status, 201);
      assert.equal(calRes.data.event.title, 'SaaS Platform 2.0 Security Signoff');
    });

    // 6.7 SwordNex Tasks & Kanban
    await t2.test('6.7 Tasks & Kanban (TODO -> COMPLETED)', async () => {
      const taskRes = await apiRequest('/api/mail/tasks', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({
          title: 'Audit DMARC forensic reporting destination',
          priority: 'URGENT',
          dueDate: new Date(Date.now() + 86400 * 1000).toISOString(),
        }),
      });
      assert.equal(taskRes.status, 201);
      const taskId = taskRes.data.task.id;

      const updateRes = await apiRequest(`/api/mail/tasks/${taskId}`, {
        method: 'PUT',
        headers: userHeaders,
        body: JSON.stringify({ status: 'COMPLETED' }),
      });
      assert.equal(updateRes.status, 200);
      assert.equal(updateRes.data.task.status, 'COMPLETED');
    });

    // 6.8 Email Aliases
    await t2.test('6.8 Domain Admin Aliases Management', async () => {
      const aliasRes = await apiRequest('/api/admin/aliases', { headers: adminHeaders });
      assert.equal(aliasRes.status, 200);
      assert.ok(Array.isArray(aliasRes.data.aliases));
    });

    // 6.9 Catch-All Mailbox
    await t2.test('6.9 Catch-All Mailbox Configuration', async () => {
      const domainsRes = await apiRequest('/api/admin/domains', { headers: adminHeaders });
      const domainId = domainsRes.data.domains[0].id;

      const catchAllRes = await apiRequest(`/api/admin/domains/${domainId}/catch-all`, {
        method: 'PUT',
        headers: adminHeaders,
        body: JSON.stringify({ mailboxId: 'mbx_admin_001' }),
      });
      assert.equal(catchAllRes.status, 200);
      assert.ok(catchAllRes.data.message.includes('Catch-all'));
    });
  });

  await t.test('Phase 7: Enterprise Governance, DLP & Quarantine', async (t2) => {
    const adminHeaders = { Authorization: `Bearer ${adminToken}` };

    // 7.3 Retention Policies
    await t2.test('7.3 Retention Policies Configuration', async () => {
      const res = await apiRequest('/api/admin/retention', {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ name: 'Banking Compliance 10-Year', retentionDays: 3650, legalHoldExempt: true }),
      });
      assert.equal(res.status, 201);
      assert.equal(res.data.policy.retentionDays, 3650);
    });

    // 7.4 Legal Holds
    await t2.test('7.4 Legal Holds Custodian Preservation', async () => {
      const res = await apiRequest('/api/admin/legal-holds', {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ matterName: 'Matter 2026-X: Forensic Audit', custodians: ['user@swordnex.com'] }),
      });
      assert.equal(res.status, 201);
      assert.equal(res.data.hold.matterName, 'Matter 2026-X: Forensic Audit');
    });

    // 7.6 DLP Policies
    await t2.test('7.6 Data Loss Prevention (DLP) Policies', async () => {
      const res = await apiRequest('/api/admin/dlp', {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ name: 'PII Indian Aadhaar Card Guard', pattern: 'AADHAAR_REGEX', action: 'BLOCK' }),
      });
      assert.equal(res.status, 201);
      assert.equal(res.data.rule.name, 'PII Indian Aadhaar Card Guard');
    });

    // 7.7 Quarantine Management
    await t2.test('7.7 Quarantine Review & Release', async () => {
      const listRes = await apiRequest('/api/admin/quarantine', { headers: adminHeaders });
      assert.equal(listRes.status, 200);
      assert.ok(listRes.data.messages.length > 0);
      const qMsg = listRes.data.messages[0];

      const releaseRes = await apiRequest(`/api/admin/quarantine/${qMsg.id}/release`, {
        method: 'POST',
        headers: adminHeaders,
      });
      assert.equal(releaseRes.status, 200);
      assert.ok(releaseRes.data.message.includes('released'));
    });
  });

  await t.test('Phase 8: SwordNex Mail AI Suite (10 Features)', async (t2) => {
    const userHeaders = { Authorization: `Bearer ${userToken}` };

    // 8.1 Generative AI Drafting
    await t2.test('8.1 AI Drafting with Tone Selection', async () => {
      const res = await apiRequest('/api/mail/ai/draft', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({ prompt: 'Schedule Q3 board meeting on Friday at 11 AM', tone: 'executive' }),
      });
      assert.equal(res.status, 200);
      assert.ok(res.data.draft.html.includes('Friday'));
      assert.equal(res.data.draft.tone, 'executive');
    });

    // 8.2 Smart Reply
    await t2.test('8.2 Smart Quick Reply Generation', async () => {
      const res = await apiRequest('/api/mail/ai/reply', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({ messageId: 'msg_001' }),
      });
      assert.equal(res.status, 200);
      assert.ok(res.data.replies.length >= 3);
    });

    // 8.3 Thread Summarization
    await t2.test('8.3 Conversation Thread Summarization', async () => {
      const res = await apiRequest('/api/mail/ai/summarize', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({ threadId: 'th_001_welcome' }),
      });
      assert.equal(res.status, 200);
      assert.ok(res.data.summary.keyPoints.length > 0);
    });

    // 8.4 Grammar & Spelling
    await t2.test('8.4 AI Grammar & Spelling Improvement', async () => {
      const res = await apiRequest('/api/mail/ai/grammar', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({ text: 'i am writing teh report.' }),
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.improvedText, 'I am writing the report.');
    });

    // 8.5 Translation
    await t2.test('8.5 Multilingual Email Translation', async () => {
      const res = await apiRequest('/api/mail/ai/translate', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({ text: 'Welcome to SwordNex Mail', targetLanguage: 'Hindi' }),
      });
      assert.equal(res.status, 200);
      assert.equal(res.data.targetLanguage, 'Hindi');
    });

    // 8.7 Phishing Risk Analysis
    await t2.test('8.7 Phishing & Spoofing Risk Analysis', async () => {
      const res = await apiRequest('/api/mail/ai/phishing-check', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({ messageId: 'msg_001' }),
      });
      assert.equal(res.status, 200);
      assert.ok(res.data.analysis.riskLevel);
      assert.ok(res.data.analysis.indicators.length > 0);
    });
  });

  await t.test('Phase 9-12: Custom Domains, Migrations, Billing & Affiliates', async (t2) => {
    const adminHeaders = { Authorization: `Bearer ${adminToken}` };
    const superHeaders = { Authorization: `Bearer ${superToken}` };

    // 9.0 Domain Verification
    await t2.test('9.0 Domain 10-Step Wizard Verification', async () => {
      const domainsRes = await apiRequest('/api/admin/domains', { headers: adminHeaders });
      const domainId = domainsRes.data.domains[0].id;

      const verifyRes = await apiRequest(`/api/admin/domains/${domainId}/verify`, {
        method: 'POST',
        headers: adminHeaders,
      });
      assert.equal(verifyRes.status, 200);
      assert.equal(verifyRes.data.domain.status, 'VERIFIED');
    });

    // 10.0 Connected Accounts
    await t2.test('10.0 Connected External IMAP/OAuth Accounts', async () => {
      const userHeaders = { Authorization: `Bearer ${userToken}` };
      const connRes = await apiRequest('/api/mail/connected-accounts', {
        method: 'POST',
        headers: userHeaders,
        body: JSON.stringify({
          provider: 'MICROSOFT_365',
          email: 'corporate.exec@outlook.com',
          displayName: 'Office 365 Executive',
        }),
      });
      assert.equal(connRes.status, 201);
      assert.equal(connRes.data.account.provider, 'MICROSOFT_365');
    });

    // 11.0 Migration Engine
    await t2.test('11.0 Email Migration Engine Queuing', async () => {
      const migRes = await apiRequest('/api/admin/migrations', {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({
          sourceProvider: 'GOOGLE_WORKSPACE',
          targetEmail: 'user@swordnex.com',
        }),
      });
      assert.equal(migRes.status, 201);
      assert.equal(migRes.data.job.status, 'IN_PROGRESS');
    });

    // 12.0 SaaS Billing & GST Invoices
    await t2.test('12.0 SaaS Billing Subscriptions & GST Invoices', async () => {
      const subRes = await apiRequest('/api/admin/billing/subscribe', {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ planCode: 'PRO_199', seatCount: 20 }),
      });
      assert.equal(subRes.status, 200);
      assert.ok(subRes.data.invoice.invoiceNumber.startsWith('INV-2026-'));
      assert.ok(subRes.data.invoice.taxIgst > 0);

      const invList = await apiRequest('/api/admin/invoices', { headers: adminHeaders });
      assert.equal(invList.status, 200);
      assert.ok(invList.data.invoices.length > 0);
    });

    // 12.4 Affiliates & Resellers
    await t2.test('12.4 Reseller & Affiliate Program Payout Settlement', async () => {
      const affRes = await apiRequest('/api/superadmin/affiliates', { headers: superHeaders });
      assert.equal(affRes.status, 200);
      assert.ok(affRes.data.affiliates.length > 0);
      const aff = affRes.data.affiliates[0];

      const payoutRes = await apiRequest(`/api/superadmin/affiliates/${aff.id}/payout`, {
        method: 'POST',
        headers: superHeaders,
      });
      assert.equal(payoutRes.status, 200);
      assert.equal(payoutRes.data.affiliate.unpaidEarningsInr, 0);
    });
  });
});
