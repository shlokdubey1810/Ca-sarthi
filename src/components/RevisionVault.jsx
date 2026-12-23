import React, { useState } from 'react';
import { StickyNote, Scale, AlertOctagon, Plus, Trash2, Search, Sparkles } from 'lucide-react';
import { LANDMARK_CASE_LAWS, ICAI_TOP_TRAPS } from '../data/caFoundationData';

const COLORS = {
  amber: 'bg-amber-500/10 border-amber-500/40',
  emerald: 'bg-emerald-500/10 border-emerald-500/40',
  sky: 'bg-sky-500/10 border-sky-500/40',
  rose: 'bg-rose-500/10 border-rose-500/40',
  violet: 'bg-violet-500/10 border-violet-500/40',
};

export default function RevisionVault({ stickies, onAddSticky, onDeleteSticky, onAskInChat }) {
  const [subTab, setSubTab] = useState('stickies');
  const [filterPaper, setFilterPaper] = useState('All');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newPaper, setNewPaper] = useState('Paper 2');
  const [newTag, setNewTag] = useState('Revision');
  const [newColor, setNewColor] = useState('amber');
  const [newPoints, setNewPoints] = useState('');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const pts = newPoints
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    onAddSticky({
      title: newTitle.trim(),
      paper: newPaper,
      tag: newTag.trim() || 'Note',
      color: newColor,
      points: pts.length ? pts : ['Quick revision pointer'],
    });
    setNewTitle('');
    setNewPoints('');
    setShowForm(false);
  };

  const filteredStickies = stickies.filter((s) => {
    const matchPaper = filterPaper === 'All' || s.paper === filterPaper;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      s.title.toLowerCase().includes(q) ||
      (s.tag || '').toLowerCase().includes(q) ||
      (s.points || []).some((p) => p.toLowerCase().includes(q));
    return matchPaper && matchSearch;
  });

  return (
    <div className="h-full overflow-y-auto p-4 md:p-6 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-5xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Sticky Notes, Case Laws & ICAI Traps Vault
            </h1>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">
              Last-night rapid revision cards, calculator tricks, landmark judgments & common exam traps.
            </p>
          </div>
          {subTab === 'stickies' && (
            <button
              onClick={() => setShowForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
            >
              <Plus className="w-4 h-4" /> Add Sticky Note
            </button>
          )}
        </div>

        {/* Sub-tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'stickies', label: `Sticky Notes (${stickies.length})`, icon: StickyNote },
            { id: 'cases', label: `Landmark Case Laws (${LANDMARK_CASE_LAWS.length})`, icon: Scale },
            { id: 'traps', label: `ICAI Exam Traps (${ICAI_TOP_TRAPS.length})`, icon: AlertOctagon },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                  subTab === t.id
                    ? 'bg-slate-900 dark:bg-emerald-600 text-white border-transparent'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Search & Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search section, formula, case law, trap..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          {subTab !== 'cases' && (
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
          )}
        </div>

        {/* Create Sticky Note Form */}
        {showForm && subTab === 'stickies' && (
          <form
            onSubmit={handleCreate}
            className="p-4 rounded-2xl border border-emerald-500/40 bg-white dark:bg-slate-900 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Sticky Note Title (e.g. Sec 138 Cheque Dishonour)"
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
              <select
                value={newPaper}
                onChange={(e) => setNewPaper(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              >
                <option>Paper 1</option>
                <option>Paper 2</option>
                <option>Paper 3</option>
                <option>Paper 4</option>
              </select>
            </div>
            <textarea
              rows={3}
              value={newPoints}
              onChange={(e) => setNewPoints(e.target.value)}
              placeholder="Write 1 bullet point per line..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="Tag (Formula / Trap)"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs w-36"
                />
                <div className="flex gap-1.5">
                  {Object.keys(COLORS).map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setNewColor(c)}
                      className={`w-5 h-5 rounded-full border-2 ${
                        c === 'amber'
                          ? 'bg-amber-400'
                          : c === 'emerald'
                          ? 'bg-emerald-400'
                          : c === 'sky'
                          ? 'bg-sky-400'
                          : c === 'rose'
                          ? 'bg-rose-400'
                          : 'bg-violet-400'
                      } ${newColor === c ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent'}`}
                    />
                  ))}
                </div>
              </div>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
              >
                Save Sticky Note
              </button>
            </div>
          </form>
        )}

        {/* TAB 1: STICKY NOTES GRID */}
        {subTab === 'stickies' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredStickies.map((note) => (
              <div
                key={note.id}
                className={`p-4 rounded-2xl border flex flex-col justify-between gap-3 ${
                  COLORS[note.color] || COLORS.amber
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-black/10 dark:bg-white/10">
                      {note.paper} · {note.tag}
                    </span>
                    <button
                      onClick={() => onDeleteSticky(note.id)}
                      className="p-1 rounded hover:bg-rose-500/20 text-slate-500 hover:text-rose-500"
                      title="Delete note"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-2">
                    {note.title}
                  </h3>
                  <ul className="list-disc ml-4 space-y-1.5 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                    {(note.points || []).map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: LANDMARK CASE LAWS */}
        {subTab === 'cases' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {LANDMARK_CASE_LAWS.filter(
              (c) =>
                !search ||
                c.name.toLowerCase().includes(search.toLowerCase()) ||
                c.rule.toLowerCase().includes(search.toLowerCase()) ||
                c.act.toLowerCase().includes(search.toLowerCase())
            ).map((c, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {c.name}
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 shrink-0">
                      {c.act}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                    {c.rule}
                  </p>
                </div>
                <button
                  onClick={() =>
                    onAskInChat(
                      'Paper 2',
                      `Explain the landmark case "${c.name}" with a short exam-ready case study example and exact ICAI wording.`
                    )
                  }
                  className="self-start inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline mt-1"
                >
                  <Sparkles className="w-3 h-3" /> Ask CA Sarthi for Exam Case Study
                </button>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: ICAI EXAM TRAPS */}
        {subTab === 'traps' && (
          <div className="space-y-2.5">
            {ICAI_TOP_TRAPS.filter(
              (t) =>
                (filterPaper === 'All' || t.paper === filterPaper) &&
                (!search ||
                  t.topic.toLowerCase().includes(search.toLowerCase()) ||
                  t.trap.toLowerCase().includes(search.toLowerCase()) ||
                  t.fix.toLowerCase().includes(search.toLowerCase()))
            ).map((t, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl border border-amber-500/30 bg-white dark:bg-slate-900"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                    {t.paper}
                  </span>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">{t.topic}</h3>
                </div>
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  <strong>Common Trap:</strong> {t.trap}
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-1">
                  <strong>Exact ICAI Rule:</strong> {t.fix}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
