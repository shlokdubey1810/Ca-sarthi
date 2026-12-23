import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  Paperclip,
  Mic,
  MicOff,
  X,
  Sparkles,
  FileCheck2,
  StickyNote,
  Table2,
  GitBranch,
  Calculator,
  AlertTriangle,
  BookOpenCheck,
  Copy,
  Check,
  ScanLine,
  Loader2,
  Pin,
} from 'lucide-react';
import { caApi, renderRichMarkdown, extractStructuredBlocks } from '../utils/api';
import { processAnswerImage } from '../utils/imageEnhance';
import ExaminerCard from './ExaminerCard';

const PAPERS = [
  { key: 'Paper 1', label: 'Paper 1: Accounting' },
  { key: 'Paper 2', label: 'Paper 2: Business Laws' },
  { key: 'Paper 3', label: 'Paper 3: Quant. Aptitude' },
  { key: 'Paper 4', label: 'Paper 4: Business Economics' },
];

const PLUGIN_MODES = [
  { id: 'chat', label: 'Smart Mentor', icon: Sparkles },
  { id: 'evaluate', label: 'ICAI Examiner', icon: FileCheck2, highlight: true },
  { id: 'explain_exam', label: 'Explain + Exam Lines', icon: BookOpenCheck },
  { id: 'sticky_notes', label: 'Sticky Notes', icon: StickyNote },
  { id: 'comparison', label: 'Table', icon: Table2 },
  { id: 'flowchart', label: 'Flowchart', icon: GitBranch },
  { id: 'calc_trick', label: 'Calc Trick', icon: Calculator },
  { id: 'trap_alert', label: 'Trap Alert', icon: AlertTriangle },
];

const STICKY_COLORS = {
  amber: 'bg-amber-500/10 border-amber-500/40 text-amber-950 dark:text-amber-100',
  emerald: 'bg-emerald-500/10 border-emerald-500/40 text-emerald-950 dark:text-emerald-100',
  sky: 'bg-sky-500/10 border-sky-500/40 text-sky-950 dark:text-sky-100',
  rose: 'bg-rose-500/10 border-rose-500/40 text-rose-950 dark:text-rose-100',
  violet: 'bg-violet-500/10 border-violet-500/40 text-violet-950 dark:text-violet-100',
};

const QUICK_STARTERS = [
  {
    title: 'Check Handwritten Answer Sheet',
    desc: 'Upload notebook photo → get exact ICAI step-wise marks & red-pen audit',
    paper: 'Paper 2',
    mode: 'evaluate',
    prompt: '',
  },
  {
    title: 'Explain + ICAI Exam Lines',
    desc: 'Doctrine of Indoor Management & its exceptions (Companies Act)',
    paper: 'Paper 2',
    mode: 'explain_exam',
    prompt: 'Doctrine of Indoor Management aur uske exceptions samjhao + exact ICAI exam answer lines do.',
  },
  {
    title: '12-Digit Calculator Shortcut',
    desc: 'Annuity Regular vs Annuity Due fast trick for Paper 3 MCQs',
    paper: 'Paper 3',
    mode: 'calc_trick',
    prompt: 'Present Value of Annuity Regular aur Annuity Due nikalne ki fastest 12-digit calculator trick batao with example.',
  },
  {
    title: 'Generate Revision Sticky Notes',
    desc: 'Company Accounts — Forfeiture & Reissue of Shares rules & traps',
    paper: 'Paper 1',
    mode: 'sticky_notes',
    prompt: 'Forfeiture and Reissue of Shares (including Capital Reserve calculation) ke crisp revision sticky notes banao.',
  },
];

export default function ChatWorkspace({
  chat,
  onUpdateChat,
  settings,
  onPinSticky,
  onSaveMistake,
  onOpenSettings,
  pendingEvalQuestion,
  onClearPendingEval,
  pendingAutoPrompt,
  onClearPendingAutoPrompt,
}) {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('chat');
  const [paperKey, setPaperKey] = useState(chat?.paperKey || 'Paper 2');
  const [images, setImages] = useState([]);
  const [questionMeta, setQuestionMeta] = useState('');
  const [maxMarks, setMaxMarks] = useState('5');
  const [enhanceScan, setEnhanceScan] = useState(settings?.autoEnhanceScan ?? true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [listening, setListening] = useState(false);
  const [pinnedSet, setPinnedSet] = useState({});

  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (chat?.paperKey) setPaperKey(chat.paperKey);
  }, [chat?.id]);

  useEffect(() => {
    if (pendingEvalQuestion) {
      setPaperKey(pendingEvalQuestion.paper || 'Paper 2');
      setMode('evaluate');
      setQuestionMeta(pendingEvalQuestion.question || '');
      setMaxMarks(String(pendingEvalQuestion.marks || 5));
      onClearPendingEval();
    }
  }, [pendingEvalQuestion]);

  useEffect(() => {
    if (pendingAutoPrompt?.text) {
      const p = pendingAutoPrompt.paper || 'Paper 2';
      const txt = pendingAutoPrompt.text;
      onClearPendingAutoPrompt();
      setPaperKey(p);
      setMode('chat');
      handleSend(txt, 'chat', p);
    }
  }, [pendingAutoPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat?.messages?.length, loading]);

  const handlePaperChange = (newPaper) => {
    setPaperKey(newPaper);
    if (chat) onUpdateChat({ ...chat, paperKey: newPaper });
  };

  const handleFiles = async (fileList) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg('');
    const allowed = Array.from(fileList)
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, 4 - images.length);

    if (allowed.length === 0) {
      setErrorMsg('Maximum 4 answer sheet photos allowed per evaluation (JPG/PNG/WebP).');
      return;
    }

    try {
      const processed = await Promise.all(allowed.map((f) => processAnswerImage(f, enhanceScan)));
      setImages((prev) => [...prev, ...processed]);
      if (mode === 'chat') {
        // Automatically suggest Examiner mode when student uploads notebook photo
        setMode('evaluate');
      }
    } catch (e) {
      setErrorMsg(e.message || 'Could not process image.');
    }
  };

  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const files = [];
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const f = item.getAsFile();
        if (f) files.push(f);
      }
    }
    if (files.length > 0) {
      e.preventDefault();
      handleFiles(files);
    }
  };

  const toggleVoice = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMsg('Voice input is not supported in this browser. Please type your doubt.');
      return;
    }
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  };

  const handleSend = async (overridePrompt = null, overrideMode = null, overridePaper = null) => {
    const activeMode = overrideMode || mode;
    const activePaper = overridePaper || paperKey;
    const text = (overridePrompt !== null ? overridePrompt : input).trim();

    if (activeMode === 'evaluate') {
      if (images.length === 0 && !text) {
        setErrorMsg('Upload at least 1 handwritten answer photo OR type your answer to evaluate.');
        return;
      }
    } else if (!text && images.length === 0) {
      return;
    }

    setErrorMsg('');
    const currentImages = [...images];
    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      content:
        activeMode === 'evaluate'
          ? text || `Evaluate my handwritten answer sheet (${currentImages.length} page${currentImages.length > 1 ? 's' : ''})${questionMeta ? ` — Q: ${questionMeta}` : ''}`
          : text || 'Analyze attached image',
      mode: activeMode,
      images: currentImages.map((img) => ({ previewUrl: img.previewUrl, name: img.name })),
      timestamp: Date.now(),
    };

    const nextMessages = [...(chat?.messages || []), userMsg];
    const autoTitle =
      chat?.messages?.length === 0
        ? (questionMeta || text || `${activePaper} Answer Sheet`).slice(0, 46)
        : chat.title;

    const updatedChat = {
      ...chat,
      paperKey: activePaper,
      title: autoTitle,
      updatedAt: Date.now(),
      messages: nextMessages,
    };

    onUpdateChat(updatedChat);
    setInput('');
    setImages([]);
    setLoading(true);

    try {
      let assistantMsg;
      if (activeMode === 'evaluate') {
        const res = await caApi.evaluate(
          {
            paperKey: activePaper,
            questionText: questionMeta,
            maxMarks,
            writtenAnswer: text,
            images: currentImages.map((i) => ({ base64: i.base64, mimeType: i.mimeType })),
            modelTier: settings?.modelTier || 'balanced',
          },
          settings?.customApiKey
        );

        assistantMsg = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          kind: 'evaluation',
          evaluation: res.evaluation,
          modelUsed: res.modelUsed,
          timestamp: Date.now(),
        };
        setQuestionMeta('');
      } else {
        const res = await caApi.chat(
          {
            paperKey: activePaper,
            mode: activeMode,
            modelTier: settings?.modelTier || 'balanced',
            messages: nextMessages.map((m) => ({
              role: m.role,
              content:
                m.kind === 'evaluation'
                  ? `Evaluated answer (${m.evaluation?.marksAwarded}/${m.evaluation?.maxMarks}): ${m.evaluation?.examinerVerdict}`
                  : m.content,
            })),
            images: currentImages.map((i) => ({ base64: i.base64, mimeType: i.mimeType })),
          },
          settings?.customApiKey
        );

        assistantMsg = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          kind: 'text',
          mode: activeMode,
          content: res.reply,
          modelUsed: res.modelUsed,
          timestamp: Date.now(),
        };
      }

      onUpdateChat({
        ...updatedChat,
        updatedAt: Date.now(),
        messages: [...nextMessages, assistantMsg],
      });
    } catch (err) {
      if (err.code === 'API_KEY_MISSING') {
        setErrorMsg('Gemini API key missing! Open Settings (top right) or set GEMINI_API_KEY in Netlify.');
      } else {
        setErrorMsg(err.message || 'Network or AI error. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const copyText = (id, text) => {
    navigator.clipboard?.writeText(text || '');
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const messages = chat?.messages || [];

  return (
    <div
      className="flex flex-col h-full bg-white dark:bg-slate-950"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        handleFiles(e.dataTransfer?.files);
      }}
    >
      {/* Slim Paper Selector Bar */}
      <div className="px-3 py-2 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-900/40">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {PAPERS.map((p) => (
            <button
              key={p.key}
              onClick={() => handlePaperChange(p.key)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                paperKey === p.key
                  ? 'bg-slate-900 dark:bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto px-3 md:px-6 py-4">
        <div className="max-w-3xl mx-auto space-y-5">
          {messages.length === 0 ? (
            <div className="pt-4 md:pt-8 pb-4">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 mb-3">
                  <FileCheck2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  CA Sarthi — ICAI Examiner Desk
                </h1>
                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-lg mx-auto">
                  Upload handwritten answer sheets for strict ICAI step-wise marking, or ask any doubt with sticky notes, tables, flowcharts & calculator tricks.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {QUICK_STARTERS.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      handlePaperChange(s.paper);
                      setMode(s.mode);
                      if (s.mode === 'evaluate') {
                        fileInputRef.current?.click();
                      } else {
                        handleSend(s.prompt, s.mode, s.paper);
                      }
                    }}
                    className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 hover:border-emerald-500/50 hover:bg-emerald-500/5 text-left transition group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                        {s.title}
                      </span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {s.paper}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{s.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[88%] md:max-w-[78%] rounded-2xl rounded-tr-sm px-4 py-3 bg-slate-900 dark:bg-emerald-600 text-white shadow-sm">
                      {msg.images && msg.images.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-2">
                          {msg.images.map((im, idx) => (
                            <img
                              key={idx}
                              src={im.previewUrl}
                              alt={im.name}
                              className="h-24 w-auto rounded-lg border border-white/20 object-cover"
                            />
                          ))}
                        </div>
                      )}
                      <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    </div>
                  </div>
                );
              }

              // Assistant Evaluation Card
              if (msg.kind === 'evaluation') {
                return (
                  <div key={msg.id} className="space-y-1">
                    <ExaminerCard
                      evaluation={msg.evaluation}
                      onSaveMistake={onSaveMistake}
                      onPinSticky={onPinSticky}
                    />
                    {msg.modelUsed && (
                      <div className="text-[10px] text-slate-400 pl-1">
                        Evaluated via {msg.modelUsed} · ICAI New Scheme Rubric
                      </div>
                    )}
                  </div>
                );
              }

              // Standard / Plugin Assistant Reply
              const { stickies, flowchart } = extractStructuredBlocks(msg.content);
              const renderedHtml = renderRichMarkdown(msg.content);

              return (
                <div key={msg.id} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400">
                      CS
                    </span>
                  </div>
                  <div className="flex-1 min-w-0 space-y-3">
                    {renderedHtml && (
                      <div
                        className="ca-prose text-slate-800 dark:text-slate-100"
                        dangerouslySetInnerHTML={{ __html: renderedHtml }}
                      />
                    )}

                    {/* Inline Pinnable Sticky Notes */}
                    {stickies.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {stickies.map((st, idx) => {
                          const pinKey = `${msg.id}-${idx}`;
                          const isPinned = pinnedSet[pinKey];
                          const cls = STICKY_COLORS[st.color] || STICKY_COLORS.amber;
                          return (
                            <div
                              key={idx}
                              className={`p-3 rounded-xl border ${cls} flex flex-col justify-between gap-2`}
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                  <span className="text-xs font-extrabold">{st.title}</span>
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10">
                                    {st.tag || 'Revision'}
                                  </span>
                                </div>
                                <ul className="list-disc ml-4 space-y-1 text-xs opacity-90">
                                  {(st.points || []).map((pt, pIdx) => (
                                    <li key={pIdx}>{pt}</li>
                                  ))}
                                </ul>
                              </div>
                              <button
                                disabled={isPinned}
                                onClick={() => {
                                  onPinSticky({
                                    title: st.title,
                                    paper: st.paper || paperKey,
                                    tag: st.tag || 'Sticky Note',
                                    color: st.color || 'amber',
                                    points: st.points || [],
                                  });
                                  setPinnedSet((prev) => ({ ...prev, [pinKey]: true }));
                                }}
                                className="self-start inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-md bg-black/10 hover:bg-black/15 dark:bg-white/10 dark:hover:bg-white/20 transition"
                              >
                                <Pin className="w-3 h-3" />
                                {isPinned ? 'Pinned to Vault' : 'Pin to Sticky Vault'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Inline Visual Flowchart */}
                    {flowchart && (
                      <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-3">
                          {flowchart.title || 'Visual Decision Flow'}
                        </div>
                        <div className="space-y-2">
                          {flowchart.steps.map((step, sIdx) => (
                            <div key={sIdx} className="relative flex items-start gap-3">
                              <div className="flex flex-col items-center">
                                <div className="w-6 h-6 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                                  {sIdx + 1}
                                </div>
                                {sIdx < flowchart.steps.length - 1 && (
                                  <div className="w-0.5 h-6 bg-emerald-500/35 my-0.5" />
                                )}
                              </div>
                              <div className="flex-1 pb-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                                    {step.label}
                                  </span>
                                  {step.highlight && (
                                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                                      {step.highlight}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                                  {step.detail}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Message Action Row */}
                    <div className="flex items-center gap-2 pt-0.5">
                      <button
                        onClick={() => copyText(msg.id, msg.content)}
                        className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
                      >
                        {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedId === msg.id ? 'Copied' : 'Copy'}
                      </button>
                      <button
                        onClick={() => {
                          const lines = (msg.content || '')
                            .replace(/[#*`]/g, '')
                            .split('\n')
                            .map((l) => l.trim())
                            .filter((l) => l.length > 12)
                            .slice(0, 4);
                          onPinSticky({
                            title: `${paperKey} Quick Note`,
                            paper: paperKey,
                            tag: 'Saved Chat',
                            color: 'sky',
                            points: lines.length ? lines : ['Saved from CA Sarthi chat'],
                          });
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-amber-500 transition"
                      >
                        <Pin className="w-3.5 h-3.5" /> Save Note
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {loading && (
            <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400 pl-1">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
              <span>
                {mode === 'evaluate'
                  ? 'ICAI Examiner is scanning handwriting, checking keywords & step-wise marks...'
                  : 'CA Sarthi is preparing exam-accurate response...'}
              </span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl border border-rose-500/40 bg-rose-500/10 text-xs text-rose-600 dark:text-rose-300 flex items-center justify-between gap-2">
              <span>{errorMsg}</span>
              {errorMsg.includes('API key') && (
                <button
                  onClick={onOpenSettings}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold shrink-0"
                >
                  Open Settings
                </button>
              )}
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Bottom Floating ChatGPT-Style Smart Composer */}
      <div className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950 px-3 py-2.5">
        <div className="max-w-3xl mx-auto space-y-2">
          {/* Plugin Mode Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            {PLUGIN_MODES.map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border transition ${
                    active
                      ? m.highlight
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-emerald-600 text-white border-emerald-600'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-emerald-500/40'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {m.label}
                </button>
              );
            })}
          </div>

          {/* Examiner Extra Bar (Question & Max Marks + Scan Enhance) */}
          {(mode === 'evaluate' || images.length > 0) && (
            <div className="p-2.5 rounded-xl border border-rose-500/30 bg-rose-500/5 flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={questionMeta}
                onChange={(e) => setQuestionMeta(e.target.value)}
                placeholder="Optional: Paste Question (or leave blank — auto-detected from sheet)"
                className="flex-1 min-w-[180px] text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
              <div className="flex items-center gap-1.5">
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Max Marks:
                </label>
                <select
                  value={maxMarks}
                  onChange={(e) => setMaxMarks(e.target.value)}
                  className="text-xs px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  {['4', '5', '6', '7', '10', '12', '15', '20'].map((n) => (
                    <option key={n} value={n}>
                      {n} Marks
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => setEnhanceScan((s) => !s)}
                className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition ${
                  enhanceScan
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-300 dark:border-slate-700 text-slate-500'
                }`}
                title="Boost contrast on notebook photos for sharper OCR"
              >
                <ScanLine className="w-3.5 h-3.5" />
                HD Scan {enhanceScan ? 'ON' : 'OFF'}
              </button>
            </div>
          )}

          {/* Attached Image Previews */}
          {images.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto py-1">
              {images.map((im) => (
                <div key={im.id} className="relative shrink-0">
                  <img
                    src={im.previewUrl}
                    alt={im.name}
                    className="h-16 w-16 rounded-xl object-cover border border-emerald-500/40"
                  />
                  <button
                    onClick={() => setImages((prev) => prev.filter((x) => x.id !== im.id))}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {images.length < 4 && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="h-16 px-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-[11px] font-semibold text-slate-500 hover:border-emerald-500 hover:text-emerald-500 transition"
                >
                  + Add Page ({images.length}/4)
                </button>
              )}
            </div>
          )}

          {/* Main Input Box */}
          <div className="flex items-end gap-2 p-2 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus-within:border-emerald-500 transition">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                handleFiles(e.target.files);
                e.target.value = '';
              }}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 rounded-xl text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition shrink-0"
              title="Upload handwritten answer sheet photos (up to 4 pages)"
            >
              <Paperclip className="w-5 h-5" />
            </button>

            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onPaste={handlePaste}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={
                mode === 'evaluate'
                  ? 'Upload answer photos (clip icon) or type your written answer for strict ICAI checking...'
                  : `Ask any ${paperKey} doubt, paste question, or upload photo...`
              }
              className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 resize-none focus:outline-none py-1.5 max-h-36"
            />

            <button
              onClick={toggleVoice}
              className={`p-2 rounded-xl transition shrink-0 ${
                listening
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'text-slate-500 hover:text-emerald-600 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
              title="Voice input"
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <button
              disabled={loading}
              onClick={() => handleSend()}
              className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition shrink-0 ${
                mode === 'evaluate'
                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              } disabled:opacity-50`}
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">{mode === 'evaluate' ? 'Check' : 'Send'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
