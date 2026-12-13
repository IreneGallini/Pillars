import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from './theme';

export const fmt = (key: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) =>
  new Date(key + 'T12:00:00Z').toLocaleDateString('en-GB', { ...opts, timeZone: 'UTC' });

export function Screen({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }}>{children}</ScrollView>
    </SafeAreaView>
  );
}

export const H1 = ({ children }: { children: ReactNode }) => <Text style={s.h1}>{children}</Text>;
export const Label = ({ children, color = C.muted }: { children: ReactNode; color?: string }) => (
  <Text style={[s.label, { color }]}>{children}</Text>
);
export const P = ({ children, style }: { children: ReactNode; style?: TextStyle }) => (
  <Text style={[s.p, style]}>{children}</Text>
);

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Chip({
  label,
  active,
  onPress,
  color = C.ink,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
  color?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[s.chip, active && { backgroundColor: color, borderColor: color }]}>
      <Text style={[s.chipText, active && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

export function Button({
  label,
  onPress,
  kind = 'primary',
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'danger';
}) {
  const bg = kind === 'primary' ? C.ink : kind === 'danger' ? '#fff' : C.card;
  const fg = kind === 'primary' ? '#fff' : kind === 'danger' ? C.period : C.ink;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [s.button, { backgroundColor: bg, opacity: pressed ? 0.7 : 1 }]}>
      <Text style={[s.buttonText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  h1: { fontSize: 34, fontWeight: '800', color: C.ink, letterSpacing: -0.5 },
  label: { fontSize: 13, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  p: { fontSize: 15, lineHeight: 21, color: C.ink },
  card: { backgroundColor: C.card, borderRadius: 22, padding: 18, gap: 10, borderWidth: 1, borderColor: C.border },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: '#fff',
  },
  chipText: { fontSize: 15, color: C.ink, fontWeight: '500' },
  button: { paddingVertical: 14, borderRadius: 14, alignItems: 'center', borderWidth: 1, borderColor: C.border },
  buttonText: { fontSize: 16, fontWeight: '600' },
});

/** '27–31 Dec', or '29 Dec – 2 Jan' across months. */
export const fmtRange = (a: string, b: string) =>
  a.slice(0, 7) === b.slice(0, 7) ? `${Number(a.slice(8))}–${fmt(b)}` : `${fmt(a)} – ${fmt(b)}`;
