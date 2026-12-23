import React, { useState } from 'react';
import { CheckSquare, Square, Sparkles } from 'lucide-react';
import { ABC_REVISION_PLAN } from '../data/caFoundationData';

export default function RevisionPlanner({ progress, onToggleItem, onAskChapter }) {
  const [selectedPaper, setSelectedPaper] = useState('Paper 1');
  const activePlan = ABC_REVISION_PLAN.find((p) => p.paper === selectedPaper) || ABC_REVISION_PLAN[0];

  const doneCount = activePlan.items.filter((i) => progress[i.id]).length;
  const pct = Math.round((doneCount / activePlan.items.length) * 100);

  return (
    <div className="h-full overflow-y-auto p-4 md:p-6 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-4xl mx-auto space-y-5">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            1.5-Day Exam Gap ABC Revision Planner
          </h1>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
            ICAI New Scheme high-weightage order: Finish Category A (60+ marks) first, then B, then C.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {ABC_REVISION_PLAN.map((p) => (
            <button
              key={p.paper}
              onClick={() => setSelectedPaper(p.paper)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                selectedPaper === p.paper
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {p.paper}
            </button>
          ))}
        </div>

        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {activePlan.title}
            </h2>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
              {doneCount}/{activePlan.items.length} Done ({pct}%)
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mb-4">
            <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${pct}%` }} />
          </div>

          <div className="space-y-2.5">
            {activePlan.items.map((item) => {
              const checked = !!progress[item.id];
              const catCls =
                item.cat === 'A'
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                  : item.cat === 'B'
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  : 'bg-sky-500/15 text-sky-700 dark:text-sky-300';

              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 transition ${
                    checked
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/60'
                  }`}
                >
                  <button
                    onClick={() => onToggleItem(item.id)}
                    className="flex items-start gap-3 text-left flex-1 min-w-[220px]"
                  >
                    {checked ? (
                      <CheckSquare className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${catCls}`}>
                          Cat {item.cat}
                        </span>
                        <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                          {item.weight}
                        </span>
                        <span className="text-[11px] text-slate-400">· {item.slot}</span>
                      </div>
                      <div
                        className={`text-xs md:text-sm font-semibold ${
                          checked
                            ? 'line-through text-slate-400'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {item.chapter}
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() =>
                      onAskChapter(
                        activePlan.paper,
                        `Give me a super-fast 5-minute revision summary + top 3 ICAI exam traps for: ${item.chapter}`
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold hover:bg-emerald-500/20"
                  >
                    <Sparkles className="w-3 h-3" /> Quick Revise
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
