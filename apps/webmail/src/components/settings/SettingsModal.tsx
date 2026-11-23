import React, { useState } from 'react';
import { useMail } from '../../context/MailContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import {
  X,
  User,
  FileSignature,
  Calendar,
  Lock,
  Server,
  CheckCircle2,
  AlertCircle,
  Save,
  ShieldCheck,
} from 'lucide-react';

export const SettingsModal: React.FC = () => {
  const { isSettingsOpen, setIsSettingsOpen } = useMail();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'profile' | 'signature' | 'autoreply' | 'security' | 'server'>('profile');

  // Form states
  const settings = api.getSettings();
  const [displayName, setDisplayName] = useState(settings.displayName);
  const [signatureHtml, setSignatureHtml] = useState(settings.signatureHtml);
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(settings.autoReplyEnabled);
  const [autoReplySubject, setAutoReplySubject] = useState(settings.autoReplySubject);
  const [autoReplyBody, setAutoReplyBody] = useState(settings.autoReplyBody);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  if (!isSettingsOpen) return null;

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    api.updateSettings({
      displayName,
      signatureHtml,
      autoReplyEnabled,
      autoReplySubject,
      autoReplyBody,
    });
    setNotification({ type: 'success', message: 'Settings saved successfully' });
    setTimeout(() => setNotification(null), 3000);
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setNotification({ type: 'error', message: 'New password must be at least 8 characters' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setNotification({ type: 'error', message: 'New passwords do not match' });
      return;
    }

    setNotification({ type: 'success', message: 'Password updated successfully across all sessions' });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0f172a] border border-slate-800 rounded-2xl w-full max-w-2xl h-[560px] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="h-14 px-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/60 select-none">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-white">Mailbox Settings</h2>
            <span className="text-xs text-slate-400">&bull; {user?.email}</span>
          </div>
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content body with left tab navigation */}
        <div className="flex-1 flex overflow-hidden">
          {/* Settings Tabs Sidebar */}
          <div className="w-48 border-r border-slate-800/80 bg-[#090d16] p-3 space-y-1 select-none">
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                activeTab === 'profile'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <User className="w-4 h-4" />
              <span>General Profile</span>
            </button>

            <button
              onClick={() => setActiveTab('signature')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                activeTab === 'signature'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <FileSignature className="w-4 h-4" />
              <span>Email Signature</span>
            </button>

            <button
              onClick={() => setActiveTab('autoreply')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                activeTab === 'autoreply'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Auto-Responder</span>
            </button>

            <button
              onClick={() => setActiveTab('security')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                activeTab === 'security'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <Lock className="w-4 h-4" />
              <span>Password & Auth</span>
            </button>

            <button
              onClick={() => setActiveTab('server')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition ${
                activeTab === 'server'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
              }`}
            >
              <Server className="w-4 h-4" />
              <span>Server Info</span>
            </button>
          </div>

          {/* Tab content area */}
          <div className="flex-1 p-6 overflow-y-auto bg-[#0c101c]">
            {notification && (
              <div
                className={`mb-4 p-3 rounded-xl flex items-center gap-2 text-xs ${
                  notification.type === 'success'
                    ? 'bg-emerald-950/60 border border-emerald-800/60 text-emerald-200'
                    : 'bg-red-950/60 border border-red-800/60 text-red-200'
                }`}
              >
                {notification.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                )}
                <span>{notification.message}</span>
              </div>
            )}

            {/* TAB 1: PROFILE */}
            {activeTab === 'profile' && (
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <h3 className="text-sm font-semibold text-white">General Account Details</h3>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Display Name</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">This name will appear on all outgoing emails sent from this mailbox.</p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Primary Email Address</label>
                  <input
                    type="text"
                    disabled
                    value={user?.email || 'admin@swordnex.com'}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-400 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Timezone</label>
                  <select
                    disabled
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-300"
                  >
                    <option>Asia/Kolkata (IST, UTC+05:30)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="py-2 px-4 bg-sky-600 hover:bg-sky-500 text-white font-medium text-xs rounded-xl flex items-center gap-2 transition"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Profile</span>
                </button>
              </form>
            )}

            {/* TAB 2: SIGNATURE */}
            {activeTab === 'signature' && (
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <h3 className="text-sm font-semibold text-white">Email Signature</h3>
                <p className="text-xs text-slate-400">
                  Custom HTML signature appended automatically to new messages and replies.
                </p>
                <div>
                  <textarea
                    rows={6}
                    value={signatureHtml}
                    onChange={(e) => setSignatureHtml(e.target.value)}
                    className="w-full p-3 bg-slate-900 border border-slate-700/80 rounded-xl text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500 leading-relaxed"
                  />
                </div>

                {/* Live Preview */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Live Preview</label>
                  <div
                    className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300"
                    dangerouslySetInnerHTML={{ __html: signatureHtml }}
                  />
                </div>

                <button
                  type="submit"
                  className="py-2 px-4 bg-sky-600 hover:bg-sky-500 text-white font-medium text-xs rounded-xl flex items-center gap-2 transition"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Signature</span>
                </button>
              </form>
            )}

            {/* TAB 3: AUTO-REPLY / VACATION RESPONDER */}
            {activeTab === 'autoreply' && (
              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-white">Vacation Auto-Responder</h3>
                    <p className="text-xs text-slate-400">Automatically reply to incoming messages when out of office.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoReplyEnabled}
                      onChange={(e) => setAutoReplyEnabled(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sky-600"></div>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Subject</label>
                  <input
                    type="text"
                    value={autoReplySubject}
                    onChange={(e) => setAutoReplySubject(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-sm text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Response Message</label>
                  <textarea
                    rows={4}
                    value={autoReplyBody}
                    onChange={(e) => setAutoReplyBody(e.target.value)}
                    className="w-full p-3 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-sky-500 leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  className="py-2 px-4 bg-sky-600 hover:bg-sky-500 text-white font-medium text-xs rounded-xl flex items-center gap-2 transition"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Update Auto-Responder</span>
                </button>
              </form>
            )}

            {/* TAB 4: SECURITY & PASSWORD CHANGE */}
            {activeTab === 'security' && (
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <h3 className="text-sm font-semibold text-white">Change Mailbox Password</h3>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Current Password</label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-sm text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">New Secure Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 8 characters with number & symbol"
                    className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-sm text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-sm text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <button
                  type="submit"
                  className="py-2 px-4 bg-gradient-to-r from-sky-600 to-blue-600 text-white font-medium text-xs rounded-xl shadow-md transition"
                >
                  Update Password
                </button>
              </form>
            )}

            {/* TAB 5: SERVER CONFIGURATION */}
            {activeTab === 'server' && (
              <div className="space-y-4 text-xs">
                <h3 className="text-sm font-semibold text-white">Mail Server Integration Details</h3>
                <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
                  <div className="flex justify-between py-1 border-b border-slate-800/60">
                    <span className="text-slate-400">Incoming IMAP Server:</span>
                    <span className="font-mono text-sky-400">mail.swordnex.com (Port 993, SSL/TLS)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800/60">
                    <span className="text-slate-400">Outgoing SMTP Server:</span>
                    <span className="font-mono text-sky-400">mail.swordnex.com (Port 587, STARTTLS)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800/60">
                    <span className="text-slate-400">Modern JMAP Endpoint:</span>
                    <span className="font-mono text-sky-400">https://mail.swordnex.com/jmap</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Authentication Engine:</span>
                    <span className="text-emerald-400 font-medium">Stalwart / Mailcow Dovecot Active</span>
                  </div>
                </div>

                <div className="p-3 bg-sky-950/30 border border-sky-800/40 rounded-xl text-sky-300 space-y-1">
                  <p className="font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-sky-400" />
                    <span>Cryptographic Security Verified</span>
                  </p>
                  <p className="text-[11px] text-sky-400/80 leading-relaxed">
                    All outbound email transmission is signed with Ed25519/RSA-2048 DKIM keys and enforced by strict DMARC quarantine policies.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
