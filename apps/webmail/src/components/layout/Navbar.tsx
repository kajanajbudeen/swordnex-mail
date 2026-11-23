import React, { useState } from 'react';
import { useMail } from '../../context/MailContext';
import { Search, RotateCw, ShieldCheck, HelpCircle } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { activeFolder, searchQuery, setSearchQuery, filter, setFilter, refreshMessages } = useMail();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshMessages();
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  const folderTitle = activeFolder.charAt(0).toUpperCase() + activeFolder.slice(1);

  return (
    <header className="h-16 border-b border-slate-800/80 bg-[#0b0f19] px-6 flex items-center justify-between gap-4 select-none shrink-0">
      {/* Folder Title */}
      <div className="flex items-center gap-3 min-w-[140px]">
        <h1 className="text-lg font-bold text-white tracking-tight">{folderTitle}</h1>
      </div>

      {/* Center Search Bar */}
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search email, sender, subject, or content..."
            className="w-full pl-10 pr-4 py-2 bg-slate-900/80 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Filter Toggles & Actions */}
      <div className="flex items-center gap-2">
        {/* Filter Pills */}
        <div className="hidden md:flex items-center bg-slate-900/60 p-1 border border-slate-800 rounded-xl text-xs font-medium">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-lg transition ${
              filter === 'all' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-3 py-1 rounded-lg transition ${
              filter === 'unread' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Unread
          </button>
          <button
            onClick={() => setFilter('starred')}
            className={`px-3 py-1 rounded-lg transition ${
              filter === 'starred' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Starred
          </button>
          <button
            onClick={() => setFilter('attachments')}
            className={`px-3 py-1 rounded-lg transition ${
              filter === 'attachments' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Files
          </button>
        </div>

        {/* Refresh button */}
        <button
          onClick={handleRefresh}
          title="Refresh Inbox (Live Polling)"
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-xl border border-slate-800 transition"
        >
          <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-sky-400' : ''}`} />
        </button>

        {/* Security / Mail Server status pill */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 rounded-xl text-xs font-medium">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>TLS 1.3 Active</span>
        </div>

        {/* Help Docs link */}
        <a
          href="https://docs.swordnex.com"
          target="_blank"
          rel="noreferrer"
          title="Documentation"
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-xl border border-slate-800 transition"
        >
          <HelpCircle className="w-4 h-4" />
        </a>
      </div>
    </header>
  );
};
