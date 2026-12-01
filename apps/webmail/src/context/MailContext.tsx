import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { EmailMessage, FolderType } from '../types/mail';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

interface MailContextType {
  activeFolder: FolderType;
  setActiveFolder: (folder: FolderType) => void;
  messages: EmailMessage[];
  selectedMessage: EmailMessage | null;
  setSelectedMessage: (msg: EmailMessage | null) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filter: 'all' | 'unread' | 'starred' | 'attachments';
  setFilter: (f: 'all' | 'unread' | 'starred' | 'attachments') => void;
  folderCounts: Record<FolderType, { total: number; unread: number }>;
  isComposeOpen: boolean;
  setIsComposeOpen: (open: boolean) => void;
  composeDraft: { to?: string; subject?: string; body?: string } | null;
  openCompose: (draft?: { to?: string; subject?: string; body?: string }) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  refreshMessages: () => Promise<void>;
  toggleStar: (id: string) => Promise<void>;
  toggleRead: (id: string) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
  moveMessage: (id: string, dest: FolderType) => Promise<void>;
}

const MailContext = createContext<MailContextType | undefined>(undefined);

export const MailProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [activeFolder, setActiveFolder] = useState<FolderType>('inbox');
  const [messages, setMessages] = useState<EmailMessage[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<EmailMessage | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'starred' | 'attachments'>('all');
  const [isComposeOpen, setIsComposeOpen] = useState<boolean>(false);
  const [composeDraft, setComposeDraft] = useState<{ to?: string; subject?: string; body?: string } | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [folderCounts, setFolderCounts] = useState<Record<FolderType, { total: number; unread: number }>>({
    inbox: { total: 0, unread: 0 },
    sent: { total: 0, unread: 0 },
    drafts: { total: 0, unread: 0 },
    archive: { total: 0, unread: 0 },
    spam: { total: 0, unread: 0 },
    trash: { total: 0, unread: 0 },
    starred: { total: 0, unread: 0 },
    important: { total: 0, unread: 0 },
    snoozed: { total: 0, unread: 0 },
    scheduled: { total: 0, unread: 0 },
  });

  const loadFolderCounts = useCallback(async () => {
    const folders: FolderType[] = ['inbox', 'sent', 'drafts', 'archive', 'spam', 'trash', 'starred', 'important', 'snoozed', 'scheduled'];
    const counts: any = {};
    for (const f of folders) {
      const list = await api.listMessages(f);
      counts[f] = {
        total: list.length,
        unread: list.filter((m) => !m.isRead).length,
      };
    }
    setFolderCounts(counts);
  }, []);

  const refreshMessages = useCallback(async () => {
    const list = await api.listMessages(activeFolder, searchQuery);
    let filtered = list;
    if (filter === 'unread') filtered = list.filter((m) => !m.isRead);
    if (filter === 'starred') filtered = list.filter((m) => m.isStarred);
    if (filter === 'attachments') filtered = list.filter((m) => m.attachments && m.attachments.length > 0);

    setMessages(filtered);

    // If currently selected message was updated or no message is selected on desktop
    if (selectedMessage) {
      const updated = list.find((m) => m.id === selectedMessage.id);
      if (updated) setSelectedMessage(updated);
    } else if (filtered.length > 0 && window.innerWidth >= 1024) {
      // Auto-select first email on desktop
      setSelectedMessage(filtered[0]);
    }

    await loadFolderCounts();
  }, [activeFolder, searchQuery, filter, selectedMessage, loadFolderCounts]);

  useEffect(() => {
    if (user) {
      refreshMessages();
      // Real-time polling every 12 seconds
      const interval = setInterval(refreshMessages, 12000);
      return () => clearInterval(interval);
    }
  }, [user, activeFolder, searchQuery, filter]);

  const openCompose = (draft?: { to?: string; subject?: string; body?: string }) => {
    setComposeDraft(draft || null);
    setIsComposeOpen(true);
  };

  const toggleStar = async (id: string) => {
    await api.toggleStar(id);
    await refreshMessages();
  };

  const toggleRead = async (id: string) => {
    await api.toggleRead(id);
    await refreshMessages();
  };

  const deleteMessage = async (id: string) => {
    await api.deleteMessage(id);
    if (selectedMessage?.id === id) {
      setSelectedMessage(null);
    }
    await refreshMessages();
  };

  const moveMessage = async (id: string, dest: FolderType) => {
    await api.moveMessage(id, dest);
    if (selectedMessage?.id === id) {
      setSelectedMessage(null);
    }
    await refreshMessages();
  };

  return (
    <MailContext.Provider
      value={{
        activeFolder,
        setActiveFolder: (f) => {
          setActiveFolder(f);
          setSelectedMessage(null);
        },
        messages,
        selectedMessage,
        setSelectedMessage,
        searchQuery,
        setSearchQuery,
        filter,
        setFilter,
        folderCounts,
        isComposeOpen,
        setIsComposeOpen,
        composeDraft,
        openCompose,
        isSettingsOpen,
        setIsSettingsOpen,
        isMobileMenuOpen,
        setIsMobileMenuOpen,
        refreshMessages,
        toggleStar,
        toggleRead,
        deleteMessage,
        moveMessage,
      }}
    >
      {children}
    </MailContext.Provider>
  );
};

export const useMail = () => {
  const context = useContext(MailContext);
  if (!context) throw new Error('useMail must be used within a MailProvider');
  return context;
};
