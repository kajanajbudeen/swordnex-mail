import { create } from 'zustand';
import { EmailMessage, FolderType } from '../types/mail';

interface MailState {
  messages: EmailMessage[];
  selectedMessage: EmailMessage | null;
  activeFolder: FolderType;
  searchQuery: string;
  filter: 'all' | 'unread' | 'starred' | 'attachments';
  isComposeOpen: boolean;
  composeDraft: { to: string; subject: string; bodyHtml: string } | null;
  isSettingsOpen: boolean;
  isSocketConnected: boolean;

  setMessages: (messages: EmailMessage[]) => void;
  addMessage: (message: EmailMessage) => void;
  setSelectedMessage: (msg: EmailMessage | null) => void;
  setActiveFolder: (folder: FolderType) => void;
  setSearchQuery: (query: string) => void;
  setFilter: (filter: 'all' | 'unread' | 'starred' | 'attachments') => void;
  openCompose: (draft?: { to: string; subject: string; bodyHtml: string }) => void;
  closeCompose: () => void;
  setIsSettingsOpen: (open: boolean) => void;
  setSocketConnected: (connected: boolean) => void;
  toggleStarred: (messageId: string) => void;
  markAsRead: (messageId: string, isRead?: boolean) => void;
  moveMessage: (messageId: string, destination: FolderType) => void;
  deleteMessageLocally: (messageId: string) => void;
}

export const useMailStore = create<MailState>((set) => ({
  messages: [],
  selectedMessage: null,
  activeFolder: 'inbox',
  searchQuery: '',
  filter: 'all',
  isComposeOpen: false,
  composeDraft: null,
  isSettingsOpen: false,
  isSocketConnected: false,

  setMessages: (messages) => set({ messages }),

  addMessage: (message) =>
    set((state) => ({
      messages: [message, ...state.messages.filter((m) => m.id !== message.id)],
    })),

  setSelectedMessage: (selectedMessage) => set({ selectedMessage }),
  setActiveFolder: (activeFolder) => set({ activeFolder, selectedMessage: null }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setFilter: (filter) => set({ filter }),

  openCompose: (draft) =>
    set({
      isComposeOpen: true,
      composeDraft: draft || { to: '', subject: '', bodyHtml: '' },
    }),

  closeCompose: () => set({ isComposeOpen: false, composeDraft: null }),
  setIsSettingsOpen: (isSettingsOpen) => set({ isSettingsOpen }),
  setSocketConnected: (isSocketConnected) => set({ isSocketConnected }),

  toggleStarred: (messageId) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId ? { ...m, isStarred: !m.isStarred } : m
      ),
      selectedMessage:
        state.selectedMessage?.id === messageId
          ? { ...state.selectedMessage, isStarred: !state.selectedMessage.isStarred }
          : state.selectedMessage,
    })),

  markAsRead: (messageId, isRead = true) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId ? { ...m, isRead } : m
      ),
      selectedMessage:
        state.selectedMessage?.id === messageId
          ? { ...state.selectedMessage, isRead }
          : state.selectedMessage,
    })),

  moveMessage: (messageId, destination) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId ? { ...m, folder: destination } : m
      ),
      selectedMessage:
        state.selectedMessage?.id === messageId ? null : state.selectedMessage,
    })),

  deleteMessageLocally: (messageId) =>
    set((state) => ({
      messages: state.messages.filter((m) => m.id !== messageId),
      selectedMessage:
        state.selectedMessage?.id === messageId ? null : state.selectedMessage,
    })),
}));
