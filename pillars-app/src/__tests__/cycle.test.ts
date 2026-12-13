/// <reference types="jest" />
import {
  AppData,
  DayLog,
  Flow,
  addDays,
  diffDays,
  getPeriods,
  getStats,
  phaseFor,
  predict,
} from '../cycle';
import { makeSeedData } from '../seed';

const data = (bleedDays: [string, Flow][], settings = {}): AppData => {
  const logs: Record<string, DayLog> = {};
  for (const [date, flow] of bleedDays) logs[date] = { date, flow, symptoms: [] };
  return { version: 1, logs, settings };
};
const period = (start: string, len: number): [string, Flow][] =>
  Array.from({ length: len }, (_, i) => [addDays(start, i), 'medium']);

describe('dates', () => {
  it('handles month/year boundaries and DST', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(diffDays('2026-03-01', '2026-03-31')).toBe(30); // spans US DST change
  });
});

describe('getPeriods', () => {
  it('groups consecutive days and bridges a single missed day', () => {
    const d = data([...period('2026-01-01', 2), ['2026-01-04', 'light'], ...period('2026-01-29', 4)]);
    expect(getPeriods(d.logs)).toEqual([
      { start: '2026-01-01', end: '2026-01-04', length: 4 },
      { start: '2026-01-29', end: '2026-02-01', length: 4 },
    ]);
  });
  it('ignores spotting', () => {
    expect(getPeriods(data([['2026-01-10', 'spotting']]).logs)).toEqual([]);
  });
});

describe('predict', () => {
  const d = data([...period('2026-01-01', 5), ...period('2026-01-29', 5), ...period('2026-02-28', 5)]);
  it('averages cycle lengths and builds a window from their spread', () => {
    const s = getStats(d);
    expect(s.cycleLengths).toEqual([28, 30]);
    expect(s.avgCycle).toBe(29);
    const p = predict(d, '2026-03-10')!;
    expect(p.nextStart).toBe('2026-03-29');
    expect(p.windowStart).toBe('2026-03-28');
    expect(p.windowEnd).toBe('2026-03-30');
    expect(p.cycleDay).toBe(11);
  });
  it('uses the manual override when set', () => {
    const p = predict({ ...d, settings: { cycleLengthOverride: 35 } }, '2026-03-10')!;
    expect(p.nextStart).toBe('2026-04-04');
  });
  it('falls back to 28 days with a single period, and returns null with none', () => {
    expect(predict(data(period('2026-01-01', 5)), '2026-01-05')!.nextStart).toBe('2026-01-29');
    expect(predict(data([]), '2026-01-05')).toBeNull();
  });
});

describe('phaseFor', () => {
  const d = data([...period('2026-01-01', 5), ...period('2026-01-29', 5)]);
  const s = getStats(d);
  it.each([
    ['2025-12-31', null],
    ['2026-01-03', 'menstrual'],
    ['2026-01-08', 'follicular'],
    ['2026-01-15', 'ovulatory'], // 29 Jan − 14
    ['2026-01-20', 'luteal'],
  ])('%s → %s', (date, phase) => expect(phaseFor(date, s)).toBe(phase));
});

describe('seed data', () => {
  it('produces 6 regular cycles and puts today mid-cycle', () => {
    const d = makeSeedData('2026-12-13');
    const s = getStats(d);
    expect(s.cycleLengths).toEqual([28, 27, 30, 26, 29, 28]);
    expect(predict(d, '2026-12-13')!.cycleDay).toBe(13);
  });
});

describe('seed symptoms follow the phases', () => {
  it('only logs breast tenderness in the luteal phase', () => {
    const d = makeSeedData('2026-12-13');
    const s = getStats(d);
    const phases = Object.values(d.logs)
      .filter((l) => l.symptoms.includes('tenderness'))
      .map((l) => phaseFor(l.date, s));
    expect(phases.length).toBeGreaterThan(0);
    expect(new Set(phases)).toEqual(new Set(['luteal']));
  });
});
