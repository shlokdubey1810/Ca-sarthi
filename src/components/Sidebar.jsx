import React from 'react';
import {
  Plus,
  MessageSquare,
  ClipboardCheck,
  StickyNote,
  AlertTriangle,
  CalendarDays,
  Trash2,
  X,
  Cpu,
  ShieldCheck,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'chat', label: 'AI Examiner & Chat', icon: MessageSquare, desc: 'Doubts + Photo Checking' },
  { id: 'tests', label: 'Unlimited Test Arena', icon: ClipboardCheck, desc: 'MCQ (-0.25) & Subjective' },
  { id: 'vault', label: 'Sticky Notes & Tricks', icon: StickyNote, desc: 'Calc, Case Laws, Traps' },
  { id: 'mistakes', label: 'Mistake Notebook', icon: AlertTriangle, desc: 'Auto Weak-Area Log' },
  { id: 'planner', label: '1.5-Day ABC Planner', icon: CalendarDays, desc: 'High-Weightage Revision' },
];

export default function Sidebar({
  open,
  onClose,
  activeTab,
  onSelectTab,
  chats,
  activeChatId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  mistakesCount,
  stickiesCount,
  modelTier,
  onToggleModelTier,
}) {
  return (
    <>
      {/* Mobile Backdrop */}
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 shrink-0 flex flex-col border-r border-slate-200 dark:border-slate-800/90 bg-slate-50 dark:bg-slate-950 transition-transform duration-200 ease-out ${
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top New Chat Button */}
        <div className="p-3 flex items-center gap-2 border-b border-slate-200/80 dark:border-slate-800/80">
          <button
            onClick={() => {
              onNewChat();
              onSelectTab('chat');
              onClose();
            }}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            New Study Chat
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Workspace Navigation */}
        <div className="p-2.5 space-y-1 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Study Workspace
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badge =
              item.id === 'mistakes' && mistakesCount > 0
                ? mistakesCount
                : item.id === 'vault' && stickiesCount > 0
                ? stickiesCount
                : null;

            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-900 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <div className="truncate">
                    <div className="text-xs font-semibold truncate">{item.label}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {item.desc}
                    </div>
                  </div>
                </div>
                {badge !== null && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      item.id === 'mistakes'
                        ? 'bg-rose-500/20 text-rose-600 dark:text-rose-300'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Chat History List */}
        <div className="flex-1 overflow-y-auto p-2.5">
          <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Recent Sessions ({chats.length})
          </div>
          {chats.length === 0 ? (
            <p className="px-2 py-4 text-xs text-slate-400">
              No saved chats yet. Ask a doubt or upload an answer sheet to start.
            </p>
          ) : (
            <div className="space-y-1">
              {chats.map((c) => {
                const isSelected = activeTab === 'chat' && c.id === activeChatId;
                return (
                  <div
                    key={c.id}
                    className={`group flex items-center justify-between gap-1 px-2.5 py-2 rounded-lg cursor-pointer transition ${
                      isSelected
                        ? 'bg-slate-200/90 dark:bg-slate-800/90 text-slate-900 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-900'
                    }`}
                    onClick={() => {
                      onSelectChat(c.id);
                      onSelectTab('chat');
                      onClose();
                    }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium truncate">{c.title || 'Study Session'}</div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {c.paperKey} · {c.messages?.length || 0} msgs
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteChat(c.id);
                      }}
                      className="opacity-60 group-hover:opacity-100 p-1 rounded hover:bg-rose-500/15 hover:text-rose-500 transition"
                      title="Delete chat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Examiner Engine Selector */}
        <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/50 dark:bg-slate-900/40">
          <div className="flex items-center justify-between mb-1.5">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <Cpu className="w-3.5 h-3.5 text-emerald-500" />
              AI Engine Mode
            </span>
            <button
              onClick={onToggleModelTier}
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition ${
                modelTier === 'deep'
                  ? 'bg-violet-500/15 border-violet-500/40 text-violet-600 dark:text-violet-300'
                  : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {modelTier === 'deep' ? 'Deep Pro' : 'Ultra Fast'}
            </button>
          </div>
          <p className="text-[10px] text-slate-400 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
            ICAI New Scheme 2024+ Verified
          </p>
        </div>
      </aside>
    </>
  );
}
