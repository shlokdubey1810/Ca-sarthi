import React, { useEffect, useState } from 'react';
import {
  Play,
  Timer,
  CheckCircle2,
  XCircle,
  Flag,
  Calculator,
  Loader2,
  RotateCcw,
  BookmarkPlus,
  FileCheck2,
  Eye,
  EyeOff,
  Award,
} from 'lucide-react';
import { PAPER_CHAPTERS, OFFLINE_DEMO_MCQS } from '../data/caFoundationData';
import { caApi, renderRichMarkdown } from '../utils/api';

function formatTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function TestArena({
  settings,
  testHistory,
  onSaveTestHistory,
  onSaveMistake,
  onSendToExaminer,
  onOpenSettings,
}) {
  const [testMode, setTestMode] = useState('mcq'); // mcq | subjective
  const [paperKey, setPaperKey] = useState('Paper 3');
  const [chapter, setChapter] = useState('Full Syllabus (ICAI Mix)');
  const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState('ICAI Exam Standard');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Active MCQ test state
  const [activeMcq, setActiveMcq] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [savedWrongFlag, setSavedWrongFlag] = useState(false);

  // Active Subjective test state
  const [activeSubj, setActiveSubj] = useState(null);
  const [subjSeconds, setSubjSeconds] = useState(0);
  const [openHints, setOpenHints] = useState({});

  const switchMode = (newMode) => {
    setTestMode(newMode);
    const defaultPaper = newMode === 'mcq' ? 'Paper 3' : 'Paper 2';
    setPaperKey(defaultPaper);
    setChapter(PAPER_CHAPTERS[defaultPaper][0]);
    setCount(newMode === 'mcq' ? 10 : 4);
    setError('');
  };

  useEffect(() => {
    if (!activeMcq || submitted) return;
    if (secondsLeft <= 0) {
      setSubmitted(true);
      return;
    }
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [activeMcq, submitted, secondsLeft]);

  useEffect(() => {
    if (!activeSubj || subjSeconds <= 0) return;
    const id = setInterval(() => setSubjSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [activeSubj, subjSeconds]);

  const startAiTest = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await caApi.generateTest(
        { paperKey, chapter, testType: testMode, count, difficulty },
        settings?.customApiKey
      );
      if (testMode === 'mcq') {
        const qs = res.test?.questions || [];
        if (qs.length === 0) throw new Error('No questions generated. Please retry.');
        setActiveMcq(res.test);
        setCurrentIdx(0);
        setAnswers({});
        setFlagged({});
        setSubmitted(false);
        setSavedWrongFlag(false);
        setSecondsLeft(qs.length * 72); // Exact ICAI pace: 1.2 min per MCQ (120 mins / 100 Qs)
      } else {
        setActiveSubj(res.test);
        setOpenHints({});
        setSubjSeconds((res.test?.durationMinutes || 45) * 60);
      }
    } catch (e) {
      setError(
        e.code === 'API_KEY_MISSING'
          ? 'Gemini API key missing. Open Settings or add GEMINI_API_KEY in Netlify (or try Instant Sample MCQ below).'
          : e.message || 'Could not generate test.'
      );
    } finally {
      setLoading(false);
    }
  };

  const startOfflineSample = () => {
    const p = paperKey === 'Paper 4' ? 'Paper 4' : 'Paper 3';
    const qs = OFFLINE_DEMO_MCQS[p];
    setActiveMcq({
      title: `${p} — Instant Practice Sprint`,
      paper: p,
      chapter: 'High-Yield Mix',
      questions: qs,
    });
    setCurrentIdx(0);
    setAnswers({});
    setFlagged({});
    setSubmitted(false);
    setSavedWrongFlag(false);
    setSecondsLeft(qs.length * 72);
  };

  const finishMcq = () => {
    setSubmitted(true);
    if (!activeMcq) return;
    const qs = activeMcq.questions;
    let correct = 0;
    let wrong = 0;
    qs.forEach((q, i) => {
      if (answers[i] === undefined) return;
      if (answers[i] === q.correctIndex) correct++;
      else wrong++;
    });
    const net = +(correct - wrong * 0.25).toFixed(2);
    onSaveTestHistory({
      id: `t-${Date.now()}`,
      title: activeMcq.title,
      paper: activeMcq.paper,
      total: qs.length,
      correct,
      wrong,
      netScore: net,
      date: new Date().toISOString(),
    });
  };

  // RENDER: ACTIVE MCQ CBT TEST
  if (activeMcq) {
    const qs = activeMcq.questions;
    const q = qs[currentIdx];

    if (submitted) {
      let correct = 0;
      let wrong = 0;
      let skipped = 0;
      qs.forEach((item, idx) => {
        if (answers[idx] === undefined) skipped++;
        else if (answers[idx] === item.correctIndex) correct++;
        else wrong++;
      });
      const negLost = +(wrong * 0.25).toFixed(2);
      const net = +(correct - negLost).toFixed(2);
      const acc = correct + wrong > 0 ? Math.round((correct / (correct + wrong)) * 100) : 0;

      return (
        <div className="h-full overflow-y-auto p-4 md:p-6 bg-slate-50 dark:bg-slate-950">
          <div className="max-w-4xl mx-auto space-y-5">
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    ICAI CBT Result (-0.25 Negative Marking Applied)
                  </span>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {activeMcq.title}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  {wrong > 0 && (
                    <button
                      disabled={savedWrongFlag}
                      onClick={() => {
                        qs.forEach((item, idx) => {
                          if (answers[idx] !== undefined && answers[idx] !== item.correctIndex) {
                            onSaveMistake({
                              paper: activeMcq.paper,
                              chapter: item.chapterTag || activeMcq.chapter,
                              title: item.question.slice(0, 85),
                              mistake: `Marked "${item.options[answers[idx]]}" instead of "${item.options[item.correctIndex]}"`,
                              correction: `${item.explanation}${item.trick ? ` | Trick: ${item.trick}` : ''}`,
                              score: '-0.25 MCQ',
                            });
                          }
                        });
                        setSavedWrongFlag(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold disabled:opacity-60"
                    >
                      <BookmarkPlus className="w-4 h-4" />
                      {savedWrongFlag ? 'Saved Wrong Qs!' : `Save ${wrong} Wrong to Mistake Log`}
                    </button>
                  )}
                  <button
                    onClick={() => setActiveMcq(null)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <RotateCcw className="w-4 h-4" /> New Test
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mt-4">
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                  <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">Net Score</div>
                  <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                    {net} <span className="text-xs font-semibold">/ {qs.length}</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/70">
                  <div className="text-[11px] text-slate-500">Correct (+1)</div>
                  <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{correct}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/70">
                  <div className="text-[11px] text-slate-500">Wrong (-0.25)</div>
                  <div className="text-xl font-bold text-rose-500">{wrong} (-{negLost})</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/70">
                  <div className="text-[11px] text-slate-500">Unattempted</div>
                  <div className="text-xl font-bold text-slate-600 dark:text-slate-300">{skipped}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/70">
                  <div className="text-[11px] text-slate-500">Accuracy</div>
                  <div className="text-xl font-bold text-sky-500">{acc}%</div>
                </div>
              </div>
            </div>

            {/* Detailed Solution Review */}
            <div className="space-y-3">
              {qs.map((item, idx) => {
                const chosen = answers[idx];
                const isRight = chosen === item.correctIndex;
                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border bg-white dark:bg-slate-900 ${
                      chosen === undefined
                        ? 'border-slate-200 dark:border-slate-800'
                        : isRight
                        ? 'border-emerald-500/40'
                        : 'border-rose-500/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        Q{idx + 1}. {item.question}
                      </p>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          chosen === undefined
                            ? 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                            : isRight
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {chosen === undefined ? 'Skipped (0)' : isRight ? '+1.00' : '-0.25'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-3">
                      {item.options.map((opt, oIdx) => {
                        const isAns = oIdx === item.correctIndex;
                        const isPicked = oIdx === chosen;
                        return (
                          <div
                            key={oIdx}
                            className={`px-3 py-2 rounded-lg text-xs border flex items-center justify-between ${
                              isAns
                                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-800 dark:text-emerald-200 font-semibold'
                                : isPicked
                                ? 'bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-200'
                                : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            <span>
                              ({String.fromCharCode(65 + oIdx)}) {opt}
                            </span>
                            {isAns && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                            {isPicked && !isAns && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs space-y-1.5">
                      <p className="text-slate-700 dark:text-slate-300">
                        <strong className="text-emerald-600 dark:text-emerald-400">Solution:</strong>{' '}
                        {item.explanation}
                      </p>
                      {item.trick && (
                        <p className="text-sky-700 dark:text-sky-300 flex items-start gap-1.5">
                          <Calculator className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>
                            <strong>Fast Shortcut:</strong> {item.trick}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // LIVE MCQ CBT SCREEN
    return (
      <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-950">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
              {activeMcq.paper} · CBT Mode (+1 / -0.25)
            </div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
              {activeMcq.title}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-sm font-bold ${
                secondsLeft < 60
                  ? 'bg-rose-500/15 text-rose-500 animate-pulse'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
              }`}
            >
              <Timer className="w-4 h-4" />
              {formatTimer(secondsLeft)}
            </div>
            <button
              onClick={finishMcq}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
            >
              Submit Test
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-3xl mx-auto space-y-4">
            {/* Question Palette */}
            <div className="flex flex-wrap gap-1.5">
              {qs.map((_, idx) => {
                const answered = answers[idx] !== undefined;
                const isFlag = flagged[idx];
                return (
                  <button
                    key={idx}
                    onClick={() => setCurrentIdx(idx)}
                    className={`w-8 h-8 rounded-lg text-xs font-bold border transition ${
                      idx === currentIdx
                        ? 'ring-2 ring-emerald-500 border-emerald-500 bg-emerald-600 text-white'
                        : isFlag
                        ? 'bg-amber-500/20 border-amber-500 text-amber-700 dark:text-amber-300'
                        : answered
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Active Question Card */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">
                  Question {currentIdx + 1} of {qs.length} · {q.chapterTag}
                </span>
                <button
                  onClick={() => setFlagged((f) => ({ ...f, [currentIdx]: !f[currentIdx] }))}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                    flagged[currentIdx]
                      ? 'bg-amber-500/15 border-amber-500 text-amber-600 dark:text-amber-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  {flagged[currentIdx] ? 'Marked for Review' : 'Review Later'}
                </button>
              </div>

              <p className="text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                {q.question}
              </p>

              <div className="space-y-2">
                {q.options.map((opt, oIdx) => {
                  const selected = answers[currentIdx] === oIdx;
                  return (
                    <button
                      key={oIdx}
                      onClick={() => setAnswers((a) => ({ ...a, [currentIdx]: oIdx }))}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition flex items-center gap-3 ${
                        selected
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100 font-semibold'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                          selected
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {String.fromCharCode(65 + oIdx)}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() =>
                    setAnswers((a) => {
                      const next = { ...a };
                      delete next[currentIdx];
                      return next;
                    })
                  }
                  className="text-xs font-semibold text-slate-400 hover:text-rose-500"
                >
                  Clear Choice (Avoid -0.25)
                </button>

                <div className="flex items-center gap-2">
                  <button
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => i - 1)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {currentIdx < qs.length - 1 ? (
                    <button
                      onClick={() => setCurrentIdx((i) => i + 1)}
                      className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-emerald-600 text-white text-xs font-bold"
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      onClick={finishMcq}
                      className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                    >
                      Finish & Score
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // RENDER: ACTIVE SUBJECTIVE PRACTICE PAPER
  if (activeSubj) {
    return (
      <div className="h-full overflow-y-auto p-4 md:p-6 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {activeSubj.paper} · Subjective Writing Practice
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {activeSubj.title} ({activeSubj.totalMarks} Marks)
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-sm font-bold">
                <Timer className="w-4 h-4 text-emerald-500" />
                {formatTimer(subjSeconds)}
              </div>
              <button
                onClick={() => setActiveSubj(null)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
              >
                Exit Paper
              </button>
            </div>
          </div>

          {(activeSubj.questions || []).map((q, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-slate-900 dark:bg-emerald-600 text-white text-xs font-bold">
                    Q{idx + 1}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {q.type} · {q.topic}
                  </span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300 text-xs font-extrabold">
                  {q.marks} Marks
                </span>
              </div>

              <div
                className="ca-prose text-slate-800 dark:text-slate-100"
                dangerouslySetInnerHTML={{ __html: renderRichMarkdown(q.question) }}
              />

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  onClick={() =>
                    onSendToExaminer({
                      paper: activeSubj.paper,
                      question: q.question,
                      marks: q.marks,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
                >
                  <FileCheck2 className="w-4 h-4" />
                  Upload Written Solution to ICAI Examiner
                </button>

                <button
                  onClick={() => setOpenHints((h) => ({ ...h, [idx]: !h[idx] }))}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  {openHints[idx] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {openHints[idx] ? 'Hide ICAI Outline' : 'Show ICAI Suggested Outline'}
                </button>
              </div>

              {openHints[idx] && (
                <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/25 space-y-2 text-xs">
                  {Array.isArray(q.hintKeywords) && q.hintKeywords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {q.hintKeywords.map((kw, kIdx) => (
                        <span
                          key={kIdx}
                          className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}
                  <div
                    className="ca-prose text-slate-700 dark:text-slate-200"
                    dangerouslySetInnerHTML={{ __html: renderRichMarkdown(q.icaiSuggestedOutline) }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // SETUP SCREEN
  const validPapers = testMode === 'mcq' ? ['Paper 3', 'Paper 4'] : ['Paper 1', 'Paper 2'];

  return (
    <div className="h-full overflow-y-auto p-4 md:p-6 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-4xl mx-auto space-y-5">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Unlimited ICAI Test Arena
          </h1>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
            Generate fresh exam-level CBT MCQ tests (with exact -0.25 negative marking) or Subjective papers with direct handwritten copy evaluation.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            onClick={() => switchMode('mcq')}
            className={`py-2.5 rounded-xl text-xs md:text-sm font-bold transition ${
              testMode === 'mcq'
                ? 'bg-white dark:bg-emerald-600 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Objective CBT (Paper 3 & 4 · -0.25)
          </button>
          <button
            onClick={() => switchMode('subjective')}
            className={`py-2.5 rounded-xl text-xs md:text-sm font-bold transition ${
              testMode === 'subjective'
                ? 'bg-white dark:bg-emerald-600 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Subjective Papers (Paper 1 & 2)
          </button>
        </div>

        {/* Configuration Card */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                Select Paper
              </label>
              <select
                value={paperKey}
                onChange={(e) => {
                  setPaperKey(e.target.value);
                  setChapter(PAPER_CHAPTERS[e.target.value][0]);
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
              >
                {validPapers.map((pk) => (
                  <option key={pk} value={pk}>
                    {pk === 'Paper 1'
                      ? 'Paper 1: Accounting'
                      : pk === 'Paper 2'
                      ? 'Paper 2: Business Laws'
                      : pk === 'Paper 3'
                      ? 'Paper 3: Quantitative Aptitude'
                      : 'Paper 4: Business Economics'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                Chapter / Syllabus Scope
              </label>
              <select
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
              >
                {(PAPER_CHAPTERS[paperKey] || []).map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                {testMode === 'mcq' ? 'Number of MCQs' : 'Number of Questions'}
              </label>
              <div className="flex gap-2">
                {(testMode === 'mcq' ? [5, 10, 20, 30] : [2, 4, 6]).map((n) => (
                  <button
                    key={n}
                    onClick={() => setCount(n)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold border transition ${
                      count === n
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {n} Qs
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                Difficulty Level
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
              >
                <option>ICAI Exam Standard</option>
                <option>Tricky RTP / MTP Level</option>
                <option>Quick Confidence Booster (Core Concepts)</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300 flex items-center justify-between gap-2">
              <span>{error}</span>
              {error.includes('API key') && (
                <button
                  onClick={onOpenSettings}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold shrink-0"
                >
                  Settings
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              disabled={loading}
              onClick={startAiTest}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-sm disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              {loading ? 'Generating ICAI Pattern Paper...' : 'Generate Unlimited AI Test'}
            </button>

            {testMode === 'mcq' && (
              <button
                onClick={startOfflineSample}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Try Instant Offline Sprint (3 Qs)
              </button>
            )}
          </div>
        </div>

        {/* Past CBT Score History */}
        {testHistory.length > 0 && (
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-500" /> Recent CBT Performance Log
            </h3>
            <div className="space-y-2">
              {testHistory.slice(0, 6).map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-800 dark:text-slate-100">{h.title}</div>
                    <div className="text-[11px] text-slate-400">
                      {h.paper} · {h.correct} right, {h.wrong} wrong
                    </div>
                  </div>
                  <span className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                    {h.netScore} / {h.total}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
