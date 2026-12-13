import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { AppData, DayLog, Settings, getStats, predict, todayKey } from './cycle';
import { makeSeedData } from './seed';
import * as storage from './storage';

const EMPTY: AppData = { version: 1, logs: {}, settings: {} };

function useAppState() {
  const [data, setData] = useState<AppData | null>(null);
  const today = todayKey();

  useEffect(() => {
    // First launch → load the demo user so there is something to look at.
    storage.load().then((d) => {
      const initial = d ?? makeSeedData();
      if (!d) storage.save(initial);
      setData(initial);
    });
  }, []);

  const update = (next: AppData) => {
    setData(next);
    storage.save(next);
  };

  const current = data ?? EMPTY;
  const stats = useMemo(() => getStats(current), [current]);
  const prediction = useMemo(() => predict(current, today, stats), [current, today, stats]);

  return {
    ready: data !== null,
    data: current,
    today,
    stats,
    prediction,
    setLog(log: DayLog) {
      const logs = { ...current.logs };
      const empty = !log.flow && !log.mood && !log.energy && log.symptoms.length === 0;
      if (empty) delete logs[log.date];
      else logs[log.date] = log;
      update({ ...current, logs });
    },
    setSettings(settings: Settings) {
      update({ ...current, settings });
    },
    loadDemo() {
      update(makeSeedData());
    },
    async wipe() {
      await storage.clear();
      setData(EMPTY);
      storage.save(EMPTY); // keep it empty on relaunch instead of re-seeding
    },
  };
}

type Store = ReturnType<typeof useAppState>;
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const store = useAppState();
  return <Ctx.Provider value={store}>{store.ready ? children : null}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
