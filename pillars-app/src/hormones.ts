/**
 * Typical relative hormone levels (0–1) across one cycle. This is a textbook shape, not a measurement:
 * the app never measures hormones. The follicular phase stretches with the user's cycle length;
 * the luteal phase stays ~14 days, matching how ovulation is estimated in cycle.ts.
 */
export type Hormone = 'estrogen' | 'lh' | 'fsh' | 'progesterone';

export const HORMONES: { key: Hormone; label: string; short: string }[] = [
  { key: 'estrogen', label: 'Estrogen (estradiol)', short: 'Estrogen' },
  { key: 'lh', label: 'Luteinizing hormone (LH)', short: 'LH' },
  { key: 'fsh', label: 'Follicle-stimulating hormone (FSH)', short: 'FSH' },
  { key: 'progesterone', label: 'Progesterone', short: 'Progesterone' },
];

const g = (x: number, mu: number, s: number) => Math.exp(-((x - mu) ** 2) / (2 * s * s));

/** Cycle day of the estimated ovulation (14 days before the next period starts). */
export const ovulationDay = (cycleLength: number) => cycleLength - 13;

export function hormoneLevel(h: Hormone, day: number, cycleLength: number): number {
  const ov = ovulationDay(cycleLength);
  switch (h) {
    case 'estrogen': // main peak just before ovulation, smaller second rise mid-luteal
      return 0.1 + 0.72 * g(day, ov - 1.5, 1.8) + 0.36 * g(day, ov + 7, 3.2);
    case 'lh': // sharp surge that triggers ovulation
      return 0.06 + 0.94 * g(day, ov - 0.5, 0.75);
    case 'fsh': // small early rise recruits follicles, second bump alongside the LH surge
      return 0.16 + 0.16 * g(day, 3, 2.2) + 0.38 * g(day, ov - 0.5, 0.9);
    case 'progesterone': // made by the corpus luteum after ovulation
      return 0.03 + 0.82 * g(day, ov + 7, 2.9);
  }
}

/** Day (1-based) at which a hormone peaks within the cycle. */
export function peakDay(h: Hormone, cycleLength: number): number {
  let best = 1;
  for (let d = 1; d <= cycleLength; d += 0.25) {
    if (hormoneLevel(h, d, cycleLength) > hormoneLevel(h, best, cycleLength)) best = d;
  }
  return best;
}
