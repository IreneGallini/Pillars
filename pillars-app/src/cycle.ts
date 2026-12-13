/**
 * Pure cycle analytics. No React, no storage, no network.
 * Every number the app shows is computed here, on the device, from the user's own entries.
 *
 * Dates are 'YYYY-MM-DD' strings handled in UTC so daylight-saving shifts never move a day.
 */

export type Flow = 'spotting' | 'light' | 'medium' | 'heavy';
export type Mood = 'low' | 'okay' | 'good';
export type Energy = 'low' | 'ok' | 'high';
export type Symptom = 'cramps' | 'headache' | 'bloating' | 'tenderness';

export const SYMPTOMS: { key: Symptom; label: string }[] = [
  { key: 'cramps', label: 'Cramps' },
  { key: 'headache', label: 'Headache' },
  { key: 'bloating', label: 'Bloating' },
  { key: 'tenderness', label: 'Breast tenderness' },
];

export interface DayLog {
  date: string;
  flow?: Flow;
  symptoms: Symptom[];
  mood?: Mood;
  energy?: Energy;
}

export interface Settings {
  cycleLengthOverride?: number;
  periodLengthOverride?: number;
}

export interface AppData {
  version: 1;
  logs: Record<string, DayLog>;
  settings: Settings;
}

export const DEFAULT_CYCLE = 28;
export const DEFAULT_PERIOD = 5;

// ---------- date helpers ----------
const DAY = 86_400_000;
const toMs = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
const fromMs = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export const todayKey = (now = new Date()) =>
  fromMs(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
export const addDays = (key: string, n: number) => fromMs(toMs(key) + n * DAY);
export const diffDays = (from: string, to: string) => Math.round((toMs(to) - toMs(from)) / DAY);

// ---------- periods & cycles ----------
export interface Period {
  start: string;
  end: string;
  length: number;
}

/** Group bleeding days (spotting excluded) into periods. A single missed day doesn't split a period. */
export function getPeriods(logs: Record<string, DayLog>): Period[] {
  const days = Object.values(logs)
    .filter((l) => l.flow && l.flow !== 'spotting')
    .map((l) => l.date)
    .sort();
  const periods: Period[] = [];
  for (const d of days) {
    const last = periods[periods.length - 1];
    if (last && diffDays(last.end, d) <= 2) {
      last.end = d;
      last.length = diffDays(last.start, d) + 1;
    } else {
      periods.push({ start: d, end: d, length: 1 });
    }
  }
  return periods;
}

/** Days between consecutive period starts. Implausible gaps (missed logging) are dropped. */
export function getCycleLengths(periods: Period[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < periods.length; i++) {
    const len = diffDays(periods[i - 1].start, periods[i].start);
    if (len >= 15 && len <= 60) out.push(len);
  }
  return out;
}

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export interface CycleStats {
  periods: Period[];
  cycleLengths: number[]; // all cycles, oldest first
  recent: number[]; // the ones used for prediction (last ≤6)
  avgCycle: number;
  minCycle: number;
  maxCycle: number;
  avgPeriod: number;
  source: 'history' | 'override' | 'default';
}

export function getStats(data: AppData): CycleStats {
  const periods = getPeriods(data.logs);
  const cycleLengths = getCycleLengths(periods);
  const recent = cycleLengths.slice(-6);
  const { cycleLengthOverride, periodLengthOverride } = data.settings;

  let avgCycle = DEFAULT_CYCLE;
  let source: CycleStats['source'] = 'default';
  if (cycleLengthOverride) {
    avgCycle = cycleLengthOverride;
    source = 'override';
  } else if (recent.length >= 1) {
    avgCycle = Math.round(mean(recent));
    source = 'history';
  }

  const completed = periods.slice(0, -1); // the latest period may still be ongoing
  const avgPeriod =
    periodLengthOverride ??
    (completed.length ? Math.round(mean(completed.slice(-6).map((p) => p.length))) : DEFAULT_PERIOD);

  return {
    periods,
    cycleLengths,
    recent,
    avgCycle,
    minCycle: recent.length ? Math.min(...recent) : avgCycle,
    maxCycle: recent.length ? Math.max(...recent) : avgCycle,
    avgPeriod,
    source,
  };
}

// ---------- prediction ----------
export interface Prediction {
  lastStart: string;
  cycleDay: number; // 1 = first day of the last period
  nextStart: string; // best single estimate
  windowStart: string;
  windowEnd: string;
  daysUntil: number; // negative = late
  ovulation: string; // estimate: nextStart - 14
}

export function predict(data: AppData, today: string, stats = getStats(data)): Prediction | null {
  const last = stats.periods[stats.periods.length - 1];
  if (!last) return null;
  const nextStart = addDays(last.start, stats.avgCycle);
  // Irregular history → wider window. Never narrower than ±1 day nor wider than ±3.
  const spread =
    stats.source === 'history'
      ? Math.min(3, Math.max(1, Math.ceil((stats.maxCycle - stats.minCycle) / 2)))
      : 2;
  return {
    lastStart: last.start,
    cycleDay: diffDays(last.start, today) + 1,
    nextStart,
    windowStart: addDays(nextStart, -spread),
    windowEnd: addDays(nextStart, spread),
    daysUntil: diffDays(today, nextStart),
    ovulation: addDays(nextStart, -14),
  };
}

// ---------- phases ----------
export type Phase = 'menstrual' | 'follicular' | 'ovulatory' | 'luteal';

export const PHASES: { key: Phase; label: string; blurb: string }[] = [
  { key: 'menstrual', label: 'Menstrual', blurb: 'Bleeding. Estrogen and progesterone are at their lowest.' },
  { key: 'follicular', label: 'Follicular', blurb: 'Estrogen rises as a follicle matures. Energy often climbs.' },
  { key: 'ovulatory', label: 'Ovulatory', blurb: 'An LH surge releases an egg (estimated ~14 days before the next period).' },
  { key: 'luteal', label: 'Luteal', blurb: 'Progesterone dominates. PMS symptoms are most common late in this phase.' },
];

/**
 * Estimated phase for any date, using the actual next period start when known,
 * otherwise the predicted one. Returns null before the first logged period.
 */
export function phaseFor(date: string, stats: CycleStats): Phase | null {
  const { periods, avgCycle, avgPeriod } = stats;
  let idx = -1;
  for (let i = 0; i < periods.length; i++) if (periods[i].start <= date) idx = i;
  if (idx === -1) return null;
  const p = periods[idx];
  const isLatest = idx === periods.length - 1;
  const periodEnd = isLatest && p.end === p.start ? addDays(p.start, avgPeriod - 1) : p.end;
  if (date <= periodEnd) return 'menstrual';

  const nextStart = periods[idx + 1]?.start ?? addDays(p.start, avgCycle);
  const ovulation = addDays(nextStart, -14);
  const d = diffDays(ovulation, date);
  if (Math.abs(d) <= 1) return 'ovulatory';
  return d < 0 ? 'follicular' : 'luteal';
}

/** Share of logged days in each phase on which each symptom was reported. */
export function symptomsByPhase(data: AppData, stats = getStats(data)) {
  const counts: Record<Phase, { days: number } & Record<Symptom, number>> = {} as any;
  for (const ph of PHASES) counts[ph.key] = { days: 0, cramps: 0, headache: 0, bloating: 0, tenderness: 0 };
  for (const log of Object.values(data.logs)) {
    const ph = phaseFor(log.date, stats);
    if (!ph) continue;
    counts[ph].days++;
    for (const s of log.symptoms) counts[ph][s]++;
  }
  return counts;
}
