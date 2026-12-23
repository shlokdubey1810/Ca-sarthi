import React from 'react';
import { X, RefreshCw, ExternalLink, Bell, ShieldCheck } from 'lucide-react';

export default function NoticesDrawer({ open, onClose, notices, loading, lastFetched, onRefresh }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-sm" />

      <div className="relative z-10 w-full max-w-md h-full bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-500" />
              Official ICAI Notices & Portals
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {lastFetched
                ? `Synced ${new Date(lastFetched).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`
                : 'Live announcements from icai.org'}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={onRefresh}
              disabled={loading}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Refresh live notices"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-emerald-500' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notices.map((n) => (
            <a
              key={n.id}
              href={n.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`block p-3.5 rounded-xl border transition hover:border-emerald-500/50 ${
                n.isPinned
                  ? 'border-emerald-500/30 bg-emerald-500/5'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                  {n.category}
                </span>
                <span className="text-[10px] text-slate-400">{n.date}</span>
              </div>
              <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug flex items-start justify-between gap-2">
                <span>{n.title}</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              </div>
              {n.summary && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{n.summary}</p>
              )}
            </a>
          ))}
        </div>

        <div className="p-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          Always cross-verify exam dates & centres with your official ICAI Admit Card.
        </div>
      </div>
    </div>
  );
}
