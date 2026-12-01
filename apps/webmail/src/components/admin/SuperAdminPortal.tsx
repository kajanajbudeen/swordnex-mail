import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { SuperAdminMetrics, TenantItem } from '../../types/mail';
import {
  ShieldAlert,
  Server,
  Users,
  Building,
  CreditCard,
  HardDrive,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Search,
  BarChart3,
  DollarSign,
} from 'lucide-react';

export const SuperAdminPortal: React.FC = () => {
  const [metrics, setMetrics] = useState<SuperAdminMetrics | null>(null);
  const [tenants, setTenants] = useState<TenantItem[]>([]);
  const [activeTab, setActiveTab] = useState<'tenants' | 'pricing' | 'health'>('tenants');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [m, t] = await Promise.all([api.getAdminOverview(), api.getAdminTenants()]);
      setMetrics(m);
      setTenants(t);
    } catch (err: any) {
      console.error('Failed to load super admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleStatus = async (tenantId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      await api.updateTenantStatus(tenantId, nextStatus as any);
      setTenants((prev) =>
        prev.map((t) => (t.id === tenantId ? { ...t, status: nextStatus as any } : t))
      );
      setActionSuccess(`Tenant status updated to ${nextStatus.toUpperCase()}`);
      setTimeout(() => setActionSuccess(null), 3000);
    } catch (err: any) {
      alert(`Action failed: ${err.message}`);
    }
  };

  const filteredTenants = tenants.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.primaryDomain && t.primaryDomain.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex-1 flex flex-col h-full bg-[#070b14] overflow-y-auto text-slate-100">
      {/* Top Banner */}
      <div className="border-b border-slate-800 bg-[#0c1222] px-6 py-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded bg-sky-500/20 text-sky-400 font-mono text-xs font-semibold border border-sky-500/30 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                SUPER ADMIN
              </span>
              <h1 className="text-xl font-bold tracking-tight text-white">
                SwordNex Mail Platform Master Console
              </h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Multi-Tenant Global Infrastructure & Operations • Stalwart Mail Server Engine • PostgreSQL 16 RLS
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              disabled={isLoading}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 flex items-center gap-1.5 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh Metrics</span>
            </button>
            <div className="px-3 py-1.5 bg-emerald-950/60 border border-emerald-800/60 rounded-lg text-emerald-400 text-xs flex items-center gap-1.5 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Cluster Online (99.8% SLA)</span>
            </div>
          </div>
        </div>

        {actionSuccess && (
          <div className="mt-3 p-2 bg-emerald-950/60 border border-emerald-800/80 rounded-lg text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Global Key Metrics Grid */}
        {metrics && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mt-5">
            {/* 1. Total Tenants */}
            <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-3.5">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="text-[11px] font-medium uppercase tracking-wider">Total Tenants</span>
                <Building className="w-4 h-4 text-sky-400" />
              </div>
              <div className="text-xl font-bold text-white">{metrics.totalTenants}</div>
              <div className="text-[10px] text-emerald-400 mt-0.5">
                {metrics.activeTenants} active, {Math.max(0, metrics.totalTenants - metrics.activeTenants)} suspended
              </div>
            </div>

            {/* 2. Active Mailboxes */}
            <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-3.5">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="text-[11px] font-medium uppercase tracking-wider">Mailboxes</span>
                <Users className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-xl font-bold text-white">{metrics.totalMailboxes.toLocaleString()}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Across all tenants</div>
            </div>

            {/* 3. Monthly Recurring Revenue */}
            <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-3.5">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="text-[11px] font-medium uppercase tracking-wider">Monthly MRR</span>
                <CreditCard className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-xl font-bold text-white font-mono">
                ₹{metrics.monthlyRecurringRevenueInr.toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] text-emerald-400 mt-0.5">
                ARR: ₹{metrics.annualRecurringRevenueInr.toLocaleString('en-IN')}
              </div>
            </div>

            {/* 4. Daily Email Volume */}
            <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-3.5">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="text-[11px] font-medium uppercase tracking-wider">Traffic Today</span>
                <BarChart3 className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-xl font-bold text-white font-mono">
                {(metrics.inboundMailVolumeToday + metrics.outboundMailVolumeToday).toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                In: {metrics.inboundMailVolumeToday.toLocaleString()} | Out: {metrics.outboundMailVolumeToday.toLocaleString()}
              </div>
            </div>

            {/* 5. Spam Dropped */}
            <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-3.5">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="text-[11px] font-medium uppercase tracking-wider">Spam Blocked</span>
                <AlertTriangle className="w-4 h-4 text-red-400" />
              </div>
              <div className="text-xl font-bold text-white font-mono">
                {metrics.spamBlockedToday.toLocaleString()}
              </div>
              <div className="text-[10px] text-emerald-400 mt-0.5">
                Success: {metrics.deliverySuccessRate}%
              </div>
            </div>

            {/* 6. Storage Pool */}
            <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-3.5">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="text-[11px] font-medium uppercase tracking-wider">S3 Storage</span>
                <HardDrive className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-xl font-bold text-white">6.81 TB</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Pool: 50.0 TB</div>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 mt-5 border-t border-slate-800/80 pt-4">
          <button
            onClick={() => setActiveTab('tenants')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'tenants'
                ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>Tenant Organizations ({tenants.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('pricing')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'pricing'
                ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>Commercial Pricing Tiers</span>
          </button>

          <button
            onClick={() => setActiveTab('health')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              activeTab === 'health'
                ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Server className="w-3.5 h-3.5" />
            <span>Server Topology & Mail Engine</span>
          </button>
        </div>
      </div>

      {/* Main Tab Content */}
      <div className="p-6">
        {/* TAB 1: TENANT ORGANIZATIONS */}
        {activeTab === 'tenants' && (
          <div className="space-y-4">
            {/* Filter & Search Bar */}
            <div className="flex items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tenants by name, slug or domain..."
                  className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition"
                />
              </div>

              <div className="text-xs text-slate-400">
                Showing {filteredTenants.length} of {tenants.length} tenants
              </div>
            </div>

            {/* Tenants Table */}
            <div className="bg-[#0c1222] border border-slate-800 rounded-xl overflow-hidden shadow-xl">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider font-semibold">
                    <th className="py-3 px-4">Organization Name</th>
                    <th className="py-3 px-4">Primary Domain</th>
                    <th className="py-3 px-4">Plan Tier</th>
                    <th className="py-3 px-4">Mailboxes</th>
                    <th className="py-3 px-4">Storage Allocated</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredTenants.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-800/30 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-white">{t.name}</div>
                        <div className="text-[11px] font-mono text-slate-500">{t.id}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-sky-400">
                        {t.primaryDomain || `${t.slug}.swordnex.com`}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                          {t.planTier.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-300">
                        {t.mailboxesCount || 0} / {t.maxMailboxes}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-300">
                        {(t.storageQuotaBytes / 1073741824).toFixed(0)} GB
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium ${
                            t.status === 'active'
                              ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/60'
                              : 'bg-red-950/60 text-red-400 border border-red-800/60'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              t.status === 'active' ? 'bg-emerald-400' : 'bg-red-400'
                            }`}
                          />
                          {t.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleToggleStatus(t.id, t.status)}
                          className={`px-2.5 py-1 rounded text-[11px] font-medium border transition ${
                            t.status === 'active'
                              ? 'border-red-800/70 text-red-400 hover:bg-red-950/50'
                              : 'border-emerald-800/70 text-emerald-400 hover:bg-emerald-950/50'
                          }`}
                        >
                          {t.status === 'active' ? 'Suspend' : 'Reactivate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: PRICING TIERS */}
        {activeTab === 'pricing' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-bold text-white">Commercial SaaS Subscription Plans</h2>
              <p className="text-xs text-slate-400 mt-1">
                Tiered pricing in Indian Rupees (INR) with integrated GST 18% calculation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Plan 1 */}
              <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Personal</div>
                  <div className="mt-2 text-2xl font-bold text-white font-mono">
                    ₹79<span className="text-xs text-slate-400 font-normal"> /user/mo</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2">For founders and professionals starting out.</p>
                  <ul className="mt-4 space-y-2 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" /> 5 GB storage per mailbox
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" /> Custom business domain
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" /> 300 emails/day limit
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" /> Webmail & mobile client
                    </li>
                  </ul>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-800">
                  <span className="text-[11px] text-slate-500 font-mono">CODE: plan_personal</span>
                </div>
              </div>

              {/* Plan 2 */}
              <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-sky-400 uppercase tracking-wider">Business</div>
                  <div className="mt-2 text-2xl font-bold text-white font-mono">
                    ₹149<span className="text-xs text-slate-400 font-normal"> /user/mo</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2">For growing small-to-medium teams.</p>
                  <ul className="mt-4 space-y-2 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" /> 15 GB storage per mailbox
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" /> Multi-domain aliases
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" /> 1,000 emails/day limit
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" /> DKIM-2048 & DMARC reports
                    </li>
                  </ul>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-800">
                  <span className="text-[11px] text-slate-500 font-mono">CODE: plan_business</span>
                </div>
              </div>

              {/* Plan 3 */}
              <div className="bg-[#0f172a] border border-sky-500/50 rounded-xl p-5 flex flex-col justify-between relative shadow-lg shadow-sky-500/10">
                <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-sky-500/20 text-sky-400 text-[10px] font-bold border border-sky-500/30">
                  MOST POPULAR
                </div>
                <div>
                  <div className="text-xs font-semibold text-sky-400 uppercase tracking-wider">Professional</div>
                  <div className="mt-2 text-2xl font-bold text-white font-mono">
                    ₹249<span className="text-xs text-slate-400 font-normal"> /user/mo</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2">For mid-market and compliance-heavy firms.</p>
                  <ul className="mt-4 space-y-2 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" /> 50 GB storage per mailbox
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" /> 3,000 emails/day limit
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" /> Custom branded portal CNAME
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" /> Audit logs & 7-yr retention
                    </li>
                  </ul>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-800">
                  <span className="text-[11px] text-slate-500 font-mono">CODE: plan_professional</span>
                </div>
              </div>

              {/* Plan 4 */}
              <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-purple-400 uppercase tracking-wider">Enterprise</div>
                  <div className="mt-2 text-2xl font-bold text-white font-mono">
                    Custom<span className="text-xs text-slate-400 font-normal"> SLA contract</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2">Dedicated cluster for 500+ corporate seats.</p>
                  <ul className="mt-4 space-y-2 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" /> Unlimited mailbox quotas
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" /> Dedicated IP pool & warm-up
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" /> Single Sign-On (SAML / OIDC)
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" /> 99.99% uptime guarantee
                    </li>
                  </ul>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-800">
                  <span className="text-[11px] text-slate-500 font-mono">CODE: plan_enterprise</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SERVER TOPOLOGY */}
        {activeTab === 'health' && metrics && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-bold text-white">Production Server Health & Mail Services</h2>
              <p className="text-xs text-slate-400 mt-1">
                Real-time daemon statuses across Stalwart, PostgreSQL RLS, Redis queues, and MinIO S3 object storage.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Service 1: Stalwart Mail Server */}
              <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-white text-xs">Stalwart Mail Engine</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                </div>
                <p className="text-[11px] text-slate-400">
                  v0.8.4 Carrier-Grade Engine
                </p>
                <div className="mt-3 p-2 bg-slate-950/70 rounded border border-slate-800/80 font-mono text-[10px] text-slate-300 space-y-1">
                  <div>SMTP: Port 25 / 587 (TLS)</div>
                  <div>IMAP4: Port 993 (TLS)</div>
                  <div>JMAP: Port 8080 (HTTP/2)</div>
                </div>
              </div>

              {/* Service 2: PostgreSQL 16 */}
              <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-white text-xs">PostgreSQL 16 Primary</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                </div>
                <p className="text-[11px] text-slate-400">
                  Row-Level Security (RLS) Active
                </p>
                <div className="mt-3 p-2 bg-slate-950/70 rounded border border-slate-800/80 font-mono text-[10px] text-slate-300 space-y-1">
                  <div>Port: 5432</div>
                  <div>Isolation: current_tenant_id</div>
                  <div>Tables: 32 DDL Entities</div>
                </div>
              </div>

              {/* Service 3: Redis 7 */}
              <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-white text-xs">Redis 7 Cluster</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                </div>
                <p className="text-[11px] text-slate-400">
                  BullMQ Queue & Session Store
                </p>
                <div className="mt-3 p-2 bg-slate-950/70 rounded border border-slate-800/80 font-mono text-[10px] text-slate-300 space-y-1">
                  <div>Port: 6379</div>
                  <div>Queue: mail-outbound-queue</div>
                  <div>Rate Limiter: Active</div>
                </div>
              </div>

              {/* Service 4: MinIO S3 */}
              <div className="bg-[#0f172a] border border-slate-800 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-white text-xs">MinIO S3 Storage</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                </div>
                <p className="text-[11px] text-slate-400">
                  Object Storage for Attachments
                </p>
                <div className="mt-3 p-2 bg-slate-950/70 rounded border border-slate-800/80 font-mono text-[10px] text-slate-300 space-y-1">
                  <div>Port: 9000 / 9001</div>
                  <div>Bucket: swordnex-attachments</div>
                  <div>Encryption: SSE-S3 AES-256</div>
                </div>
              </div>
            </div>

            {/* Server Resource Metrics */}
            <div className="bg-[#0c1222] border border-slate-800 rounded-xl p-5">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
                Hardware Host Utilization (Ubuntu 22.04 LTS Cluster)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">CPU Usage</span>
                    <span className="font-mono text-white">{metrics.serverHealth.cpuUsagePercent}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sky-500 rounded-full"
                      style={{ width: `${metrics.serverHealth.cpuUsagePercent}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">RAM Allocated</span>
                    <span className="font-mono text-white">
                      {(metrics.serverHealth.ramUsageMb / 1024).toFixed(1)} GB /{' '}
                      {(metrics.serverHealth.ramTotalMb / 1024).toFixed(1)} GB
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{
                        width: `${(metrics.serverHealth.ramUsageMb / metrics.serverHealth.ramTotalMb) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">NVMe Disk Usage</span>
                    <span className="font-mono text-white">{metrics.serverHealth.diskUsagePercent}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${metrics.serverHealth.diskUsagePercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
