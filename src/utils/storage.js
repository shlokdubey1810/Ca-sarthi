import { DEFAULT_EXAM_SCHEDULE, PRELOADED_STICKY_NOTES } from '../data/caFoundationData';

const KEYS = {
  CHATS: 'ca_sarthi_chats_v1',
  STICKIES: 'ca_sarthi_stickies_v1',
  MISTAKES: 'ca_sarthi_mistakes_v1',
  SCHEDULE: 'ca_sarthi_schedule_v1',
  PLANNER: 'ca_sarthi_planner_v1',
  SETTINGS: 'ca_sarthi_settings_v1',
  TEST_HISTORY: 'ca_sarthi_tests_v1',
};

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Handle storage quota gracefully
  }
}

export const storage = {
  getChats: () => safeRead(KEYS.CHATS, []),
  saveChats: (chats) => safeWrite(KEYS.CHATS, chats),

  getStickies: () => {
    const existing = safeRead(KEYS.STICKIES, null);
    if (existing && Array.isArray(existing)) return existing;
    safeWrite(KEYS.STICKIES, PRELOADED_STICKY_NOTES);
    return PRELOADED_STICKY_NOTES;
  },
  saveStickies: (list) => safeWrite(KEYS.STICKIES, list),

  getMistakes: () => safeRead(KEYS.MISTAKES, []),
  saveMistakes: (list) => safeWrite(KEYS.MISTAKES, list),

  getSchedule: () => safeRead(KEYS.SCHEDULE, DEFAULT_EXAM_SCHEDULE),
  saveSchedule: (list) => safeWrite(KEYS.SCHEDULE, list),

  getPlannerProgress: () => safeRead(KEYS.PLANNER, {}),
  savePlannerProgress: (obj) => safeWrite(KEYS.PLANNER, obj),

  getTestHistory: () => safeRead(KEYS.TEST_HISTORY, []),
  saveTestHistory: (list) => safeWrite(KEYS.TEST_HISTORY, list),

  getSettings: () =>
    safeRead(KEYS.SETTINGS, {
      theme: 'dark',
      customApiKey: '',
      modelTier: 'balanced',
      autoEnhanceScan: true,
    }),
  saveSettings: (obj) => safeWrite(KEYS.SETTINGS, obj),

  exportAll: () => ({
    exportedAt: new Date().toISOString(),
    app: 'CA Sarthi',
    chats: storage.getChats(),
    stickies: storage.getStickies(),
    mistakes: storage.getMistakes(),
    schedule: storage.getSchedule(),
    planner: storage.getPlannerProgress(),
    testHistory: storage.getTestHistory(),
  }),

  importAll: (data) => {
    if (!data || typeof data !== 'object') throw new Error('Invalid backup file');
    if (Array.isArray(data.chats)) storage.saveChats(data.chats);
    if (Array.isArray(data.stickies)) storage.saveStickies(data.stickies);
    if (Array.isArray(data.mistakes)) storage.saveMistakes(data.mistakes);
    if (Array.isArray(data.schedule)) storage.saveSchedule(data.schedule);
    if (data.planner && typeof data.planner === 'object') storage.savePlannerProgress(data.planner);
    if (Array.isArray(data.testHistory)) storage.saveTestHistory(data.testHistory);
  },
};
