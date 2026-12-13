/// <reference types="jest" />
import { HORMONES, hormoneLevel, ovulationDay, peakDay } from '../hormones';

describe('hormone model', () => {
  it.each([28, 32])('peaks in the right order for a %i-day cycle', (L) => {
    const ov = ovulationDay(L);
    expect(peakDay('estrogen', L)).toBeLessThan(ov); // estrogen rises first
    expect(Math.abs(peakDay('lh', L) - ov)).toBeLessThanOrEqual(1); // LH surge at ovulation
    expect(peakDay('progesterone', L)).toBeGreaterThan(ov + 4); // progesterone after ovulation
  });
  it('keeps the luteal phase ~14 days when the cycle gets longer', () => {
    expect(32 - peakDay('progesterone', 32)).toBe(28 - peakDay('progesterone', 28));
  });
  it('stays within 0–1', () => {
    for (const { key } of HORMONES)
      for (let d = 1; d <= 35; d++) {
        const v = hormoneLevel(key, d, 35);
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
  });
});
