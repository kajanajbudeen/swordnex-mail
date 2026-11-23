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
} from 'lucide-react';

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
        <div className="flex items-center gap-3">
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
          <span>{messages.length} messages</span>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-1.5 animate-fadeIn">
            <button
              onClick={handleBatchMarkRead}
              title="Mark as read"
              className="p-1 hover:text-white hover:bg-slate-800 rounded transition"
            >
              <MailCheck className="w-3.5 h-3.5" />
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
          <div className="h-64 flex flex-col items-center justify-center p-6 text-center text-slate-500">
            <Inbox className="w-10 h-10 stroke-[1.5] mb-2 opacity-50" />
            <p className="text-sm font-medium text-slate-400">No messages in {activeFolder}</p>
            <p className="text-xs text-slate-600 mt-1">Your mail folder is up to date.</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isSelected = selectedMessage?.id === msg.id;
            const isChecked = selectedIds.includes(msg.id);

            return (
              <div
                key={msg.id}
                onClick={() => setSelectedMessage(msg)}
                className={`p-3.5 cursor-pointer transition border-l-2 relative group ${
                  isSelected
                    ? 'bg-sky-950/30 border-sky-500'
                    : msg.isRead
                    ? 'bg-transparent hover:bg-slate-800/40 border-transparent'
                    : 'bg-slate-900/40 hover:bg-slate-800/50 border-sky-400/80 font-medium'
                }`}
              >
                {/* Unread dot */}
                {!msg.isRead && (
                  <span className="w-2 h-2 rounded-full bg-sky-400 absolute left-1 top-5 -translate-y-1/2" />
                )}

                {/* Header line: Checkbox, Star, Sender, Date */}
                <div className="flex items-center justify-between gap-2 mb-1">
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

                    <span
                      className={`text-xs truncate ${
                        msg.isRead ? 'text-slate-300' : 'text-white font-semibold'
                      }`}
                    >
                      {msg.fromName || msg.fromAddress}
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
                      msg.isRead ? 'text-slate-400' : 'text-slate-200 font-semibold'
                    }`}
                  >
                    {msg.subject || '(No Subject)'}
                  </span>

                  {msg.attachments && msg.attachments.length > 0 && (
                    <Paperclip className="w-3 h-3 text-slate-500 shrink-0" />
                  )}
                </div>

                {/* Body Snippet Preview */}
                <p className="text-[11px] text-slate-500 truncate pl-6 mt-1 leading-relaxed">
                  {msg.preview}
                </p>

                {/* Labels Chips */}
                {msg.labels && msg.labels.length > 0 && (
                  <div className="flex items-center gap-1.5 pl-6 mt-2">
                    {msg.labels.map((lbl) => (
                      <span
                        key={lbl}
                        className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium"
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
