import React, { useState } from 'react';
import { CheckCircle2, Trash2, AlertTriangle, Sparkles } from 'lucide-react';

export default function MistakeNotebook({
  mistakes,
  onToggleMastered,
  onDeleteMistake,
  onPracticeTopic,
}) {
  const [filterPaper, setFilterPaper] = useState('All');

  const visible = mistakes.filter((m) => filterPaper === 'All' || m.paper === filterPaper);

  return (
    <div className="h-full overflow-y-auto p-4 md:p-6 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Auto Mistake Notebook
            </h1>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
              Every error from handwritten sheet checks & wrong MCQs lands here — revise this the night before each paper.
            </p>
          </div>
          <div className="flex gap-1">
            {['All', 'Paper 1', 'Paper 2', 'Paper 3', 'Paper 4'].map((p) => (
              <button
                key={p}
                onClick={() => setFilterPaper(p)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                  filterPaper === p
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="p-10 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-center">
            <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">
              Mistake Notebook is Clean!
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              Whenever you check a handwritten answer sheet or finish a CBT MCQ test, click "Save to Mistake Notebook" to track your exact weak areas here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visible.map((m) => (
              <div
                key={m.id}
                className={`p-4 rounded-2xl border bg-white dark:bg-slate-900 transition ${
                  m.mastered
                    ? 'border-emerald-500/30 opacity-65'
                    : 'border-rose-500/30'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-600 dark:text-rose-300 text-[10px] font-bold">
                        {m.paper}
                      </span>
                      {m.chapter && (
                        <span className="text-[11px] font-semibold text-slate-500">{m.chapter}</span>
                      )}
                      {m.score && (
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {m.score}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{m.title}</h3>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onToggleMastered(m.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                        m.mastered
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-emerald-500'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {m.mastered ? 'Fixed' : 'Mark Fixed'}
                    </button>
                    <button
                      onClick={() => onDeleteMistake(m.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 space-y-1.5 text-xs">
                  <p className="text-rose-600 dark:text-rose-300">
                    <strong>What Went Wrong:</strong> {m.mistake}
                  </p>
                  <p className="text-emerald-700 dark:text-emerald-300">
                    <strong>ICAI Fix to Remember:</strong> {m.correction}
                  </p>
                </div>

                <button
                  onClick={() =>
                    onPracticeTopic(
                      m.paper,
                      `Give me 1 fresh exam-level practice question on "${m.chapter || m.title}" so I never repeat this mistake: ${m.mistake}`
                    )
                  }
                  className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 dark:text-sky-400 hover:underline"
                >
                  <Sparkles className="w-3 h-3" /> Practice 1 Similar Question in Chat
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
