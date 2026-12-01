import React, { useState, useEffect } from 'react';
import { useMail } from '../../context/MailContext';
import {
  Search,
  RotateCw,
  ShieldCheck,
  HelpCircle,
  Sun,
  Moon,
  Filter,
  X,
  Bell,
  Command,
  Menu,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { activeFolder, searchQuery, setSearchQuery, filter, setFilter, refreshMessages, isMobileMenuOpen, setIsMobileMenuOpen } = useMail();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Advanced search states
  const [advFrom, setAdvFrom] = useState('');
  const [advTo, setAdvTo] = useState('');
  const [advSubject, setAdvSubject] = useState('');
  const [advHasAttachment, setAdvHasAttachment] = useState(false);
  const [advIsUnread, setAdvIsUnread] = useState(false);

  useEffect(() => {
    // Check saved theme
    const savedTheme = localStorage.getItem('swordnex_theme');
    if (savedTheme === 'light') {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    } else {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('swordnex_theme', 'light');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('swordnex_theme', 'dark');
      setIsDarkMode(true);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshMessages();
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  const applyAdvancedSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const parts: string[] = [];
    if (advFrom) parts.push(`from:${advFrom}`);
    if (advTo) parts.push(`to:${advTo}`);
    if (advSubject) parts.push(`subject:${advSubject}`);
    if (advHasAttachment) parts.push('has:attachment');
    if (advIsUnread) parts.push('is:unread');

    setSearchQuery(parts.join(' '));
    setShowAdvancedSearch(false);
  };

  const folderTitle = activeFolder.charAt(0).toUpperCase() + activeFolder.slice(1);

  return (
    <header className="h-16 border-b border-slate-800/80 bg-[#0b0f19] px-4 md:px-6 flex items-center justify-between gap-3 select-none shrink-0 relative z-30">
      {/* Folder Title */}
      <div className="flex items-center gap-2 min-w-[100px] md:min-w-[140px]">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-1.5 text-slate-400 hover:text-white rounded-lg md:hidden"
          title="Open Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-base md:text-lg font-bold text-white tracking-tight truncate">{folderTitle}</h1>
      </div>

      {/* Center Search Bar with Advanced Filter Toggle */}
      <div className="flex-1 max-w-xl relative">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search email, sender, subject, or query..."
            className="w-full pl-10 pr-16 py-2 bg-slate-900/80 border border-slate-800 rounded-xl text-xs md:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="p-1 text-slate-400 hover:text-white text-xs"
                title="Clear"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}
              className={`p-1.5 rounded-lg text-xs transition ${
                showAdvancedSearch
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="Advanced Search Filters"
            >
              <Filter className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Advanced Search Popup Drawer */}
        {showAdvancedSearch && (
          <div className="absolute left-0 top-full mt-2 w-full bg-[#0f172a] border border-slate-700/80 rounded-2xl shadow-2xl p-4 text-xs space-y-3 z-50">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-semibold text-white">Advanced Search Filters</span>
              <button
                onClick={() => setShowAdvancedSearch(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <form onSubmit={applyAdvancedSearch} className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">From</label>
                  <input
                    type="text"
                    value={advFrom}
                    onChange={(e) => setAdvFrom(e.target.value)}
                    placeholder="sender@domain.com"
                    className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">To</label>
                  <input
                    type="text"
                    value={advTo}
                    onChange={(e) => setAdvTo(e.target.value)}
                    placeholder="recipient@domain.com"
                    className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Subject</label>
                <input
                  type="text"
                  value={advSubject}
                  onChange={(e) => setAdvSubject(e.target.value)}
                  placeholder="Subject keywords"
                  className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                />
              </div>
              <div className="flex items-center gap-4 pt-1">
                <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={advHasAttachment}
                    onChange={(e) => setAdvHasAttachment(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700"
                  />
                  <span>Has Attachment</span>
                </label>
                <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={advIsUnread}
                    onChange={(e) => setAdvIsUnread(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700"
                  />
                  <span>Is Unread</span>
                </label>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setAdvFrom('');
                    setAdvTo('');
                    setAdvSubject('');
                    setAdvHasAttachment(false);
                    setAdvIsUnread(false);
                  }}
                  className="px-3 py-1.5 text-slate-400 hover:text-white"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg font-medium"
                >
                  Search
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Filter Toggles & Actions */}
      <div className="flex items-center gap-2">
        {/* Filter Pills */}
        <div className="hidden md:flex items-center bg-slate-900/60 p-1 border border-slate-800 rounded-xl text-xs font-medium">
          <button
            onClick={() => setFilter('all')}
            className={`px-2.5 py-1 rounded-lg transition ${
              filter === 'all' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-2.5 py-1 rounded-lg transition ${
              filter === 'unread' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Unread
          </button>
          <button
            onClick={() => setFilter('starred')}
            className={`px-2.5 py-1 rounded-lg transition ${
              filter === 'starred' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Starred
          </button>
          <button
            onClick={() => setFilter('attachments')}
            className={`px-2.5 py-1 rounded-lg transition ${
              filter === 'attachments' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Files
          </button>
        </div>

        {/* Refresh button */}
        <button
          onClick={handleRefresh}
          title="Refresh Inbox"
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-xl border border-slate-800 transition"
        >
          <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-sky-400' : ''}`} />
        </button>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="p-2 text-slate-400 hover:text-amber-300 hover:bg-slate-800/80 rounded-xl border border-slate-800 transition"
        >
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Shortcuts Helper */}
        <button
          onClick={() => setShowShortcuts(!showShortcuts)}
          title="Keyboard Shortcuts"
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-xl border border-slate-800 transition hidden sm:flex"
        >
          <Command className="w-4 h-4" />
        </button>

        {/* Security / Mail Server status pill */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 rounded-xl text-xs font-medium">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>TLS 1.3 Active</span>
        </div>

        {/* Notifications */}
        <button
          title="Notifications"
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-xl border border-slate-800 transition relative"
        >
          <Bell className="w-4 h-4" />
          <span className="w-1.5 h-1.5 bg-sky-400 rounded-full absolute top-2 right-2" />
        </button>

        {/* Help Docs link */}
        <a
          href="https://swordnex.com"
          target="_blank"
          rel="noreferrer"
          title="SwordNex Platform Support"
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-xl border border-slate-800 transition"
        >
          <HelpCircle className="w-4 h-4" />
        </a>
      </div>

      {/* Keyboard Shortcuts Modal */}
      {showShortcuts && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f172a] border border-slate-800 rounded-2xl w-full max-w-sm p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-semibold text-white text-sm">Keyboard Shortcuts</span>
              <button onClick={() => setShowShortcuts(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs space-y-2 text-slate-300">
              <div className="flex items-center justify-between py-1 border-b border-slate-800/40">
                <span>Compose new email</span>
                <kbd className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-200 font-mono">C</kbd>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-800/40">
                <span>Deselect message / Close</span>
                <kbd className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-200 font-mono">Esc</kbd>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-800/40">
                <span>Reply to sender</span>
                <kbd className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-200 font-mono">R</kbd>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-800/40">
                <span>Forward message</span>
                <kbd className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-200 font-mono">F</kbd>
              </div>
              <div className="flex items-center justify-between py-1">
                <span>Send message</span>
                <kbd className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-200 font-mono">Ctrl + Enter</kbd>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
