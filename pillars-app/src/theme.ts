/**
 * Visual identity, taken from ../visual/:
 *  - UI chrome (white, purple, mint, lilac rings, pill buttons) from the Euki tracking/calendar/analytics screens
 *  - phase + hormone colours from phases.webp
 * Every text pairing below was checked against WCAG AA (4.5:1); ratios are noted where they matter.
 */
export const C = {
  bg: '#FFFFFF',
  surface: '#F4F1FD', // lilac panel
  ink: '#241E3D', // 15.8:1 on white
  muted: '#625C7A', // 6.3:1 on white, 5.7:1 on surface
  primary: '#5A47B0', // Euki purple: 7.1:1 on white, white text on it 7.1:1
  primarySoft: '#E9E4FA',
  ring: '#B9AEEE', // decorative day-circle outline
  mint: '#A7F3C5', // ink on mint 12.3:1
  border: '#E6E1F6',
  // phases.webp shapes
  red: '#E3343B',
  redFill: '#D42A31', // white text on it 5.0:1 (calendar period days)
  pink: '#F3B4BE',
  orange: '#FF8D45',
  teal: '#9CDDCB',
  lavender: '#A3A3FB',
  starburst: '#5B8DEF',
};

export const F = {
  regular: 'Figtree_400Regular',
  medium: 'Figtree_500Medium',
  semibold: 'Figtree_600SemiBold',
  bold: 'Figtree_700Bold',
};

/** Phase colours for fills (wheel, calendar, table tints). */
export const PHASE_COLOR = {
  menstrual: C.red,
  follicular: C.pink,
  ovulatory: C.starburst,
  luteal: C.teal,
} as const;

/** Text-safe phase colours (all ≥5.9:1 on white). */
export const PHASE_TEXT = {
  menstrual: '#B0232A',
  follicular: '#A3355A',
  ovulatory: '#2F5BC0',
  luteal: '#1D705E',
} as const;

/** Hormone line colours, matching phases.webp. */
export const HORMONE_COLOR = {
  estrogen: '#3A6FC4',
  lh: '#F2C230',
  fsh: '#FFFFFF',
  progesterone: '#1FA37F',
} as const;
