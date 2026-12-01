import React, { useState } from 'react';
import { useMail } from '../../context/MailContext';
import {
  Star,
  Paperclip,
  CheckSquare,
  Square,
  Trash2,
  MailCheck,
  Inbox,
  AlertCircle,
} from 'lucide-react';

const AVATAR_COLORS = [
  'from-sky-600 to-blue-600',
  'from-emerald-600 to-teal-600',
  'from-purple-600 to-indigo-600',
  'from-amber-600 to-orange-600',
  'from-rose-600 to-pink-600',
  'from-cyan-600 to-sky-600',
];

function getAvatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

export const MessageListPane: React.FC = () => {
  const {
    messages,
    selectedMessage,
    setSelectedMessage,
    toggleStar,
    toggleRead,
    deleteMessage,
    activeFolder,
  } = useMail();

  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const isAllSelected = messages.length > 0 && selectedIds.length === messages.length;

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(messages.map((m) => m.id));
    }
  };

  const toggleSelectOne = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleBatchDelete = async () => {
    for (const id of selectedIds) {
      await deleteMessage(id);
    }
    setSelectedIds([]);
  };

  const handleBatchMarkRead = async () => {
    for (const id of selectedIds) {
      const msg = messages.find((m) => m.id === id);
      if (msg && !msg.isRead) {
        await toggleRead(id);
      }
    }
    setSelectedIds([]);
  };

  const formatEmailDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const isToday =
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();

    if (isToday) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div className="w-full lg:w-[380px] xl:w-[420px] bg-[#0c101c] border-r border-slate-800/80 flex flex-col h-full shrink-0 select-none">
      {/* Batch toolbar */}
      <div className="h-11 px-4 border-b border-slate-800/80 flex items-center justify-between text-xs text-slate-400 bg-[#0c101c]">
        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleSelectAll}
            title={isAllSelected ? 'Deselect all' : 'Select all'}
            className="hover:text-white transition"
          >
            {isAllSelected ? (
              <CheckSquare className="w-4 h-4 text-sky-400" />
            ) : (
              <Square className="w-4 h-4 text-slate-500" />
            )}
          </button>
          <span>{messages.length} {messages.length === 1 ? 'message' : 'messages'}</span>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-1.5 animate-fadeIn">
            <button
              onClick={handleBatchMarkRead}
              title="Mark as read"
              className="p-1 hover:text-white hover:bg-slate-800 rounded transition"
            >
              <MailCheck className="w-3.5 h-3.5 text-sky-400" />
            </button>
            <button
              onClick={handleBatchDelete}
              title="Delete selected"
              className="p-1 hover:text-red-400 hover:bg-slate-800 rounded transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/40">
        {messages.length === 0 ? (
          <div className="h-72 flex flex-col items-center justify-center p-6 text-center text-slate-500">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mb-3">
              <Inbox className="w-6 h-6 stroke-[1.5] text-slate-600" />
            </div>
            <p className="text-sm font-semibold text-slate-300">No messages in {activeFolder}</p>
            <p className="text-xs text-slate-500 max-w-xs mt-1">
              Your mailbox is clean and up to date. Incoming messages will appear here in real time.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isSelected = selectedMessage?.id === msg.id;
            const isChecked = selectedIds.includes(msg.id);
            const senderDisplayName = msg.fromName || msg.fromAddress;
            const avatarGrad = getAvatarColor(senderDisplayName);

            return (
              <div
                key={msg.id}
                onClick={() => setSelectedMessage(msg)}
                className={`p-3.5 cursor-pointer transition border-l-2 relative group ${
                  isSelected
                    ? 'bg-sky-950/30 border-sky-500'
                    : msg.isRead
                    ? 'bg-transparent hover:bg-slate-800/40 border-transparent'
                    : 'bg-slate-900/40 hover:bg-slate-800/50 border-sky-400/80'
                }`}
              >
                {/* Unread indicator dot */}
                {!msg.isRead && (
                  <span className="w-2 h-2 rounded-full bg-sky-400 absolute left-1 top-5 -translate-y-1/2" />
                )}

                {/* Top line: Selection, Star, Avatar, Sender Name, Date */}
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      onClick={(e) => toggleSelectOne(e, msg.id)}
                      className="text-slate-500 hover:text-white transition shrink-0"
                    >
                      {isChecked ? (
                        <CheckSquare className="w-3.5 h-3.5 text-sky-400" />
                      ) : (
                        <Square className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition" />
                      )}
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleStar(msg.id);
                      }}
                      className="shrink-0 transition"
                      title={msg.isStarred ? 'Unstar' : 'Star'}
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          msg.isStarred
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-600 hover:text-slate-400'
                        }`}
                      />
                    </button>

                    {/* Sender Avatar */}
                    <div
                      className={`w-6 h-6 rounded-full bg-gradient-to-tr ${avatarGrad} flex items-center justify-center text-[10px] font-bold text-white shrink-0`}
                    >
                      {senderDisplayName.charAt(0).toUpperCase()}
                    </div>

                    <span
                      className={`text-xs truncate ${
                        msg.isRead ? 'text-slate-300 font-normal' : 'text-white font-semibold'
                      }`}
                    >
                      {senderDisplayName}
                    </span>
                  </div>

                  <span className="text-[11px] text-slate-500 shrink-0">
                    {formatEmailDate(msg.date)}
                  </span>
                </div>

                {/* Subject Line */}
                <div className="flex items-center justify-between gap-2 pl-6">
                  <span
                    className={`text-xs truncate ${
                      msg.isRead ? 'text-slate-400 font-normal' : 'text-slate-100 font-semibold'
                    }`}
                  >
                    {msg.subject || '(No Subject)'}
                  </span>

                  <div className="flex items-center gap-1 shrink-0">
                    {msg.isImportant && (
                      <AlertCircle className="w-3 h-3 text-amber-400" />
                    )}
                    {msg.attachments && msg.attachments.length > 0 && (
                      <Paperclip className="w-3 h-3 text-slate-500" />
                    )}
                  </div>
                </div>

                {/* Preview text */}
                <p className="text-[11px] text-slate-500 truncate pl-6 mt-1 leading-relaxed">
                  {msg.preview}
                </p>

                {/* Labels chips */}
                {msg.labels && msg.labels.length > 0 && (
                  <div className="flex items-center gap-1.5 pl-6 mt-2">
                    {msg.labels.map((lbl) => (
                      <span
                        key={lbl}
                        className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800/80 border border-slate-700/60 text-slate-300 font-medium"
                      >
                        {lbl}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
