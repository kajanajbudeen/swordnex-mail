import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Shield,
  Mail,
  Lock,
  Building,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Globe,
  Phone,
} from 'lucide-react';

export const AuthPortal: React.FC = () => {
  const { login, register, forgotPassword } = useAuth();
  const [view, setView] = useState<'login' | 'register' | 'forgot'>('login');

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [fullName, setFullName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [accountType, setAccountType] = useState<'BUSINESS' | 'INDIVIDUAL'>('BUSINESS');
  const [customDomain, setCustomDomain] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<'BIZ_99' | 'LITE_49' | 'PRO_199' | 'TRIAL_14_DAYS'>('BIZ_99');
  const [botVerified, setBotVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [dnsInstructions, setDnsInstructions] = useState<{ host: string; txtValue: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await login(email, password, totpCode || undefined);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setDnsInstructions(null);

    // Bot protection verification
    if (!botVerified) {
      setError('Please complete the security human verification check.');
      return;
    }

    // Disposable email check
    const disposableDomains = ['mailinator.com', 'tempmail.com', '10minutemail.com', 'guerrillamail.com', 'yopmail.com'];
    const emailDomain = email.split('@')[1]?.toLowerCase();
    if (disposableDomains.includes(emailDomain)) {
      setError('Registration with disposable email services is prohibited.');
      return;
    }

    setIsSubmitting(true);
    try {
      const orgNameToRegister = accountType === 'BUSINESS' ? companyName : `${fullName}'s Workspace`;
      const domainToRegister = customDomain.trim() || (email.includes('@') ? email.split('@')[1] : 'mycompany.com');
      const res: any = await register(
        orgNameToRegister,
        email,
        password,
        fullName,
        domainToRegister,
        selectedPlan,
        contactPhone
      );
      if (res?.dnsVerification) {
        setDnsInstructions({
          host: res.dnsVerification.host,
          txtValue: res.dnsVerification.txtValue || `swordnex-verify=${res.dnsVerification.value}`,
        });
      }
      setSuccessMsg(`Welcome to SwordNex Mail! Account provisioned for ${email}`);
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await forgotPassword(email);
      setSuccessMsg(`Password reset instructions have been dispatched to ${email}`);
    } catch (err: any) {
      setError(err.message || 'Password reset request failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14] flex flex-col justify-center items-center p-4 relative overflow-hidden select-none">
      {/* Background radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-2xl pointer-events-none" />

      {/* Main card */}
      <div className="w-full max-w-md bg-[#0f172a]/95 backdrop-blur-xl border border-slate-800 rounded-2xl p-7 shadow-2xl relative z-10">
        {/* Brand header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-600 to-blue-500 shadow-lg shadow-sky-500/20 mb-3">
            <Shield className="w-6 h-6 text-white stroke-[2.2]" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center justify-center gap-2">
            SwordNex <span className="text-sky-400 font-semibold">Mail</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-medium">
            Enterprise Email Hosting SaaS
          </p>
        </div>

        {/* Alert Messages */}
        {error && (
          <div className="mb-4 p-3 bg-red-950/60 border border-red-800/60 rounded-xl flex items-start gap-2.5 text-xs text-red-200">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-950/60 border border-emerald-800/60 rounded-xl flex items-start gap-2.5 text-xs text-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span>{successMsg}</span>
              {dnsInstructions && (
                <div className="mt-2 p-2 bg-black/40 border border-emerald-700/50 rounded text-[11px] font-mono text-emerald-300">
                  <div>Type: TXT</div>
                  <div>Host: {dnsInstructions.host}</div>
                  <div>Value: {dnsInstructions.txtValue}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 1: SIGN IN */}
        {view === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Business Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0b0f19] border border-slate-700/80 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-300">Password</label>
                <button
                  type="button"
                  onClick={() => { setView('forgot'); setError(null); setSuccessMsg(null); }}
                  className="text-xs text-sky-400 hover:text-sky-300 transition"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0b0f19] border border-slate-700/80 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition"
                />
              </div>
            </div>

            {/* Optional 2FA TOTP Input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-sky-400" />
                  <span>2FA TOTP Code</span>
                  <span className="text-[10px] text-slate-500">(If enabled)</span>
                </label>
              </div>
              <input
                type="text"
                maxLength={6}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="6-digit authenticator code"
                className="w-full px-3.5 py-2 bg-[#0b0f19] border border-slate-700/80 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 font-mono tracking-widest transition"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-medium text-sm rounded-xl shadow-lg shadow-sky-600/20 flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {isSubmitting ? 'Signing in...' : 'Sign in to Webmail'}
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center pt-2">
              <span className="text-xs text-slate-400">New organization? </span>
              <button
                type="button"
                onClick={() => { setView('register'); setError(null); setSuccessMsg(null); }}
                className="text-xs text-sky-400 hover:text-sky-300 font-semibold transition"
              >
                Create an account
              </button>
            </div>
          </form>
        )}

        {/* VIEW 2: REGISTER / CUSTOMER ONBOARDING */}
        {view === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3">
            {/* Account Type Selector */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Account Type</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAccountType('BUSINESS')}
                  className={`py-1.5 px-3 rounded-lg text-xs font-medium border text-center transition ${
                    accountType === 'BUSINESS'
                      ? 'bg-sky-500/20 border-sky-500 text-sky-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  Business Organization
                </button>
                <button
                  type="button"
                  onClick={() => setAccountType('INDIVIDUAL')}
                  className={`py-1.5 px-3 rounded-lg text-xs font-medium border text-center transition ${
                    accountType === 'INDIVIDUAL'
                      ? 'bg-sky-500/20 border-sky-500 text-sky-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  Individual / Pro
                </button>
              </div>
            </div>

            {accountType === 'BUSINESS' && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Company Name</label>
                <div className="relative">
                  <Building className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Technologies Pvt Ltd"
                    className="w-full pl-10 pr-4 py-2 bg-[#0b0f19] border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Admin Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ratan Kumar"
                  className="w-full px-3 py-2 bg-[#0b0f19] border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Contact Phone</label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full pl-8 pr-3 py-2 bg-[#0b0f19] border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Admin Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@acme.com"
                  className="w-full px-3 py-2 bg-[#0b0f19] border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Secure Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars"
                  className="w-full px-3 py-2 bg-[#0b0f19] border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Primary Custom Domain</label>
              <div className="relative">
                <Globe className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={customDomain}
                  onChange={(e) => setCustomDomain(e.target.value)}
                  placeholder="company.com"
                  className="w-full pl-10 pr-4 py-2 bg-[#0b0f19] border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition"
                />
              </div>
            </div>

            {/* Commercial Plan Selection */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Commercial Plan (14-Day Free Trial)</label>
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedPlan('BIZ_99')}
                  className={`p-1.5 rounded-lg text-center border transition ${
                    selectedPlan === 'BIZ_99'
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="text-[11px] font-bold">Business</div>
                  <div className="text-[10px] text-slate-400">₹99/mo</div>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPlan('LITE_49')}
                  className={`p-1.5 rounded-lg text-center border transition ${
                    selectedPlan === 'LITE_49'
                      ? 'bg-sky-500/20 border-sky-500 text-sky-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="text-[11px] font-bold">Lite</div>
                  <div className="text-[10px] text-slate-400">₹49/mo</div>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPlan('PRO_199')}
                  className={`p-1.5 rounded-lg text-center border transition ${
                    selectedPlan === 'PRO_199'
                      ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="text-[11px] font-bold">Pro AI</div>
                  <div className="text-[10px] text-slate-400">₹199/mo</div>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPlan('TRIAL_14_DAYS')}
                  className={`p-1.5 rounded-lg text-center border transition ${
                    selectedPlan === 'TRIAL_14_DAYS'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="text-[11px] font-bold">14-Day</div>
                  <div className="text-[10px] text-emerald-400">Trial</div>
                </button>
              </div>
            </div>

            {/* Anti-Bot Human Verification */}
            <div className="p-2.5 bg-slate-900/60 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={botVerified}
                  onChange={(e) => setBotVerified(e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-950 border-slate-700 text-sky-500 focus:ring-0"
                />
                <span className="text-[11px]">Human Verification Check</span>
              </label>
              <Shield className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 py-2.5 px-4 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-medium text-sm rounded-xl shadow-lg shadow-sky-600/20 flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {isSubmitting ? 'Provisioning Tenant...' : 'Complete Registration & Setup DNS'}
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center pt-2">
              <span className="text-xs text-slate-400">Already registered? </span>
              <button
                type="button"
                onClick={() => { setView('login'); setError(null); }}
                className="text-xs text-sky-400 hover:text-sky-300 font-semibold transition"
              >
                Sign in
              </button>
            </div>
          </form>
        )}

        {/* VIEW 3: FORGOT PASSWORD */}
        {view === 'forgot' && (
          <form onSubmit={handleForgot} className="space-y-4">
            <p className="text-xs text-slate-300 leading-relaxed">
              Enter your registered email address. We will transmit an authenticated password reset link with a cryptographic token.
            </p>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Business Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@company.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0b0f19] border border-slate-700/80 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-medium text-sm rounded-xl shadow-lg shadow-sky-600/20 flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {isSubmitting ? 'Sending Link...' : 'Dispatch Reset Link'}
              <KeyRound className="w-4 h-4" />
            </button>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => { setView('login'); setError(null); setSuccessMsg(null); }}
                className="text-xs text-sky-400 hover:text-sky-300 font-medium transition"
              >
                ← Back to Sign in
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Footer security badges */}
      <div className="mt-8 text-center text-xs text-slate-500 space-y-1">
        <p className="flex items-center justify-center gap-2">
          <Shield className="w-3.5 h-3.5 text-sky-500" />
          <span>Encrypted with TLS 1.3 &bull; RSA-2048 DKIM &bull; PostgreSQL Row-Level Security</span>
        </p>
        <p>&copy; 2026 SwordNex Technologies Private Limited. All rights reserved.</p>
      </div>
    </div>
  );
};
