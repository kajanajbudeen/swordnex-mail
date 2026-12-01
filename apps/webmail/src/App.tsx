import React from 'react';
import { useAuth } from './context/AuthContext';
import { useMail } from './context/MailContext';
import { AuthPortal } from './components/auth/AuthPortal';
import { Sidebar } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { MessageListPane } from './components/mail/MessageListPane';
import { ReadingPane } from './components/mail/ReadingPane';
import { ComposeModal } from './components/mail/ComposeModal';
import { SettingsModal } from './components/settings/SettingsModal';
import { ForcePasswordModal } from './components/auth/ForcePasswordModal';
import { SuperAdminPortal } from './components/admin/SuperAdminPortal';
import { CustomerAdminPortal } from './components/admin/CustomerAdminPortal';
import { ArrowLeft } from 'lucide-react';

export const AppContent: React.FC = () => {
  const { user, isLoading, currentPortal } = useAuth();
  const { selectedMessage, setSelectedMessage, openCompose } = useMail();

  // Keyboard Shortcuts (c = compose, Escape = deselect message)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }
      if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        openCompose();
      } else if (e.key === 'Escape') {
        setSelectedMessage(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openCompose, setSelectedMessage]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#070b14] flex flex-col items-center justify-center text-slate-400 gap-3">
        <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-medium">Initializing SwordNex Mail...</span>
      </div>
    );
  }

  // If not logged in, display the custom branded portal
  if (!user) {
    return <AuthPortal />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#070b14]">
      {/* 1. Left Sidebar */}
      <Sidebar />

      {/* 2. Main Work Area */}
      {currentPortal === 'super_admin' ? (
        <SuperAdminPortal />
      ) : currentPortal === 'tenant_admin' ? (
        <CustomerAdminPortal />
      ) : (
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          {/* Top Navbar */}
          <Navbar />

          {/* Panes Container */}
          <div className="flex-1 flex overflow-hidden relative">
            {/* Mobile Back Button when a message is open on small screens */}
            {selectedMessage && (
              <div className="lg:hidden absolute top-2 left-2 z-20">
                <button
                  onClick={() => setSelectedMessage(null)}
                  className="px-3 py-1.5 bg-slate-900 border border-slate-700 text-xs text-white rounded-lg flex items-center gap-1 shadow-lg"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to list</span>
                </button>
              </div>
            )}

            {/* 2. Middle Column: Message List */}
            <div
              className={`h-full ${
                selectedMessage ? 'hidden lg:flex' : 'flex w-full lg:w-auto'
              }`}
            >
              <MessageListPane />
            </div>

            {/* 3. Right Column: Reading Pane */}
            <div
              className={`flex-1 h-full ${
                !selectedMessage ? 'hidden lg:flex' : 'flex'
              }`}
            >
              <ReadingPane />
            </div>
          </div>
        </div>
      )}

      {/* Compose Window, Settings Dialog & Security Modals */}
      <ComposeModal />
      <SettingsModal />
      <ForcePasswordModal />
    </div>
  );
};

export default AppContent;
