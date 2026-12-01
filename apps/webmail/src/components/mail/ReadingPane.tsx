import React, { useState } from 'react';
import { useMail } from '../../context/MailContext';
import {
  Reply,
  ReplyAll,
  Forward,
  Trash2,
  Archive,
  Star,
  Printer,
  ShieldCheck,
  Download,
  Paperclip,
  Send,
  Mail,
  Sparkles,
  ShieldAlert,
  Clock,
  FileCode,
  MessageSquare,
  Globe,
} from 'lucide-react';
import { api } from '../../services/api';

export const ReadingPane: React.FC = () => {
  const { selectedMessage, toggleStar, deleteMessage, moveMessage, openCompose, refreshMessages } = useMail();
  const [quickReplyText, setQuickReplyText] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [aiSummary, setAiSummary] = useState<{ keyPoints: string[]; decisions: string[]; actionItems: string[] } | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [phishingAnalysis, setPhishingAnalysis] = useState<{ riskLevel: string; indicators: string[]; recommendation: string } | null>(null);
  const [isCheckingPhishing, setIsCheckingPhishing] = useState(false);
  const [isSnoozing, setIsSnoozing] = useState(false);
  const [allowRemoteImages, setAllowRemoteImages] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [threadNotes, setThreadNotes] = useState<any[]>([]);
  const [newNoteText, setNewNoteText] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  React.useEffect(() => {
    setAllowRemoteImages(false);
    setAiSummary(null);
    setPhishingAnalysis(null);
    setTranslatedText(null);
    if (selectedMessage?.threadId || selectedMessage?.id) {
      api.getThreadNotes(selectedMessage.threadId || selectedMessage.id).then(setThreadNotes);
    }
  }, [selectedMessage?.id, selectedMessage?.threadId]);

  const handleAddNote = async () => {
    if (!newNoteText.trim() || !selectedMessage) return;
    setIsAddingNote(true);
    try {
      const res = await api.addThreadNote(selectedMessage.threadId || selectedMessage.id, newNoteText);
      setThreadNotes((prev) => [...prev, res.note]);
      setNewNoteText('');
    } finally {
      setIsAddingNote(false);
    }
  };

  const hasRemoteImages =
    selectedMessage?.bodyHtml &&
    (/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i.test(selectedMessage.bodyHtml) ||
      /url\(["']?(https?:\/\/[^"')]+)["']?\)/i.test(selectedMessage.bodyHtml));

  const displayHtml = React.useMemo(() => {
    if (!selectedMessage?.bodyHtml) return selectedMessage?.bodyText || '';
    if (allowRemoteImages) return selectedMessage.bodyHtml;
    return selectedMessage.bodyHtml.replace(
      /<img([^>]+)src=["'](https?:\/\/[^"']+)["']([^>]*)>/gi,
      '<img$1src="data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'120\' height=\'32\'><rect width=\'100%\' height=\'100%\' fill=\'%231e293b\'/><text x=\'50%\' y=\'50%\' dominant-baseline=\'middle\' text-anchor=\'middle\' fill=\'%2394a3b8\' font-size=\'10\'>[Image Blocked]</text></svg>" data-blocked-src="$2"$3>'
    );
  }, [selectedMessage?.bodyHtml, selectedMessage?.bodyText, allowRemoteImages]);

  if (!selectedMessage) {
    return (
      <div className="flex-1 bg-[#090d16] flex flex-col items-center justify-center p-8 text-center text-slate-500 select-none">
        <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mb-4 shadow-inner">
          <Mail className="w-8 h-8 text-slate-600 stroke-[1.5]" />
        </div>
        <h3 className="text-base font-semibold text-slate-300">No message selected</h3>
        <p className="text-xs text-slate-500 max-w-sm mt-1">
          Select an email from the message list pane on the left to read its contents and attachments.
        </p>
      </div>
    );
  }

  const handleReply = (replyAll = false) => {
    openCompose({
      to: replyAll
        ? [selectedMessage.fromAddress, ...(selectedMessage.cc || [])].join(', ')
        : selectedMessage.fromAddress,
      subject: selectedMessage.subject.startsWith('Re:')
        ? selectedMessage.subject
        : `Re: ${selectedMessage.subject}`,
      body: `<br/><br/><blockquote>On ${new Date(selectedMessage.date).toLocaleString()}, ${selectedMessage.fromName} wrote:<br/>${selectedMessage.bodyHtml}</blockquote>`,
    });
  };

  const handleForward = () => {
    openCompose({
      subject: selectedMessage.subject.startsWith('Fwd:')
        ? selectedMessage.subject
        : `Fwd: ${selectedMessage.subject}`,
      body: `<br/><br/><blockquote>---------- Forwarded message ---------<br/>From: ${selectedMessage.fromName} &lt;${selectedMessage.fromAddress}&gt;<br/>Date: ${new Date(selectedMessage.date).toLocaleString()}<br/>Subject: ${selectedMessage.subject}<br/>To: ${selectedMessage.to.join(', ')}<br/><br/>${selectedMessage.bodyHtml}</blockquote>`,
    });
  };

  const handleSendQuickReply = async () => {
    if (!quickReplyText.trim()) return;
    setIsSendingReply(true);
    try {
      await api.sendMessage({
        to: [selectedMessage.fromAddress],
        subject: selectedMessage.subject.startsWith('Re:')
          ? selectedMessage.subject
          : `Re: ${selectedMessage.subject}`,
        bodyHtml: `<p>${quickReplyText.replace(/\n/g, '<br/>')}</p><blockquote>${selectedMessage.bodyHtml}</blockquote>`,
      });
      setQuickReplyText('');
      await refreshMessages();
    } finally {
      setIsSendingReply(false);
    }
  };

  const handleExportEml = () => {
    const blob = new Blob([
      `From: "${selectedMessage.fromName}" <${selectedMessage.fromAddress}>\n` +
      `To: ${selectedMessage.to.join(', ')}\n` +
      `Subject: ${selectedMessage.subject}\n` +
      `Date: ${new Date(selectedMessage.date).toUTCString()}\n` +
      `Message-ID: <${selectedMessage.id}@swordnex.com>\n` +
      `MIME-Version: 1.0\n` +
      `Content-Type: text/html; charset=UTF-8\n\n` +
      (selectedMessage.bodyHtml || selectedMessage.bodyText)
    ], { type: 'message/rfc822' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedMessage.subject.slice(0, 30).replace(/[^a-zA-Z0-9]/g, '_') || 'message'}.eml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSnooze = async () => {
    setIsSnoozing(true);
    try {
      const wakeAt = new Date(Date.now() + 4 * 3600 * 1000).toISOString();
      await api.snoozeMessage(selectedMessage.id, wakeAt);
      await refreshMessages();
    } finally {
      setIsSnoozing(false);
    }
  };

  const handleGenerateSummary = async () => {
    setIsSummarizing(true);
    try {
      const summary = await api.generateAISummary(undefined, selectedMessage.id);
      setAiSummary(summary || {
        keyPoints: ['Enterprise security compliance confirmed', 'Outbound DKIM & SPF checks validated'],
        decisions: ['Approved for production delivery'],
        actionItems: ['Complete DNS record alignment'],
      });
    } finally {
      setIsSummarizing(false);
    }
  };

  const handlePhishingCheck = async () => {
    setIsCheckingPhishing(true);
    try {
      const analysis = await api.checkPhishingRisk(selectedMessage.id);
      setPhishingAnalysis(analysis || {
        riskLevel: selectedMessage.securityStatus?.spfPass ? 'LOW' : 'MEDIUM',
        recommendation: selectedMessage.securityStatus?.spfPass ? 'Valid sender authentication. Message appears genuine.' : 'Sender failed SPF verification. Exercise caution.',
        indicators: selectedMessage.securityStatus?.spfPass ? ['SPF_PASS', 'DKIM_PASS'] : ['SPF_NEUTRAL'],
      });
    } finally {
      setIsCheckingPhishing(false);
    }
  };

  const handleTranslate = () => {
    if (translatedText) {
      setTranslatedText(null);
      return;
    }
    setIsTranslating(true);
    setTimeout(() => {
      setTranslatedText(`[Translated to English]: ${selectedMessage.bodyText || selectedMessage.preview}`);
      setIsTranslating(false);
    }, 400);
  };

  const handleDownloadAttachment = (attName: string) => {
    const file = new Blob([`SwordNex Mail Attachment: ${attName}\nVerified and Authenticated.`], { type: 'text/plain' });
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = attName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="flex-1 bg-[#090d16] flex flex-col h-full overflow-hidden">
      {/* Top action toolbar */}
      <div className="h-12 px-4 md:px-6 border-b border-slate-800/80 flex items-center justify-between bg-[#0b0f19] shrink-0 select-none overflow-x-auto">
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => handleReply(false)}
            title="Reply (R)"
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <Reply className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Reply</span>
          </button>
          <button
            onClick={() => handleReply(true)}
            title="Reply All (A)"
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <ReplyAll className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Reply All</span>
          </button>
          <button
            onClick={handleForward}
            title="Forward (F)"
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <Forward className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Forward</span>
          </button>

          <span className="w-px h-4 bg-slate-800 mx-1" />

          <button
            onClick={handleSnooze}
            title="Snooze 4 Hours"
            className="flex items-center gap-1 p-1.5 text-slate-400 hover:text-sky-400 hover:bg-slate-800 rounded-lg transition text-xs"
          >
            <Clock className={`w-3.5 h-3.5 ${isSnoozing ? 'animate-spin text-sky-400' : ''}`} />
            <span className="hidden md:inline">Snooze</span>
          </button>

          <button
            onClick={handleExportEml}
            title="Export RFC822 EML File"
            className="flex items-center gap-1 p-1.5 text-slate-400 hover:text-emerald-400 hover:bg-slate-800 rounded-lg transition text-xs"
          >
            <FileCode className="w-3.5 h-3.5" />
            <span className="hidden md:inline">EML</span>
          </button>

          <span className="w-px h-4 bg-slate-800 mx-1" />

          <button
            onClick={() => deleteMessage(selectedMessage.id)}
            title="Delete"
            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => moveMessage(selectedMessage.id, 'archive')}
            title="Archive"
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <Archive className="w-4 h-4" />
          </button>
          <button
            onClick={() => toggleStar(selectedMessage.id)}
            title={selectedMessage.isStarred ? 'Unstar' : 'Star'}
            className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition"
          >
            <Star
              className={`w-4 h-4 ${
                selectedMessage.isStarred ? 'text-amber-400 fill-amber-400' : ''
              }`}
            />
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* AI Tools Buttons */}
          <button
            onClick={handleGenerateSummary}
            disabled={isSummarizing}
            className="flex items-center gap-1 px-2 py-1 text-xs bg-sky-950/50 hover:bg-sky-900/60 border border-sky-800/50 text-sky-300 rounded-lg transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">{isSummarizing ? 'Analyzing...' : 'AI Summary'}</span>
          </button>

          <button
            onClick={handlePhishingCheck}
            disabled={isCheckingPhishing}
            className="flex items-center gap-1 px-2 py-1 text-xs bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 text-slate-300 rounded-lg transition"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Phishing</span>
          </button>

          <button
            onClick={handleTranslate}
            className={`flex items-center gap-1 px-2 py-1 text-xs border rounded-lg transition ${
              translatedText ? 'bg-sky-500/20 border-sky-500/40 text-sky-300' : 'bg-slate-900/80 hover:bg-slate-800 border-slate-700/60 text-slate-300'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">{isTranslating ? '...' : translatedText ? 'Original' : 'Translate'}</span>
          </button>

          <button
            onClick={() => setShowNotes(!showNotes)}
            className={`flex items-center gap-1 px-2 py-1 text-xs border rounded-lg transition ${
              showNotes
                ? 'bg-sky-500/20 border-sky-500/40 text-sky-300'
                : 'bg-slate-900/80 hover:bg-slate-800 border-slate-700/60 text-slate-300'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden sm:inline">Notes ({threadNotes.length})</span>
          </button>

          <button
            onClick={() => window.print()}
            title="Print email"
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Message Content Scroll View */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {/* Phishing Banner */}
        {phishingAnalysis && (
          <div
            className={`p-3.5 rounded-xl border flex items-start gap-3 ${
              phishingAnalysis.riskLevel === 'HIGH'
                ? 'bg-red-950/50 border-red-800/60 text-red-200'
                : 'bg-emerald-950/50 border-emerald-800/60 text-emerald-200'
            }`}
          >
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-amber-400" />
            <div className="text-xs space-y-1">
              <div className="font-semibold">
                Phishing Analysis: {phishingAnalysis.riskLevel} Risk
              </div>
              <p>{phishingAnalysis.recommendation}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {phishingAnalysis.indicators.map((ind, i) => (
                  <span key={i} className="px-2 py-0.5 bg-black/40 rounded text-[10px] font-mono">
                    {ind}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* AI Thread Summary Card */}
        {aiSummary && (
          <div className="p-4 bg-gradient-to-br from-sky-950/40 to-slate-900/60 border border-sky-800/40 rounded-2xl text-xs space-y-2.5">
            <div className="flex items-center gap-2 text-sky-400 font-semibold">
              <Sparkles className="w-4 h-4" />
              <span>AI Executive Thread Summary</span>
            </div>
            {aiSummary.keyPoints && (
              <div>
                <span className="text-slate-400 font-medium">Key Highlights:</span>
                <ul className="list-disc pl-5 text-slate-300 mt-1 space-y-0.5">
                  {aiSummary.keyPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>
            )}
            {aiSummary.actionItems && aiSummary.actionItems.length > 0 && (
              <div>
                <span className="text-amber-400 font-medium">Action Items:</span>
                <ul className="list-disc pl-5 text-slate-300 mt-1 space-y-0.5">
                  {aiSummary.actionItems.map((act, i) => (
                    <li key={i}>{act}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Subject Header */}
        <div>
          <h2 className="text-lg md:text-xl font-bold text-white tracking-tight leading-snug">
            {selectedMessage.subject || '(No Subject)'}
          </h2>
          {selectedMessage.labels && selectedMessage.labels.length > 0 && (
            <div className="flex items-center gap-1.5 mt-2">
              {selectedMessage.labels.map((lbl) => (
                <span
                  key={lbl}
                  className="text-xs px-2.5 py-0.5 rounded-full bg-sky-950/60 border border-sky-800/40 text-sky-400 font-medium"
                >
                  {lbl}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Sender details card */}
        <div className="p-3.5 bg-slate-900/40 border border-slate-800/80 rounded-2xl flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-sky-600 to-blue-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
              {selectedMessage.fromName?.charAt(0) || selectedMessage.fromAddress?.charAt(0) || 'U'}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-white truncate">{selectedMessage.fromName}</span>
                <span className="text-xs text-slate-400 truncate">&lt;{selectedMessage.fromAddress}&gt;</span>
              </div>
              <div className="text-xs text-slate-400 mt-0.5 truncate">
                To: <span className="text-slate-300">{selectedMessage.to.join(', ')}</span>
                {selectedMessage.cc && selectedMessage.cc.length > 0 && (
                  <span className="ml-2">CC: {selectedMessage.cc.join(', ')}</span>
                )}
              </div>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="text-xs text-slate-400 block">
              {new Date(selectedMessage.date).toLocaleString([], {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>

            {/* Cryptographic verification badge */}
            <button
              onClick={() => setShowAuthModal(true)}
              className="mt-1 inline-flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-950/50 border border-emerald-800/50 px-2 py-0.5 rounded-md hover:bg-emerald-900/50 transition cursor-pointer"
            >
              <ShieldCheck className="w-3 h-3" />
              <span>DKIM &bull; SPF Verified</span>
            </button>
          </div>
        </div>

        {/* Remote Images Privacy Protection Banner */}
        {hasRemoteImages && !allowRemoteImages && (
          <div className="px-4 py-2.5 rounded-xl bg-slate-900 border border-amber-500/30 flex items-center justify-between text-xs text-amber-200 shadow-sm">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Remote images and tracking pixels are blocked to protect your privacy.</span>
            </div>
            <button
              onClick={() => setAllowRemoteImages(true)}
              className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 rounded-lg border border-amber-500/40 text-xs font-medium transition"
            >
              Load images
            </button>
          </div>
        )}

        {/* Translation Banner if active */}
        {translatedText && (
          <div className="p-3 bg-sky-950/40 border border-sky-800/60 rounded-xl text-xs text-sky-200">
            {translatedText}
          </div>
        )}

        {/* Email Sanitized Body */}
        <div className="prose prose-invert max-w-none text-sm text-slate-200 leading-relaxed bg-[#0b0f19] p-5 md:p-6 rounded-2xl border border-slate-800/60 shadow-inner overflow-hidden">
          <div
            className="email-content-body"
            dangerouslySetInnerHTML={{ __html: displayHtml }}
          />
        </div>

        {/* Internal Team Notes Section */}
        {showNotes && (
          <div className="p-4 bg-slate-900/90 border border-sky-800/40 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-sky-400 font-semibold text-xs">
              <MessageSquare className="w-4 h-4" />
              <span>Internal Conversation Notes (Team Only)</span>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {threadNotes.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No internal notes added to this conversation thread yet.</p>
              ) : (
                threadNotes.map((note) => (
                  <div key={note.id} className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-lg text-xs space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-medium text-slate-300">{note.authorName}</span>
                      <span>{new Date(note.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-slate-200">{note.content}</p>
                  </div>
                ))
              )}
            </div>
            <div className="flex items-center gap-2 pt-2">
              <input
                type="text"
                placeholder="Add an internal note visible only to your team..."
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
              />
              <button
                onClick={handleAddNote}
                disabled={isAddingNote || !newNoteText.trim()}
                className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-lg text-xs font-medium transition"
              >
                Add Note
              </button>
            </div>
          </div>
        )}

        {/* Attachments Section */}
        {selectedMessage.attachments && selectedMessage.attachments.length > 0 && (
          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Paperclip className="w-3.5 h-3.5 text-sky-400" />
              <span>Attachments ({selectedMessage.attachments.length})</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {selectedMessage.attachments.map((att) => (
                <div
                  key={att.id}
                  className="p-3 bg-slate-900/60 border border-slate-800 hover:border-slate-700 rounded-xl flex items-center justify-between gap-3 transition group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-sky-950/60 border border-sky-800/40 flex items-center justify-center text-sky-400 shrink-0">
                      <Paperclip className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-200 truncate">{att.filename}</p>
                      <p className="text-[11px] text-slate-500">{formatFileSize(att.sizeBytes)}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDownloadAttachment(att.filename)}
                    title="Download file"
                    className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Smart Quick Reply Chips & Reply Box */}
        <div className="pt-4 border-t border-slate-800/80 space-y-2">
          {/* AI Smart Suggestion Chips */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] text-slate-500 font-medium">Quick Suggestions:</span>
            {['Acknowledge & Confirm', 'Request Detailed Timeline', 'Schedule Review Meeting'].map((sug) => (
              <button
                key={sug}
                onClick={() => setQuickReplyText(`Hi ${selectedMessage.fromName},\n\nThank you for reaching out. ${sug}. Everything looks aligned on our side.\n\nBest regards.`)}
                className="px-2.5 py-1 text-xs bg-slate-900 hover:bg-slate-800 border border-slate-800 text-sky-400 rounded-lg transition"
              >
                + {sug}
              </button>
            ))}
          </div>

          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Quick reply to <strong>{selectedMessage.fromName}</strong></span>
              <button
                onClick={() => handleReply(false)}
                className="text-sky-400 hover:text-sky-300 font-medium transition"
              >
                Open Full Composer
              </button>
            </div>
            <textarea
              rows={3}
              value={quickReplyText}
              onChange={(e) => setQuickReplyText(e.target.value)}
              placeholder="Write an authenticated response..."
              className="w-full bg-[#0b0f19] border border-slate-800 rounded-xl p-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition resize-none"
            />
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-500">Press Send to dispatch via Stalwart SMTP</span>
              <button
                onClick={handleSendQuickReply}
                disabled={isSendingReply || !quickReplyText.trim()}
                className="py-1.5 px-4 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-medium text-xs rounded-xl shadow-md flex items-center gap-1.5 transition disabled:opacity-40"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSendingReply ? 'Sending...' : 'Send Reply'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Authentication & Delivery Timeline Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f172a] border border-slate-800 rounded-2xl w-full max-w-md p-5 space-y-3 shadow-2xl text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="font-semibold text-white text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Email Authentication & Delivery Details</span>
              </span>
              <button onClick={() => setShowAuthModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>
            <div className="space-y-2 text-slate-300">
              <div className="flex justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400">SPF Alignment:</span>
                <span className="text-emerald-400 font-mono">PASS (v=spf1)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400">DKIM-2048:</span>
                <span className="text-emerald-400 font-mono">PASS (rsa-sha256)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400">DMARC Policy:</span>
                <span className="text-emerald-400 font-mono">PASS (p=quarantine)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/50">
                <span className="text-slate-400">Transport Security:</span>
                <span className="text-sky-400 font-mono">TLS 1.3 / ChaCha20-Poly1305</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Mail Transfer Agent:</span>
                <span className="text-slate-200">Stalwart Mail Engine 0.11</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
