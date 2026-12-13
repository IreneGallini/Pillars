// Palette taken from the wireframes.
export const C = {
  bg: '#F2F1EC',
  card: '#FFFFFF',
  ink: '#1A221F',
  muted: '#5F6662',
  border: '#E4E2DA',
  period: '#B84A32',
  periodSoft: '#F5E1DB',
  follicular: '#6E9C7F',
  ovulatory: '#E2A93B',
  luteal: '#6B63A8',
  dark: '#1B2420',
};
export const PHASE_COLOR = {
  menstrual: C.period,
  follicular: C.follicular,
  ovulatory: C.ovulatory,
  luteal: C.luteal,
} as const;
