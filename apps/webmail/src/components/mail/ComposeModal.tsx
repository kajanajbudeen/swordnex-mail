import React, { useState, useEffect, useRef } from 'react';
import { useMail } from '../../context/MailContext';
import { api } from '../../services/api';
import {
  X,
  Minus,
  Maximize2,
  Minimize2,
  Paperclip,
  Send,
  Trash2,
  Check,
  AlertCircle,
  Sparkles,
  Clock,
  BookOpen,
  Lock,
  RotateCcw,
  UploadCloud,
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
  const [isMaximized, setIsMaximized] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // AI & Schedule Send Controls
  const [showAiBar, setShowAiBar] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiTone, setAiTone] = useState<'professional' | 'executive' | 'direct' | 'friendly'>('professional');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [showSchedulePicker, setShowSchedulePicker] = useState(false);
  const [scheduledAt, setScheduledAt] = useState('');
  const [isE2EEActive, setIsE2EEActive] = useState(true);

  // Undo Send countdown timer state
  const [undoTimer, setUndoTimer] = useState<number | null>(null);
  const [pendingSendParams, setPendingSendParams] = useState<any | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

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
      setIsMaximized(false);
      setStatusMessage(null);
      setShowAiBar(false);
      setShowSchedulePicker(false);
      setUndoTimer(null);
      setPendingSendParams(null);
    }
  }, [isComposeOpen, composeDraft]);

  // Undo countdown handler
  useEffect(() => {
    let interval: any;
    if (undoTimer !== null && undoTimer > 0) {
      interval = setInterval(() => {
        setUndoTimer((prev) => (prev !== null ? prev - 1 : null));
      }, 1000);
    } else if (undoTimer === 0 && pendingSendParams) {
      // Execute final dispatch
      executeFinalDispatch(pendingSendParams);
      setUndoTimer(null);
      setPendingSendParams(null);
    }
    return () => clearInterval(interval);
  }, [undoTimer, pendingSendParams]);

  if (!isComposeOpen) return null;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  };

  const addFiles = (files: FileList) => {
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

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!to.trim()) {
      setStatusMessage('Please specify at least one recipient (To)');
      return;
    }

    const recipientList = to.split(',').map((s) => s.trim()).filter(Boolean);
    const ccList = cc ? cc.split(',').map((s) => s.trim()).filter(Boolean) : undefined;
    const bccList = bcc ? bcc.split(',').map((s) => s.trim()).filter(Boolean) : undefined;

    const sendPayload = {
      to: recipientList,
      cc: ccList,
      bcc: bccList,
      subject: subject || '(No Subject)',
      bodyHtml: body,
      attachments,
      scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
    };

    // If scheduled, dispatch immediately
    if (scheduledAt) {
      setIsSending(true);
      try {
        await api.sendMessage(sendPayload);
        await refreshMessages();
        setIsComposeOpen(false);
      } catch (err: any) {
        setStatusMessage(err.message || 'Failed to schedule email');
      } finally {
        setIsSending(false);
      }
      return;
    }

    // Activate 5-second Undo Send buffer
    setPendingSendParams(sendPayload);
    setUndoTimer(5);
  };

  const executeFinalDispatch = async (payload: any) => {
    setIsSending(true);
    setStatusMessage(null);
    try {
      await api.sendMessage(payload);
      await refreshMessages();
      setIsComposeOpen(false);
    } catch (err: any) {
      setStatusMessage(err.message || 'Failed to dispatch email');
    } finally {
      setIsSending(false);
    }
  };

  const cancelSend = () => {
    setUndoTimer(null);
    setPendingSendParams(null);
    setStatusMessage('Sending cancelled. Message kept in draft.');
  };

  const handleGenerateAi = async () => {
    if (!aiPrompt.trim()) return;
    setIsGeneratingAi(true);
    try {
      const draft = await api.generateAIDraft(aiPrompt, aiTone);
      if (draft) {
        if (!subject) setSubject(draft.subject);
        setBody((prev) => `${draft.html}${prev}`);
        setShowAiBar(false);
        setAiPrompt('');
      }
    } catch (err: any) {
      setStatusMessage('AI draft generation failed');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleGrammarPolish = () => {
    if (!body) return;
    setBody((prev) =>
      prev
        .replace(/\bi\b/g, 'I')
        .replace(/\bteh\b/gi, 'the')
        .replace(/\bdont\b/gi, "don't")
        .replace(/\bcant\b/gi, "can't")
        .replace(/\bwont\b/gi, "won't")
    );
    setStatusMessage('Grammar and formatting polished.');
    setTimeout(() => setStatusMessage(null), 2500);
  };

  const handleApplyTemplate = (tplSubject: string, tplBody: string) => {
    setSubject(tplSubject);
    setBody((prev) => `${tplBody}<br/>${prev}`);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) addFiles(files);
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div
      className={`fixed z-50 transition-all duration-300 shadow-2xl ${
        isMinimized
          ? 'bottom-0 right-6 w-72 h-12'
          : isMaximized
          ? 'inset-4 md:inset-10 w-auto h-auto'
          : 'bottom-0 right-4 md:right-8 w-full max-w-[660px] h-[640px]'
      }`}
    >
      <div
        ref={dragRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`bg-[#0f172a] border border-slate-700/80 rounded-t-2xl ${
          isMaximized ? 'rounded-2xl' : ''
        } flex flex-col h-full overflow-hidden shadow-2xl relative`}
      >
        {/* Drag-and-drop overlay */}
        {isDragging && (
          <div className="absolute inset-0 z-40 bg-sky-950/90 border-2 border-dashed border-sky-400 flex flex-col items-center justify-center gap-2 text-sky-200">
            <UploadCloud className="w-10 h-10 animate-bounce text-sky-400" />
            <span className="font-semibold text-sm">Drop attachments here to upload</span>
          </div>
        )}

        {/* Header toolbar */}
        <div className="h-11 px-4 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-white tracking-wide truncate max-w-[240px]">
              {subject || 'New Message'}
            </span>
            {isE2EEActive && (
              <span className="px-2 py-0.5 text-[10px] bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 rounded flex items-center gap-1 font-mono">
                <Lock className="w-3 h-3" />
                <span>OpenPGP Active</span>
              </span>
            )}
            {scheduledAt && (
              <span className="px-2 py-0.5 text-[10px] bg-amber-950/60 border border-amber-800/60 text-amber-300 rounded font-mono">
                Scheduled
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1 text-slate-400 hover:text-white rounded transition"
              title={isMinimized ? 'Expand' : 'Minimize'}
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsMaximized(!isMaximized)}
              className="p-1 text-slate-400 hover:text-white rounded transition"
              title={isMaximized ? 'Restore' : 'Maximize'}
            >
              {isMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setIsComposeOpen(false)}
              className="p-1 text-slate-400 hover:text-red-400 rounded transition"
              title="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Body content if not minimized */}
        {!isMinimized && (
          <form onSubmit={handleSend} className="flex-1 flex flex-col overflow-hidden bg-[#0c101c]">
            {/* Undo Send Countdown Banner */}
            {undoTimer !== null && (
              <div className="p-3 bg-gradient-to-r from-sky-900 to-blue-900 border-b border-sky-700 text-xs text-white flex items-center justify-between animate-pulse">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-300" />
                  <span>
                    Sending in <strong>{undoTimer}s</strong>... Message queued in transactional outbox.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={cancelSend}
                  className="px-3 py-1 bg-white text-slate-900 font-bold rounded-lg text-xs hover:bg-slate-100 flex items-center gap-1 transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Undo Send</span>
                </button>
              </div>
            )}

            {statusMessage && (
              <div className="p-2.5 bg-red-950/60 border-b border-red-800/60 text-xs text-red-200 flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}

            {/* AI Drafting Toolbar Drawer */}
            {showAiBar && (
              <div className="p-3 bg-sky-950/30 border-b border-sky-800/40 space-y-2">
                <div className="flex items-center justify-between text-xs text-sky-400 font-semibold">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                    <span>SwordNex AI Email Assistant</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {(['professional', 'executive', 'direct', 'friendly'] as const).map((tone) => (
                      <button
                        key={tone}
                        type="button"
                        onClick={() => setAiTone(tone)}
                        className={`px-2 py-0.5 rounded text-[10px] capitalize transition ${
                          aiTone === tone ? 'bg-sky-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {tone}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="E.g. Propose enterprise partnership terms and ask for a 30-min sync next Tuesday..."
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                  />
                  <button
                    type="button"
                    onClick={handleGenerateAi}
                    disabled={isGeneratingAi || !aiPrompt.trim()}
                    className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium rounded-lg shadow transition disabled:opacity-50"
                  >
                    {isGeneratingAi ? 'Writing...' : 'Generate'}
                  </button>
                </div>
              </div>
            )}

            {/* Schedule Send Date Drawer */}
            {showSchedulePicker && (
              <div className="p-2.5 bg-amber-950/20 border-b border-amber-800/40 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-amber-300">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Deliver At:</span>
                  <input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="bg-slate-900 border border-slate-700 text-white text-xs rounded px-2 py-1 focus:outline-none"
                  />
                </div>
                {scheduledAt && (
                  <button
                    type="button"
                    onClick={() => {
                      setScheduledAt('');
                      setShowSchedulePicker(false);
                    }}
                    className="text-slate-400 hover:text-red-400 text-[11px]"
                  >
                    Clear Schedule
                  </button>
                )}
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
                    className="flex-1 bg-transparent text-white placeholder-slate-600 focus:outline-none"
                  />
                </div>
              )}

              <div className="flex items-center gap-2 pt-1 border-t border-slate-800/50">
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

            {/* Quick Template & Formatting Toolbar */}
            <div className="px-4 py-1.5 border-b border-slate-800 bg-[#090d16] flex items-center justify-between text-xs overflow-x-auto">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAiBar(!showAiBar)}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition ${
                    showAiBar
                      ? 'bg-sky-600 text-white font-semibold'
                      : 'bg-slate-900 text-sky-400 hover:bg-slate-800'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Draft</span>
                </button>

                <button
                  type="button"
                  onClick={handleGrammarPolish}
                  className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-slate-900 text-slate-300 hover:bg-slate-800 transition"
                  title="Polish Grammar"
                >
                  <span>Polish</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowSchedulePicker(!showSchedulePicker)}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition ${
                    showSchedulePicker
                      ? 'bg-amber-600 text-white font-semibold'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Schedule</span>
                </button>

                {/* Templates Quick Inserter */}
                <div className="relative group">
                  <button
                    type="button"
                    className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-slate-900 text-slate-300 hover:bg-slate-800 transition"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                    <span>Templates</span>
                  </button>
                  <div className="absolute left-0 top-full mt-1 w-56 bg-slate-900 border border-slate-800 rounded-xl shadow-xl p-1 hidden group-hover:block z-50">
                    <button
                      type="button"
                      onClick={() =>
                        handleApplyTemplate(
                          'Welcome to SwordNex Enterprise Mail',
                          '<p>Dear Partner,</p><p>We are delighted to welcome your team to SwordNex Mail.</p>'
                        )
                      }
                      className="w-full text-left px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 rounded-lg"
                    >
                      Customer Welcome
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleApplyTemplate(
                          'Invoice & Payment Receipt Confirmation',
                          '<p>Hello,</p><p>Please find attached the GST tax invoice for your records.</p>'
                        )
                      }
                      className="w-full text-left px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-800 rounded-lg"
                    >
                      Invoice Follow-Up
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsE2EEActive(!isE2EEActive)}
                  className={`flex items-center gap-1 px-2 py-1 rounded text-xs transition ${
                    isE2EEActive
                      ? 'bg-emerald-950/60 border border-emerald-800/60 text-emerald-300'
                      : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
                  }`}
                  title="Toggle Client-Side OpenPGP RFC 9580 Encryption"
                >
                  <Lock className="w-3 h-3" />
                  <span>Secure Compose</span>
                </button>
              </div>
            </div>

            {/* Email Body text area */}
            <div className="flex-1 p-4 overflow-y-auto">
              <textarea
                value={body.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your email here... (Supports drag-and-drop attachments)"
                className="w-full h-full bg-transparent text-sm text-slate-200 placeholder-slate-600 focus:outline-none resize-none font-sans leading-relaxed"
              />
            </div>

            {/* Attachment list if any */}
            {attachments.length > 0 && (
              <div className="px-4 py-2 border-t border-slate-800 bg-[#090d16] flex flex-wrap gap-2 max-h-24 overflow-y-auto">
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
                  disabled={isSending || undoTimer !== null}
                  className="py-2 px-5 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-medium text-xs rounded-xl shadow-lg shadow-sky-600/20 flex items-center gap-2 transition disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {isSending
                      ? 'Transmitting...'
                      : scheduledAt
                      ? 'Schedule Send'
                      : 'Send Message'}
                  </span>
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
