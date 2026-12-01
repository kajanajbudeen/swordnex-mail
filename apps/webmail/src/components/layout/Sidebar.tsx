import React, { useState } from 'react';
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
  Clock,
  Folder,
  Users,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  folder: FolderType;
  unreadCount?: number;
  isActive: boolean;
  isCollapsed: boolean;
  onClick: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  icon,
  label,
  unreadCount,
  isActive,
  isCollapsed,
  onClick,
}) => (
  <button
    onClick={onClick}
    title={isCollapsed ? label : undefined}
    className={`w-full flex items-center ${
      isCollapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2'
    } rounded-xl text-sm font-medium transition group ${
      isActive
        ? 'bg-sky-600/15 text-sky-400 border border-sky-500/20 shadow-sm'
        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
    }`}
  >
    <div className="flex items-center gap-3 min-w-0">
      <span className={isActive ? 'text-sky-400' : 'text-slate-400 group-hover:text-slate-200'}>
        {icon}
      </span>
      {!isCollapsed && <span className="truncate">{label}</span>}
    </div>
    {!isCollapsed && unreadCount !== undefined && unreadCount > 0 && (
      <span
        className={`px-2 py-0.5 text-xs font-semibold rounded-full shrink-0 ${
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
  const { activeFolder, setActiveFolder, folderCounts, openCompose, setIsSettingsOpen, isMobileMenuOpen, setIsMobileMenuOpen } = useMail();
  const { user, logout, currentPortal, setCurrentPortal } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const isSuperAdmin = Boolean(user?.role === 'SUPERADMIN' || user?.roles?.includes('super_admin'));
  const isTenantAdmin = Boolean(user?.role === 'ADMIN' || user?.roles?.includes('tenant_admin'));

  const usedBytes = user?.storageUsedBytes || 0;
  const quotaBytes = user?.storageQuotaBytes || 10737418240; // 10 GB default
  const usedGb = (usedBytes / (1024 * 1024 * 1024)).toFixed(1);
  const totalGb = (quotaBytes / (1024 * 1024 * 1024)).toFixed(0);
  const percentage = Math.min(Math.round((usedBytes / quotaBytes) * 100), 100);

  const handleSelectFolder = (f: FolderType) => {
    setActiveFolder(f);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden animate-fadeIn"
        />
      )}

      <aside
        className={`${
          isMobileMenuOpen ? 'fixed inset-y-0 left-0 z-40 flex w-64 shadow-2xl' : 'hidden md:flex'
        } ${
          isCollapsed ? 'md:w-18' : 'md:w-64'
        } bg-[#090d16] border-r border-slate-800/80 flex-col h-screen shrink-0 select-none transition-all duration-300 relative`}
      >
        {/* Brand logo & collapse toggle */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800/80">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-600 to-blue-500 flex items-center justify-center shadow-md shadow-sky-500/20 shrink-0">
              <Shield className="w-5 h-5 text-white stroke-[2.2]" />
            </div>
            {(!isCollapsed || isMobileMenuOpen) && (
              <div className="min-w-0">
                <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5 leading-none">
                  SwordNex <span className="text-sky-400 font-semibold">Mail</span>
                </h2>
                <span className="text-[10px] text-slate-400 tracking-wider font-medium uppercase truncate block">
                  mail.swordnex.com
                </span>
              </div>
            )}
          </div>

          <button
            onClick={() => {
              if (isMobileMenuOpen) {
                setIsMobileMenuOpen(false);
              } else {
                setIsCollapsed(!isCollapsed);
              }
            }}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-lg transition"
            title={isMobileMenuOpen ? 'Close' : isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isMobileMenuOpen ? (
              <ChevronLeft className="w-4 h-4 md:hidden" />
            ) : isCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

      {/* Compose Button */}
      <div className="p-3">
        <button
          onClick={() => openCompose()}
          title="New Message"
          className={`w-full py-2.5 ${
            isCollapsed ? 'px-0 justify-center' : 'px-4 justify-center'
          } bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-medium text-sm rounded-xl shadow-lg shadow-sky-600/20 flex items-center gap-2.5 transition active:scale-[0.98]`}
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          {!isCollapsed && <span>New Message</span>}
        </button>
      </div>

      {/* Navigation Folders Scroll Area */}
      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {!isCollapsed && (
          <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-3 py-1">
            Mailboxes
          </div>
        )}

        <SidebarItem
          icon={<Inbox className="w-4 h-4" />}
          label="Inbox"
          folder="inbox"
          unreadCount={folderCounts.inbox?.unread}
          isActive={activeFolder === 'inbox'}
          isCollapsed={isCollapsed}
          onClick={() => handleSelectFolder('inbox')}
        />

        <SidebarItem
          icon={<Star className="w-4 h-4" />}
          label="Starred"
          folder="starred"
          unreadCount={folderCounts.starred?.unread}
          isActive={activeFolder === 'starred'}
          isCollapsed={isCollapsed}
          onClick={() => handleSelectFolder('starred')}
        />

        <SidebarItem
          icon={<Send className="w-4 h-4" />}
          label="Sent"
          folder="sent"
          isActive={activeFolder === 'sent'}
          isCollapsed={isCollapsed}
          onClick={() => handleSelectFolder('sent')}
        />

        <SidebarItem
          icon={<FileText className="w-4 h-4" />}
          label="Drafts"
          folder="drafts"
          unreadCount={folderCounts.drafts?.total}
          isActive={activeFolder === 'drafts'}
          isCollapsed={isCollapsed}
          onClick={() => handleSelectFolder('drafts')}
        />

        <SidebarItem
          icon={<Clock className="w-4 h-4" />}
          label="Snoozed"
          folder="snoozed"
          unreadCount={folderCounts.snoozed?.total}
          isActive={activeFolder === 'snoozed'}
          isCollapsed={isCollapsed}
          onClick={() => handleSelectFolder('snoozed')}
        />

        <SidebarItem
          icon={<Archive className="w-4 h-4" />}
          label="Archive"
          folder="archive"
          isActive={activeFolder === 'archive'}
          isCollapsed={isCollapsed}
          onClick={() => handleSelectFolder('archive')}
        />

        <SidebarItem
          icon={<AlertOctagon className="w-4 h-4" />}
          label="Spam"
          folder="spam"
          unreadCount={folderCounts.spam?.unread}
          isActive={activeFolder === 'spam'}
          isCollapsed={isCollapsed}
          onClick={() => handleSelectFolder('spam')}
        />

        <SidebarItem
          icon={<Trash2 className="w-4 h-4" />}
          label="Trash"
          folder="trash"
          isActive={activeFolder === 'trash'}
          isCollapsed={isCollapsed}
          onClick={() => handleSelectFolder('trash')}
        />

        {/* Labels & Categories */}
        {!isCollapsed && (
          <>
            <div className="pt-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-3 py-1 flex items-center justify-between">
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

            {/* Custom Folders & Shared Mailboxes */}
            <div className="pt-4 text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-3 py-1 flex items-center justify-between">
              <span>Shared & Folders</span>
              <Folder className="w-3 h-3 text-slate-500" />
            </div>
            <div className="px-3 py-1 space-y-1.5 text-xs text-slate-400">
              <div className="flex items-center gap-2 py-1 hover:text-slate-200 cursor-pointer">
                <Users className="w-3.5 h-3.5 text-sky-400" />
                <span>Shared Mailbox</span>
              </div>
            </div>

            {/* Privileged Portal Links (Only visible if the logged-in user actually holds the role) */}
            {(isSuperAdmin || isTenantAdmin) && (
              <div className="pt-4 border-t border-slate-800/60 mt-3 px-2 space-y-1">
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2">
                  Management
                </div>
                {isTenantAdmin && (
                  <button
                    onClick={() => setCurrentPortal(currentPortal === 'tenant_admin' ? 'webmail' : 'tenant_admin')}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                      currentPortal === 'tenant_admin'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'text-slate-400 hover:text-amber-300 hover:bg-slate-800/40'
                    }`}
                  >
                    <span>{currentPortal === 'tenant_admin' ? '← Back to Webmail' : 'Domain Admin'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
                {isSuperAdmin && (
                  <button
                    onClick={() => setCurrentPortal(currentPortal === 'super_admin' ? 'webmail' : 'super_admin')}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                      currentPortal === 'super_admin'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        : 'text-slate-400 hover:text-purple-300 hover:bg-slate-800/40'
                    }`}
                  >
                    <span>{currentPortal === 'super_admin' ? '← Back to Webmail' : 'Platform Console'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Storage Quota Meter (Real user storage) */}
      {!isCollapsed ? (
        <div className="p-3 border-t border-slate-800/80 bg-slate-900/40">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <div className="flex items-center gap-1.5">
              <HardDrive className="w-3.5 h-3.5 text-sky-400" />
              <span className="font-medium">Cloud Storage</span>
            </div>
            <span className="font-semibold text-slate-300">{percentage}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-500 to-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.max(percentage, 2)}%` }}
            />
          </div>
          <div className="mt-1 text-[11px] text-slate-500 text-right">
            {usedGb} GB of {totalGb} GB used
          </div>
        </div>
      ) : (
        <div className="p-2 border-t border-slate-800/80 flex justify-center" title={`${percentage}% storage used`}>
          <HardDrive className="w-4 h-4 text-sky-400" />
        </div>
      )}

      {/* User profile & Settings */}
      <div className="p-3 border-t border-slate-800/80 flex items-center justify-between bg-[#080c14]">
        {!isCollapsed ? (
          <>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-sky-700 to-blue-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                {user?.fullName?.charAt(0) || user?.email?.charAt(0) || 'U'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-200 truncate">{user?.fullName || 'Mailbox User'}</p>
                <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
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
          </>
        ) : (
          <div className="w-full flex flex-col items-center gap-2">
            <button
              onClick={() => setIsSettingsOpen(true)}
              title="Settings"
              className="p-1.5 text-slate-400 hover:text-white rounded-lg"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              onClick={logout}
              title="Sign out"
              className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
    </>
  );
};
