import { App as NativeApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Celebration as CelebrationContent } from './domain/celebrate';
import type { Session } from './domain/types';
import { onReminderTap, syncReminders } from './native/notifications';
import { useStore, type SessionDraft } from './store/store';
import { Celebration } from './ui/Celebration';
import { HistoryScreen } from './ui/HistoryScreen';
import { ChartIcon, GearIcon, HomeIcon, ListIcon, PlusIcon } from './ui/icons';
import { ProgressScreen } from './ui/ProgressScreen';
import { SessionSheet } from './ui/SessionSheet';
import { SettingsScreen } from './ui/SettingsScreen';
import { TodayScreen } from './ui/TodayScreen';

type Tab = 'today' | 'progress' | 'history' | 'settings';

/** The sheet is closed, open for a new session, or open on an existing one. */
type Sheet = null | { editing?: Session };

const TABS: { id: Tab; label: string; icon: typeof HomeIcon }[] = [
  { id: 'today', label: 'Aujourd’hui', icon: HomeIcon },
  { id: 'progress', label: 'Progrès', icon: ChartIcon },
  { id: 'history', label: 'Historique', icon: ListIcon },
  { id: 'settings', label: 'Réglages', icon: GearIcon },
];

/** The current time, refreshed every minute and when the app comes back to the front. */
function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return now;
}

export function App() {
  const loaded = useStore((store) => store.data !== null);
  const [tab, setTab] = useState<Tab>('today');
  const [sheet, setSheet] = useState<Sheet>(null);
  const [celebration, setCelebration] = useState<CelebrationContent | null>(null);
  const now = useNow();

  useEffect(() => {
    void useStore.getState().load();
  }, []);

  // Coming back to the app on a new day shifts the planning horizon.
  useEffect(() => {
    const data = useStore.getState().data;
    if (data) void syncReminders(data, now).catch(() => {});
  }, [now]);

  // A tap on a reminder is a confession: go straight to logging the session.
  useEffect(
    () =>
      onReminderTap(() => {
        setTab('today');
        setCelebration(null);
        setSheet({});
      }),
    [],
  );

  // Android back button: close what is open, then go home, then leave the app.
  const back = useRef(() => {});
  useEffect(() => {
    back.current = () => {
      if (celebration) setCelebration(null);
      else if (sheet) setSheet(null);
      else if (tab !== 'today') setTab('today');
      else void NativeApp.minimizeApp();
    };
  });
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const listener = NativeApp.addListener('backButton', () => back.current());
    return () => {
      void listener.then((handle) => handle.remove());
    };
  }, []);

  const submit = useCallback(
    (draft: SessionDraft) => {
      const store = useStore.getState();
      const editing = sheet?.editing;
      setSheet(null);
      if (editing) store.updateSession(editing.id, draft);
      else setCelebration(store.addSession(draft));
    },
    [sheet],
  );

  if (!loaded) return <div className="loading" aria-busy="true" />;

  const overlay = sheet !== null || celebration !== null;

  return (
    <>
      <main className="app" inert={overlay}>
        {tab === 'today' && (
          <TodayScreen
            now={now}
            onAdd={() => setSheet({})}
            onEdit={(editing) => setSheet({ editing })}
          />
        )}
        {tab === 'progress' && <ProgressScreen now={now} />}
        {tab === 'history' && (
          <HistoryScreen now={now} onEdit={(editing) => setSheet({ editing })} />
        )}
        {tab === 'settings' && <SettingsScreen />}
      </main>

      <nav className="tabbar" aria-label="Navigation principale" inert={overlay}>
        {TABS.slice(0, 2).map((item) => (
          <TabButton key={item.id} item={item} active={tab === item.id} onSelect={setTab} />
        ))}
        <button
          type="button"
          className="tab-add"
          onClick={() => setSheet({})}
          aria-label="Enregistrer une séance"
        >
          <PlusIcon />
        </button>
        {TABS.slice(2).map((item) => (
          <TabButton key={item.id} item={item} active={tab === item.id} onSelect={setTab} />
        ))}
      </nav>

      {sheet && (
        <SessionSheet
          key={sheet.editing?.id ?? 'new'}
          editing={sheet.editing}
          now={now}
          onClose={() => setSheet(null)}
          onSubmit={submit}
        />
      )}
      {celebration && (
        <Celebration celebration={celebration} onClose={() => setCelebration(null)} />
      )}
    </>
  );
}

interface TabButtonProps {
  item: (typeof TABS)[number];
  active: boolean;
  onSelect: (tab: Tab) => void;
}

function TabButton({ item, active, onSelect }: TabButtonProps) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      className={active ? 'tab tab-active' : 'tab'}
      aria-current={active ? 'page' : undefined}
      onClick={() => onSelect(item.id)}
    >
      <Icon />
      <span>{item.label}</span>
    </button>
  );
}
