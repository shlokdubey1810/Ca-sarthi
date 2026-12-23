import React, { useEffect, useState } from 'react';
import { storage } from './utils/storage';
import { caApi } from './utils/api';
import TopExamBar from './components/TopExamBar';
import Sidebar from './components/Sidebar';
import ChatWorkspace from './components/ChatWorkspace';
import TestArena from './components/TestArena';
import RevisionVault from './components/RevisionVault';
import MistakeNotebook from './components/MistakeNotebook';
import RevisionPlanner from './components/RevisionPlanner';
import NoticesDrawer from './components/NoticesDrawer';
import SettingsModal from './components/SettingsModal';

function createBlankChat(paperKey = 'Paper 2') {
  return {
    id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: 'New Study Session',
    paperKey,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    messages: [],
  };
}

export default function App() {
  const [settings, setSettings] = useState(() => storage.getSettings());
  const [schedule, setSchedule] = useState(() => storage.getSchedule());
  const [chats, setChats] = useState(() => {
    const saved = storage.getChats();
    return saved.length > 0 ? saved : [createBlankChat('Paper 2')];
  });
  const [activeChatId, setActiveChatId] = useState(() => {
    const saved = storage.getChats();
    return saved[0]?.id || null;
  });
  const [stickies, setStickies] = useState(() => storage.getStickies());
  const [mistakes, setMistakes] = useState(() => storage.getMistakes());
  const [plannerProgress, setPlannerProgress] = useState(() => storage.getPlannerProgress());
  const [testHistory, setTestHistory] = useState(() => storage.getTestHistory());

  const [activeTab, setActiveTab] = useState('chat');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [noticesOpen, setNoticesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [notices, setNotices] = useState([]);
  const [noticesLoading, setNoticesLoading] = useState(false);
  const [noticesFetchedAt, setNoticesFetchedAt] = useState(null);
  const [pendingEvalQuestion, setPendingEvalQuestion] = useState(null);
  const [pendingAutoPrompt, setPendingAutoPrompt] = useState(null);

  // Sync dark/light class
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [settings.theme]);

  // Ensure activeChatId points to a valid chat
  useEffect(() => {
    if (!activeChatId || !chats.some((c) => c.id === activeChatId)) {
      setActiveChatId(chats[0]?.id || null);
    }
  }, [chats, activeChatId]);

  // Fetch Official ICAI Notices on load
  const loadNotices = async () => {
    setNoticesLoading(true);
    try {
      const data = await caApi.fetchNotices();
      setNotices(data.notices || []);
      setNoticesFetchedAt(data.fetchedAt || new Date().toISOString());
    } catch {
      setNotices([
        {
          id: 'fallback-1',
          title: 'ICAI Examination Announcements Portal',
          category: 'Exam Dept',
          date: 'Official',
          url: 'https://www.icai.org/category/examination',
          summary: 'Check latest CA Foundation exam announcements directly on icai.org.',
          isPinned: true,
        },
        {
          id: 'fallback-2',
          title: 'ICAI BoS Knowledge Portal (RTP, MTP & Study Material)',
          category: 'BoS Academic',
          date: 'Official',
          url: 'https://boslive.icai.org/',
          summary: 'Official New Scheme Modules, RTPs & Mock Test Papers.',
          isPinned: true,
        },
      ]);
    } finally {
      setNoticesLoading(false);
    }
  };

  useEffect(() => {
    loadNotices();
  }, []);

  const persistChats = (next) => {
    setChats(next);
    storage.saveChats(next);
  };

  const handleUpdateChat = (updated) => {
    const next = chats.map((c) => (c.id === updated.id ? updated : c));
    persistChats(next);
  };

  const handleNewChat = (paperKey = 'Paper 2') => {
    const fresh = createBlankChat(paperKey);
    const next = [fresh, ...chats];
    persistChats(next);
    setActiveChatId(fresh.id);
    return fresh;
  };

  const handleDeleteChat = (id) => {
    const remaining = chats.filter((c) => c.id !== id);
    if (remaining.length === 0) {
      const fresh = createBlankChat();
      persistChats([fresh]);
      setActiveChatId(fresh.id);
    } else {
      persistChats(remaining);
      if (activeChatId === id) setActiveChatId(remaining[0].id);
    }
  };

  const handleAddSticky = (item) => {
    const next = [{ id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, ...item }, ...stickies];
    setStickies(next);
    storage.saveStickies(next);
  };

  const handleDeleteSticky = (id) => {
    const next = stickies.filter((s) => s.id !== id);
    setStickies(next);
    storage.saveStickies(next);
  };

  const handleSaveMistake = (item) => {
    const next = [
      { id: `mk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, mastered: false, createdAt: Date.now(), ...item },
      ...mistakes,
    ];
    setMistakes(next);
    storage.saveMistakes(next);
  };

  const handleToggleMastered = (id) => {
    const next = mistakes.map((m) => (m.id === id ? { ...m, mastered: !m.mastered } : m));
    setMistakes(next);
    storage.saveMistakes(next);
  };

  const handleDeleteMistake = (id) => {
    const next = mistakes.filter((m) => m.id !== id);
    setMistakes(next);
    storage.saveMistakes(next);
  };

  const handleTogglePlanner = (id) => {
    const next = { ...plannerProgress, [id]: !plannerProgress[id] };
    setPlannerProgress(next);
    storage.savePlannerProgress(next);
  };

  const handleSaveTestHistory = (entry) => {
    const next = [entry, ...testHistory].slice(0, 30);
    setTestHistory(next);
    storage.saveTestHistory(next);
  };

  const handleSaveSettings = (next) => {
    setSettings(next);
    storage.saveSettings(next);
  };

  const handleSaveSchedule = (next) => {
    setSchedule(next);
    storage.saveSchedule(next);
  };

  const jumpToChatWithPrompt = (paperKey, promptText) => {
    handleNewChat(paperKey);
    setPendingAutoPrompt({ paper: paperKey, text: promptText });
    setActiveTab('chat');
  };

  const activeChat = chats.find((c) => c.id === activeChatId) || chats[0];

  return (
    <div className="h-full flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      <TopExamBar
        schedule={schedule}
        noticesCount={notices.length}
        theme={settings.theme}
        onToggleTheme={() =>
          handleSaveSettings({ ...settings, theme: settings.theme === 'dark' ? 'light' : 'dark' })
        }
        onOpenSidebar={() => setSidebarOpen(true)}
        onOpenNotices={() => setNoticesOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          chats={chats}
          activeChatId={activeChat?.id}
          onNewChat={() => handleNewChat(activeChat?.paperKey || 'Paper 2')}
          onSelectChat={setActiveChatId}
          onDeleteChat={handleDeleteChat}
          mistakesCount={mistakes.filter((m) => !m.mastered).length}
          stickiesCount={stickies.length}
          modelTier={settings.modelTier}
          onToggleModelTier={() =>
            handleSaveSettings({
              ...settings,
              modelTier: settings.modelTier === 'deep' ? 'balanced' : 'deep',
            })
          }
        />

        <main className="flex-1 min-w-0 h-full overflow-hidden">
          {activeTab === 'chat' && activeChat && (
            <ChatWorkspace
              chat={activeChat}
              onUpdateChat={handleUpdateChat}
              settings={settings}
              onPinSticky={handleAddSticky}
              onSaveMistake={handleSaveMistake}
              onOpenSettings={() => setSettingsOpen(true)}
              pendingEvalQuestion={pendingEvalQuestion}
              onClearPendingEval={() => setPendingEvalQuestion(null)}
              pendingAutoPrompt={pendingAutoPrompt}
              onClearPendingAutoPrompt={() => setPendingAutoPrompt(null)}
            />
          )}

          {activeTab === 'tests' && (
            <TestArena
              settings={settings}
              testHistory={testHistory}
              onSaveTestHistory={handleSaveTestHistory}
              onSaveMistake={handleSaveMistake}
              onOpenSettings={() => setSettingsOpen(true)}
              onSendToExaminer={(payload) => {
                handleNewChat(payload.paper || 'Paper 2');
                setPendingEvalQuestion(payload);
                setActiveTab('chat');
              }}
            />
          )}

          {activeTab === 'vault' && (
            <RevisionVault
              stickies={stickies}
              onAddSticky={handleAddSticky}
              onDeleteSticky={handleDeleteSticky}
              onAskInChat={jumpToChatWithPrompt}
            />
          )}

          {activeTab === 'mistakes' && (
            <MistakeNotebook
              mistakes={mistakes}
              onToggleMastered={handleToggleMastered}
              onDeleteMistake={handleDeleteMistake}
              onPracticeTopic={jumpToChatWithPrompt}
            />
          )}

          {activeTab === 'planner' && (
            <RevisionPlanner
              progress={plannerProgress}
              onToggleItem={handleTogglePlanner}
              onAskChapter={jumpToChatWithPrompt}
            />
          )}
        </main>
      </div>

      <NoticesDrawer
        open={noticesOpen}
        onClose={() => setNoticesOpen(false)}
        notices={notices}
        loading={noticesLoading}
        lastFetched={noticesFetchedAt}
        onRefresh={loadNotices}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSaveSettings={handleSaveSettings}
        schedule={schedule}
        onSaveSchedule={handleSaveSchedule}
        onDataImported={() => {
          setChats(storage.getChats());
          setStickies(storage.getStickies());
          setMistakes(storage.getMistakes());
          setSchedule(storage.getSchedule());
          setPlannerProgress(storage.getPlannerProgress());
          setTestHistory(storage.getTestHistory());
        }}
      />
    </div>
  );
}
