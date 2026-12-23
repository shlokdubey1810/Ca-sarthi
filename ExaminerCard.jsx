import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertOctagon,
  BookmarkPlus,
  StickyNote,
  FileText,
  ChevronDown,
  ChevronUp,
  Award,
} from 'lucide-react';
import { renderRichMarkdown } from '../utils/api';

export default function ExaminerCard({ evaluation, onSaveMistake, onPinSticky }) {
  const [showModel, setShowModel] = useState(true);
  const [showOcr, setShowOcr] = useState(false);
  const [savedMistake, setSavedMistake] = useState(false);
  const [pinnedSticky, setPinnedSticky] = useState(false);

  if (!evaluation) return null;

  const awarded = Number(evaluation.marksAwarded ?? 0);
  const max = Number(evaluation.maxMarks || 5);
  const pct = max > 0 ? Math.min(100, Math.round((awarded / max) * 100)) : 0;

  const tone =
    pct >= 70
      ? { badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/40', bar: 'bg-emerald-500' }
      : pct >= 50
      ? { badge: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/40', bar: 'bg-sky-500' }
      : pct >= 40
      ? { badge: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/40', bar: 'bg-amber-500' }
      : { badge: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/40', bar: 'bg-rose-500' };

  return (
    <div className="rounded-2xl border-2 border-rose-500/30 dark:border-rose-500/25 bg-white dark:bg-slate-900/90 overflow-hidden shadow-sm">
      {/* Official ICAI Scorecard Header */}
      <div className="p-4 bg-gradient-to-r from-rose-500/10 via-amber-500/5 to-emerald-500/10 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
                <Award className="w-3 h-3" /> ICAI Red-Pen Evaluation
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {evaluation.paper} · {evaluation.chapter}
              </span>
            </div>
            <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white leading-snug">
              {evaluation.detectedQuestion}
            </h3>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <div className="text-2xl font-black text-slate-900 dark:text-white leading-none">
                {awarded}
                <span className="text-sm font-semibold text-slate-400"> / {max}</span>
              </div>
              <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${tone.badge}`}>
                {pct}% · {evaluation.gradeLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Score Bar */}
        <div className="mt-3 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div className={`h-full rounded-full transition-all duration-500 ${tone.bar}`} style={{ width: `${pct}%` }} />
        </div>

        <p className="mt-2.5 text-xs md:text-sm text-slate-700 dark:text-slate-200 font-medium">
          {evaluation.examinerVerdict}
        </p>
      </div>

      <div className="p-4 space-y-4">
        {/* Stage 1: OCR Verification */}
        {evaluation.transcriptionSummary && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
            <button
              onClick={() => setShowOcr((s) => !s)}
              className="w-full px-3 py-2 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              <span className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-sky-500" />
                Stage 1 Verification: What Examiner Read From Your Sheet
              </span>
              {showOcr ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showOcr && (
              <div className="px-3 pb-3 text-xs text-slate-600 dark:text-slate-400 space-y-1 border-t border-slate-200/70 dark:border-slate-800 pt-2">
                <p>{evaluation.transcriptionSummary}</p>
                {evaluation.transcriptionNotes && (
                  <p className="italic text-amber-600 dark:text-amber-400">
                    Presentation Note: {evaluation.transcriptionNotes}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Stage 2: Step-Wise Marking Breakdown */}
        {Array.isArray(evaluation.stepBreakdown) && evaluation.stepBreakdown.length > 0 && (
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Step-Wise ICAI Marking Breakdown
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="px-3 py-2 font-bold">Evaluation Step / Criterion</th>
                    <th className="px-3 py-2 font-bold text-center w-20">Marks</th>
                    <th className="px-3 py-2 font-bold">Examiner Remark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {evaluation.stepBreakdown.map((step, i) => (
                    <tr key={i} className="bg-white dark:bg-slate-900/50">
                      <td className="px-3 py-2 font-semibold text-slate-800 dark:text-slate-200">
                        {step.criterion}
                      </td>
                      <td className="px-3 py-2 text-center font-mono font-bold whitespace-nowrap">
                        <span className={step.awarded < step.max ? 'text-rose-500' : 'text-emerald-500'}>
                          {step.awarded}
                        </span>
                        <span className="text-slate-400"> / {step.max}</span>
                      </td>
                      <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{step.remark}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Keyword Audit */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-2">
              <CheckCircle2 className="w-3.5 h-3.5" /> ICAI Keywords Used
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(evaluation.keywordsFound || []).length > 0 ? (
                evaluation.keywordsFound.map((kw, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-medium"
                  >
                    {kw}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400">No strong technical keywords detected.</span>
              )}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/20">
            <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-400 mb-2">
              <XCircle className="w-3.5 h-3.5" /> Missing Mandatory Keywords
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(evaluation.keywordsMissing || []).length > 0 ? (
                evaluation.keywordsMissing.map((kw, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[11px] font-medium"
                  >
                    {kw}
                  </span>
                ))
              ) : (
                <span className="text-xs text-emerald-500">All major keywords covered!</span>
              )}
            </div>
          </div>
        </div>

        {/* Red-Pen Errors & Section Warnings */}
        {Array.isArray(evaluation.redPenErrors) && evaluation.redPenErrors.length > 0 && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300 mb-1.5">
              <AlertOctagon className="w-4 h-4" /> Red-Pen Mistakes & Mark Deductions
            </div>
            <ul className="list-disc ml-4 space-y-1 text-xs text-slate-700 dark:text-slate-200">
              {evaluation.redPenErrors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Official ICAI Suggested Model Answer */}
        {evaluation.icaiModelAnswer && (
          <div className="rounded-xl border border-emerald-500/30 bg-slate-50 dark:bg-slate-950/70 overflow-hidden">
            <button
              onClick={() => setShowModel((s) => !s)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10"
            >
              <span>ICAI Suggested Full-Marks Model Answer</span>
              {showModel ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showModel && (
              <div
                className="p-3.5 ca-prose text-slate-800 dark:text-slate-200"
                dangerouslySetInnerHTML={{ __html: renderRichMarkdown(evaluation.icaiModelAnswer) }}
              />
            )}
          </div>
        )}

        {/* Quick Save Actions */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {evaluation.mistakeNote && (
            <button
              disabled={savedMistake}
              onClick={() => {
                onSaveMistake({
                  paper: evaluation.paper,
                  chapter: evaluation.chapter,
                  title: evaluation.mistakeNote.title || evaluation.detectedQuestion,
                  mistake: evaluation.mistakeNote.mistake,
                  correction: evaluation.mistakeNote.correction,
                  score: `${awarded}/${max}`,
                });
                setSavedMistake(true);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                savedMistake
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                  : 'bg-rose-600 hover:bg-rose-500 text-white'
              }`}
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              {savedMistake ? 'Saved in Mistake Notebook' : 'Save to Mistake Notebook'}
            </button>
          )}

          {evaluation.stickyTakeaway && (
            <button
              disabled={pinnedSticky}
              onClick={() => {
                onPinSticky({
                  title: evaluation.stickyTakeaway.title,
                  paper: evaluation.paper,
                  tag: evaluation.stickyTakeaway.tag || 'Examiner Tip',
                  color: 'amber',
                  points: evaluation.stickyTakeaway.points || [],
                });
                setPinnedSticky(true);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                pinnedSticky
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-300'
                  : 'border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300'
              }`}
            >
              <StickyNote className="w-3.5 h-3.5" />
              {pinnedSticky ? 'Pinned to Sticky Notes' : 'Pin Takeaway as Sticky Note'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
