import React, { useState } from 'react';
import { X, Download, Upload, KeyRound, Calendar, Check } from 'lucide-react';
import { storage } from '../utils/storage';

export default function SettingsModal({
  open,
  onClose,
  settings,
  onSaveSettings,
  schedule,
  onSaveSchedule,
  onDataImported,
}) {
  const [localSettings, setLocalSettings] = useState(settings);
  const [localSchedule, setLocalSchedule] = useState(schedule);
  const [savedToast, setSavedToast] = useState(false);

  if (!open) return null;

  const handleSave = () => {
    onSaveSettings(localSettings);
    onSaveSchedule(localSchedule);
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      onClose();
    }, 650);
  };

  const handleExport = () => {
    const data = storage.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ca-sarthi-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        storage.importAll(parsed);
        onDataImported();
        alert('Backup restored successfully!');
      } catch {
        alert('Invalid CA Sarthi backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3">
      <div onClick={onClose} className="fixed inset-0 bg-black/65 backdrop-blur-sm" />

      <div className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            CA Sarthi Settings & Exam Dates
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Exam Dates Editor */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" /> Exam Dates (Editable Anytime)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {localSchedule.map((item, idx) => (
              <div
                key={item.paperKey}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
              >
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {item.shortName}
                </label>
                <input
                  type="date"
                  value={item.date}
                  onChange={(e) => {
                    const copy = [...localSchedule];
                    copy[idx] = { ...copy[idx], date: e.target.value };
                    setLocalSchedule(copy);
                  }}
                  className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
              </div>
            ))}
          </div>
        </div>

        {/* AI Engine & Optional Key */}
        <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5" /> AI Examiner Engine
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Model Speed vs Depth
            </label>
            <select
              value={localSettings.modelTier || 'balanced'}
              onChange={(e) => setLocalSettings({ ...localSettings, modelTier: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"
            >
              <option value="balanced">Ultra Fast (Gemini 2.5 Flash — Recommended)</option>
              <option value="deep">Deep Examiner Pro (Gemini 2.5 Pro with Flash fallback)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Optional Gemini API Key (Leave blank if set in Netlify Env Vars)
            </label>
            <input
              type="password"
              value={localSettings.customApiKey || ''}
              onChange={(e) => setLocalSettings({ ...localSettings, customApiKey: e.target.value })}
              placeholder="AIzaSy... (stored only in this browser)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-mono"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Best practice: Set <code className="text-emerald-500">GEMINI_API_KEY</code> once inside Netlify Site Settings → Environment Variables so no key is needed here.
            </p>
          </div>
        </div>

        {/* Backup & Restore */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Data Backup (Chats, Sticky Notes & Mistakes)
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Download className="w-3.5 h-3.5" /> Export Backup (.json)
            </button>
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Restore Backup
              <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
            </label>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold flex items-center justify-center gap-1.5"
        >
          {savedToast ? <Check className="w-4 h-4" /> : null}
          {savedToast ? 'Saved!' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
