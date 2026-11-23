import React from 'react';
import { useMail } from '../../context/MailContext';
import { useAuth } from '../../context/AuthContext';
import { FolderType } from '../../types/mail';
import {
  Inbox,
  Send,
  FileText,
  Archive,
  AlertOctagon,
  Trash2,
  Star,
  Settings,
  Plus,
  Shield,
  HardDrive,
  LogOut,
  Tag,
  Mail,
  Building,
  ShieldAlert,
  ArrowLeft,
} from 'lucide-react';

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  folder: FolderType;
  unreadCount?: number;
  isActive: boolean;
  onClick: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  icon,
  label,
  unreadCount,
  isActive,
  onClick,
}) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition group ${
      isActive
        ? 'bg-sky-600/15 text-sky-400 border border-sky-500/20'
        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
    }`}
  >
    <div className="flex items-center gap-3">
      <span className={isActive ? 'text-sky-400' : 'text-slate-400 group-hover:text-slate-200'}>
        {icon}
      </span>
      <span>{label}</span>
    </div>
    {unreadCount !== undefined && unreadCount > 0 && (
      <span
        className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
          isActive
            ? 'bg-sky-500 text-white'
            : 'bg-slate-800 text-slate-300 group-hover:bg-slate-700'
        }`}
      >
        {unreadCount}
      </span>
    )}
  </button>
);

export const Sidebar: React.FC = () => {
  const { activeFolder, setActiveFolder, folderCounts, openCompose, setIsSettingsOpen } = useMail();
  const { user, logout, currentPortal, setCurrentPortal } = useAuth();

  const isSuperAdmin = Boolean(user?.roles?.includes('super_admin'));
  const isTenantAdmin = Boolean(user?.roles?.includes('tenant_admin')) || isSuperAdmin;

  const usedGb = ((user?.storageUsedBytes || 1548000000) / (1024 * 1024 * 1024)).toFixed(1);
  const totalGb = ((user?.storageQuotaBytes || 53687091200) / (1024 * 1024 * 1024)).toFixed(0);
  const percentage = Math.round((Number(usedGb) / Number(totalGb)) * 100);

  return (
    <aside className="w-64 bg-[#090d16] border-r border-slate-800/80 flex flex-col h-screen shrink-0 select-none">
      {/* Brand logo */}
      <div className="h-16 flex items-center px-5 border-b border-slate-800/80 gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-600 to-blue-500 flex items-center justify-center shadow-md shadow-sky-500/20">
          <Shield className="w-5 h-5 text-white stroke-[2.2]" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5 leading-none">
            SwordNex <span className="text-sky-400 font-semibold">Mail</span>
          </h2>
          <span className="text-[10px] text-slate-400 tracking-wider font-medium uppercase">
            {currentPortal === 'super_admin'
              ? 'admin.swordnex.com'
              : currentPortal === 'tenant_admin'
              ? 'account.swordnex.com'
              : 'mail.swordnex.com'}
          </span>
        </div>
      </div>

      {/* Role-Based Portal Switcher */}
      <div className="px-3 pt-3 pb-2 border-b border-slate-800/60 space-y-1">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2">
          Platform Portals
        </div>

        {/* 1. Webmail */}
        <button
          onClick={() => setCurrentPortal('webmail')}
          className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
            currentPortal === 'webmail'
              ? 'bg-sky-600/20 text-sky-400 border border-sky-500/30 shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Mail className="w-3.5 h-3.5" />
            <span>Webmail User</span>
          </div>
          <span className="text-[9px] font-mono text-slate-500">mail</span>
        </button>

        {/* 2. Customer Admin */}
        {isTenantAdmin && (
          <button
            onClick={() => setCurrentPortal('tenant_admin')}
            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              currentPortal === 'tenant_admin'
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Building className="w-3.5 h-3.5" />
              <span>Tenant Admin</span>
            </div>
            <span className="text-[9px] font-mono text-slate-500">account</span>
          </button>
        )}

        {/* 3. Super Admin */}
        {isSuperAdmin && (
          <button
            onClick={() => setCurrentPortal('super_admin')}
            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              currentPortal === 'super_admin'
                ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Super Admin</span>
            </div>
            <span className="text-[9px] font-mono text-slate-500">admin</span>
          </button>
        )}
      </div>

      {/* Webmail specific compose and folders */}
      {currentPortal === 'webmail' ? (
        <>
          {/* Compose Button */}
          <div className="p-4">
            <button
              onClick={() => openCompose()}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-medium text-sm rounded-xl shadow-lg shadow-sky-600/20 flex items-center justify-center gap-2.5 transition active:scale-[0.98]"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>New Message</span>
            </button>
          </div>

          {/* Navigation Folders */}
          <div className="flex-1 overflow-y-auto px-3 space-y-1">
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-3 py-1.5">
              Mailboxes
            </div>

            <SidebarItem
              icon={<Inbox className="w-4 h-4" />}
              label="Inbox"
              folder="inbox"
              unreadCount={folderCounts.inbox.unread}
              isActive={activeFolder === 'inbox'}
              onClick={() => setActiveFolder('inbox')}
            />

            <SidebarItem
              icon={<Star className="w-4 h-4" />}
              label="Starred"
              folder="starred"
              unreadCount={folderCounts.starred.unread}
              isActive={activeFolder === 'starred'}
              onClick={() => setActiveFolder('starred')}
            />

            <SidebarItem
              icon={<Send className="w-4 h-4" />}
              label="Sent"
              folder="sent"
              isActive={activeFolder === 'sent'}
              onClick={() => setActiveFolder('sent')}
            />

            <SidebarItem
              icon={<FileText className="w-4 h-4" />}
              label="Drafts"
              folder="drafts"
              unreadCount={folderCounts.drafts.total}
              isActive={activeFolder === 'drafts'}
              onClick={() => setActiveFolder('drafts')}
            />

            <SidebarItem
              icon={<Archive className="w-4 h-4" />}
              label="Archive"
              folder="archive"
              isActive={activeFolder === 'archive'}
              onClick={() => setActiveFolder('archive')}
            />

            <SidebarItem
              icon={<AlertOctagon className="w-4 h-4" />}
              label="Spam"
              folder="spam"
              unreadCount={folderCounts.spam.unread}
              isActive={activeFolder === 'spam'}
              onClick={() => setActiveFolder('spam')}
            />

            <SidebarItem
              icon={<Trash2 className="w-4 h-4" />}
              label="Trash"
              folder="trash"
              isActive={activeFolder === 'trash'}
              onClick={() => setActiveFolder('trash')}
            />

            {/* Labels / Tags section */}
            <div className="pt-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-3 py-1.5 flex items-center justify-between">
              <span>Categories</span>
              <Tag className="w-3 h-3 text-slate-500" />
            </div>
            <div className="px-3 py-1 space-y-1.5 text-xs text-slate-400">
              <div className="flex items-center gap-2.5 py-1 hover:text-slate-200 cursor-pointer">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>Security & Infra</span>
              </div>
              <div className="flex items-center gap-2.5 py-1 hover:text-slate-200 cursor-pointer">
                <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                <span>Enterprise Clients</span>
              </div>
              <div className="flex items-center gap-2.5 py-1 hover:text-slate-200 cursor-pointer">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                <span>GST Invoicing</span>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="flex-1 p-4 space-y-3">
          <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl text-xs space-y-2">
            <div className="font-semibold text-white flex items-center gap-1.5">
              {currentPortal === 'super_admin' ? (
                <>
                  <ShieldAlert className="w-4 h-4 text-purple-400" />
                  <span>Super Admin Active</span>
                </>
              ) : (
                <>
                  <Building className="w-4 h-4 text-amber-400" />
                  <span>Tenant Admin Active</span>
                </>
              )}
            </div>
            <p className="text-[11px] text-slate-400">
              {currentPortal === 'super_admin'
                ? 'Monitoring global platform metrics, multi-tenant state, and mail clusters.'
                : 'Managing enterprise domain DNS records, provisioning mailboxes, and tracking quotas.'}
            </p>
            <button
              onClick={() => setCurrentPortal('webmail')}
              className="w-full mt-2 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Webmail</span>
            </button>
          </div>
        </div>
      )}

      {/* Storage Quota Meter */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-900/40">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <div className="flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-sky-400" />
            <span className="font-medium">Cloud Storage</span>
          </div>
          <span className="font-semibold text-slate-300">{percentage}%</span>
        </div>
        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-sky-500 to-blue-500 rounded-full transition-all duration-500"
            style={{ width: `${Math.max(percentage, 5)}%` }}
          />
        </div>
        <div className="mt-1.5 text-[11px] text-slate-500 text-right">
          {usedGb} GB of {totalGb} GB used
        </div>
      </div>

      {/* User profile & Settings */}
      <div className="p-3 border-t border-slate-800/80 flex items-center justify-between bg-[#080c14]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-sky-700 to-blue-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
            {user?.fullName?.charAt(0) || 'A'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-200 truncate">{user?.fullName || 'Administrator'}</p>
            <p className="text-[11px] text-slate-400 truncate">{user?.email || 'admin@swordnex.com'}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsSettingsOpen(true)}
            title="Settings"
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-lg transition"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            onClick={logout}
            title="Sign out"
            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800/80 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
