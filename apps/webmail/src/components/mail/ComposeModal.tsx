import React, { useState, useEffect, useRef } from 'react';
import { useMail } from '../../context/MailContext';
import { api } from '../../services/api';
import {
  X,
  Minus,
  Paperclip,
  Send,
  Trash2,
  Bold,
  Italic,
  Underline,
  List,
  Quote,
  Check,
  AlertCircle,
} from 'lucide-react';

export const ComposeModal: React.FC = () => {
  const { isComposeOpen, setIsComposeOpen, composeDraft, refreshMessages } = useMail();

  const [to, setTo] = useState('');
  const [cc, setCc] = useState('');
  const [bcc, setBcc] = useState('');
  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [attachments, setAttachments] = useState<Array<{ filename: string; sizeBytes: number; contentType: string }>>([]);
  const [isSending, setIsSending] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isComposeOpen) {
      if (composeDraft) {
        setTo(composeDraft.to || '');
        setSubject(composeDraft.subject || '');
        setBody(composeDraft.body || '');
      } else {
        const settings = api.getSettings();
        setTo('');
        setSubject('');
        setBody(`<br/><br/>${settings.signatureHtml}`);
      }
      setIsMinimized(false);
      setStatusMessage(null);
    }
  }, [isComposeOpen, composeDraft]);

  if (!isComposeOpen) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!to.trim()) {
      setStatusMessage('Please specify at least one recipient (To)');
      return;
    }

    setIsSending(true);
    setStatusMessage(null);

    const recipientList = to.split(',').map((s) => s.trim()).filter(Boolean);
    const ccList = cc ? cc.split(',').map((s) => s.trim()).filter(Boolean) : undefined;
    const bccList = bcc ? bcc.split(',').map((s) => s.trim()).filter(Boolean) : undefined;

    try {
      await api.sendMessage({
        to: recipientList,
        cc: ccList,
        bcc: bccList,
        subject: subject || '(No Subject)',
        bodyHtml: body,
        attachments,
      });

      await refreshMessages();
      setIsComposeOpen(false);
    } catch (err: any) {
      setStatusMessage(err.message || 'Failed to dispatch email');
    } finally {
      setIsSending(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newAtts: Array<{ filename: string; sizeBytes: number; contentType: string }> = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      newAtts.push({
        filename: f.name,
        sizeBytes: f.size,
        contentType: f.type || 'application/octet-stream',
      });
    }

    setAttachments((prev) => [...prev, ...newAtts]);
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div
      className={`fixed bottom-0 right-6 z-50 transition-all duration-300 shadow-2xl ${
        isMinimized ? 'w-72 h-12' : 'w-[580px] h-[580px]'
      }`}
    >
      <div className="bg-[#0f172a] border border-slate-700/80 rounded-t-2xl flex flex-col h-full overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="h-11 px-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between select-none">
          <span className="text-xs font-semibold text-white tracking-wide">
            {subject || 'New Message'}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1 text-slate-400 hover:text-white rounded transition"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsComposeOpen(false)}
              className="p-1 text-slate-400 hover:text-red-400 rounded transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Body content if not minimized */}
        {!isMinimized && (
          <form onSubmit={handleSend} className="flex-1 flex flex-col overflow-hidden bg-[#0c101c]">
            {statusMessage && (
              <div className="p-2.5 bg-red-950/60 border-b border-red-800/60 text-xs text-red-200 flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}

            {/* Recipients */}
            <div className="px-4 py-2 border-b border-slate-800/80 space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-400 w-10">To:</span>
                <input
                  type="text"
                  required
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  placeholder="recipient@domain.com, separate with comma"
                  className="flex-1 bg-transparent text-white placeholder-slate-600 focus:outline-none"
                />
                <div className="flex items-center gap-1.5 text-slate-500">
                  {!showCc && (
                    <button
                      type="button"
                      onClick={() => setShowCc(true)}
                      className="hover:text-slate-300"
                    >
                      Cc
                    </button>
                  )}
                  {!showBcc && (
                    <button
                      type="button"
                      onClick={() => setShowBcc(true)}
                      className="hover:text-slate-300"
                    >
                      Bcc
                    </button>
                  )}
                </div>
              </div>

              {showCc && (
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 w-10">Cc:</span>
                  <input
                    type="text"
                    value={cc}
                    onChange={(e) => setCc(e.target.value)}
                    placeholder="cc@domain.com"
                    className="flex-1 bg-transparent text-white placeholder-slate-600 focus:outline-none"
                  />
                </div>
              )}

              {showBcc && (
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 w-10">Bcc:</span>
                  <input
                    type="text"
                    value={bcc}
                    onChange={(e) => setBcc(e.target.value)}
                    placeholder="bcc@domain.com"
                    className="flex-1 bg-transparent text-white placeholder-slate-600 focus:outline-none"
                  />
                </div>
              )}

              <div className="flex items-center gap-2 pt-1 border-t border-slate-800/40">
                <span className="text-slate-400 w-10">Subject:</span>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Subject line"
                  className="flex-1 bg-transparent text-white placeholder-slate-600 focus:outline-none font-medium"
                />
              </div>
            </div>

            {/* Rich text formatting bar */}
            <div className="h-9 px-4 border-b border-slate-800/60 bg-slate-900/40 flex items-center gap-1 text-slate-400 text-xs">
              <button
                type="button"
                onClick={() => setBody((prev) => `<b>${prev}</b>`)}
                title="Bold"
                className="p-1 hover:text-white hover:bg-slate-800 rounded transition"
              >
                <Bold className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setBody((prev) => `<i>${prev}</i>`)}
                title="Italic"
                className="p-1 hover:text-white hover:bg-slate-800 rounded transition"
              >
                <Italic className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setBody((prev) => `<u>${prev}</u>`)}
                title="Underline"
                className="p-1 hover:text-white hover:bg-slate-800 rounded transition"
              >
                <Underline className="w-3.5 h-3.5" />
              </button>
              <span className="w-px h-3.5 bg-slate-800 mx-1" />
              <button
                type="button"
                onClick={() => setBody((prev) => `${prev}<ul><li>Item</li></ul>`)}
                title="Bullet List"
                className="p-1 hover:text-white hover:bg-slate-800 rounded transition"
              >
                <List className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setBody((prev) => `${prev}<blockquote>Quote</blockquote>`)}
                title="Blockquote"
                className="p-1 hover:text-white hover:bg-slate-800 rounded transition"
              >
                <Quote className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Composition editor textarea */}
            <div className="flex-1 p-4 overflow-y-auto">
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Compose your message here..."
                className="w-full h-full bg-transparent text-sm text-slate-200 placeholder-slate-600 focus:outline-none resize-none leading-relaxed"
              />
            </div>

            {/* Attachments pills */}
            {attachments.length > 0 && (
              <div className="px-4 py-2 border-t border-slate-800 bg-slate-900/30 flex items-center gap-2 flex-wrap">
                {attachments.map((att, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800/80 border border-slate-700/60 rounded-lg text-xs text-slate-300"
                  >
                    <Paperclip className="w-3 h-3 text-sky-400" />
                    <span className="max-w-[140px] truncate">{att.filename}</span>
                    <button
                      type="button"
                      onClick={() => removeAttachment(idx)}
                      className="text-slate-400 hover:text-red-400 ml-1"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Bottom Actions toolbar */}
            <div className="h-14 px-4 border-t border-slate-800 bg-[#090d16] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={isSending}
                  className="py-2 px-5 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-medium text-xs rounded-xl shadow-lg shadow-sky-600/20 flex items-center gap-2 transition disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSending ? 'Transmitting...' : 'Send Message'}</span>
                </button>

                <input
                  type="file"
                  multiple
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Attach files"
                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition"
                >
                  <Paperclip className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Draft saved</span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsComposeOpen(false)}
                  title="Discard Draft"
                  className="p-2 text-slate-400 hover:text-red-400 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
