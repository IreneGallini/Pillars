/**
 * Fake history for one demo user: 7 periods (6 complete cycles) ending mid-cycle today.
 * A seeded PRNG keeps the demo the same on every run.
 */
import { AppData, DayLog, Flow, Symptom, addDays, todayKey } from './cycle';

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CYCLES = [28, 27, 30, 26, 29, 28]; // varied but regular
const PERIODS = [5, 4, 6, 5, 5, 4, 5];
const FLOW_BY_DAY: Flow[] = ['medium', 'heavy', 'medium', 'light', 'light', 'spotting'];

export function makeSeedData(today = todayKey()): AppData {
  const rand = mulberry32(42);
  const chance = (p: number) => rand() < p;
  const logs: Record<string, DayLog> = {};

  const lastStart = addDays(today, -12); // today ≈ cycle day 13
  const starts = [lastStart];
  for (let i = CYCLES.length - 1; i >= 0; i--) starts.unshift(addDays(starts[0], -CYCLES[i]));

  starts.forEach((start, ci) => {
    const len = ci < CYCLES.length ? CYCLES[ci] : 28; // current cycle: assume a typical length; logging stops at today
    for (let day = 0; day < len; day++) {
      const date = addDays(start, day);
      if (date > today) break;
      const toNext = len - day; // days until the next period
      const bleeding = day < PERIODS[ci];
      if (!bleeding && !chance(0.55)) continue; // people don't log every day

      const symptoms: Symptom[] = [];
      if (day < 2 && chance(0.75)) symptoms.push('cramps');
      if ((day < 2 || toNext <= 4) && chance(0.5)) symptoms.push('bloating');
      if (toNext <= 3 && chance(0.35)) symptoms.push('headache');
      if (toNext <= 7 && chance(0.45)) symptoms.push('tenderness');

      const log: DayLog = { date, symptoms };
      if (bleeding) log.flow = FLOW_BY_DAY[Math.min(day, FLOW_BY_DAY.length - 1)];
      log.mood = toNext <= 4 && chance(0.6) ? 'low' : day >= 8 && day <= 16 && chance(0.6) ? 'good' : 'okay';
      log.energy = day < 3 ? 'low' : day >= 9 && day <= 15 && chance(0.6) ? 'high' : 'ok';
      logs[date] = log;
    }
  });

  return { version: 1, logs, settings: {} };
}
