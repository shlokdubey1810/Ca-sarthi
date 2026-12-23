import React, { useEffect, useState } from 'react';
import {
  Menu,
  CalendarClock,
  Bell,
  Settings,
  Sun,
  Moon,
  ChevronDown,
  ChevronUp,
  Edit3,
} from 'lucide-react';

function getTimeLeft(dateStr, timeStr = '14:00') {
  const target = new Date(`${dateStr}T${timeStr}:00`);
  const diff = target.getTime() - Date.now();
  if (Number.isNaN(diff)) return { passed: false, days: 0, hours: 0, label: 'Set Date' };
  if (diff <= 0) return { passed: true, days: 0, hours: 0, label: 'Exam Day / Done' };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  return { passed: false, days, hours, label: `${days}d ${hours}h left` };
}

function formatDateReadable(dateStr) {
  try {
    const d = new Date(`${dateStr}T00:00:00`);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export default function TopExamBar({
  schedule,
  noticesCount,
  theme,
  onToggleTheme,
  onOpenSidebar,
  onOpenNotices,
  onOpenSettings,
}) {
  const [tick, setTick] = useState(0);
  const [showSchedule, setShowSchedule] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(id);
  }, []);

  // Find next upcoming exam paper
  const upcoming =
    schedule.find((p) => !getTimeLeft(p.date, p.time).passed) || schedule[0];
  const countdown = upcoming ? getTimeLeft(upcoming.date, upcoming.time) : { label: 'Set Dates' };

  return (
    <header className="relative z-30 border-b border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
      <div className="flex items-center justify-between gap-2 px-3 py-2 md:px-4">
        {/* Left: Menu + Brand */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onOpenSidebar}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center shrink-0">
              <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">CA</span>
            </div>
            <div className="leading-tight truncate">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm md:text-base tracking-tight text-slate-900 dark:text-white">
                  CA Sarthi
                </span>
                <span className="hidden sm:inline-block text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                  ICAI New Scheme
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                CA Foundation Examiner & Study Desk
              </p>
            </div>
          </div>
        </div>

        {/* Center: Live Exam Countdown Pill */}
        {upcoming && (
          <button
            onClick={() => setShowSchedule((s) => !s)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/15 transition text-left"
          >
            <CalendarClock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-100 hidden md:inline">
                {upcoming.shortName} ({formatDateReadable(upcoming.date)})
              </span>
              <span className="font-semibold text-slate-800 dark:text-slate-100 md:hidden">
                {upcoming.paperKey} ({formatDateReadable(upcoming.date).split(',')[0]})
              </span>
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-600 text-white font-bold text-[11px] whitespace-nowrap">
                {countdown.label}
              </span>
            </div>
            {showSchedule ? (
              <ChevronUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            )}
          </button>
        )}

        {/* Right: Official Notices + Theme + Settings */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onOpenNotices}
            className="relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
          >
            <Bell className="w-4 h-4 text-amber-500" />
            <span className="hidden sm:inline">ICAI Notices</span>
            {noticesCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                {noticesCount}
              </span>
            )}
          </button>

          <button
            onClick={onToggleTheme}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Toggle Dark / Light theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={onOpenSettings}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title="Settings & Exam Dates"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Expandable 4-Paper Exam Schedule Strip */}
      {showSchedule && (
        <div className="px-3 pb-3 pt-1 border-t border-slate-200/70 dark:border-slate-800/80 bg-slate-50/90 dark:bg-slate-900/90">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                CA Foundation Exam Timetable (All 4 Papers)
              </span>
              <button
                onClick={() => {
                  setShowSchedule(false);
                  onOpenSettings();
                }}
                className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                <Edit3 className="w-3 h-3" /> Edit Dates
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {schedule.map((item) => {
                const tl = getTimeLeft(item.date, item.time);
                return (
                  <div
                    key={item.paperKey}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {item.shortName}
                      </span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {item.type}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        {formatDateReadable(item.date)}
                      </span>
                      <span
                        className={`font-bold ${
                          tl.passed
                            ? 'text-slate-400'
                            : tl.days <= 5
                            ? 'text-rose-500'
                            : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {tl.label}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{item.duration}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
