import { SymbolView } from 'expo-symbols';
import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextProps, TextStyle, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C, F } from './theme';

export const fmt = (key: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) =>
  new Date(key + 'T12:00:00Z').toLocaleDateString('en-GB', { ...opts, timeZone: 'UTC' });

/** '27–31 Dec', or '29 Dec – 2 Jan' across months. */
export const fmtRange = (a: string, b: string) =>
  a.slice(0, 7) === b.slice(0, 7) ? `${Number(a.slice(8))}–${fmt(b)}` : `${fmt(a)} – ${fmt(b)}`;

/**
 * Text in Figtree. Custom fonts on iOS need one family per weight, so fontWeight is mapped to a family
 * (and removed, which avoids faux-bold on Android).
 */
export function T({ style, ...rest }: TextProps) {
  const flat = (StyleSheet.flatten(style) ?? {}) as TextStyle;
  const { fontWeight, ...others } = flat;
  const w = fontWeight === 'bold' ? 700 : Number(fontWeight) || 400;
  const fontFamily = w >= 700 ? F.bold : w >= 600 ? F.semibold : w >= 500 ? F.medium : F.regular;
  return <Text {...rest} style={[{ color: C.ink, fontSize: 17, fontFamily }, others]} />;
}

export function Screen({ children, title, subtitle }: { children: ReactNode; title?: string; subtitle?: string }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 48, gap: 20 }}>
        {(title || subtitle) && (
          <View style={{ gap: 2 }}>
            {subtitle && <T style={{ color: C.muted, fontSize: 15 }}>{subtitle}</T>}
            {title && <T style={s.title}>{title}</T>}
          </View>
        )}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export const Heading = ({ children, color = C.ink }: { children: ReactNode; color?: string }) => (
  <T style={[s.heading, { color }]}>{children}</T>
);
export const P = ({ children, style }: { children: ReactNode; style?: TextStyle }) => <T style={[s.p, style]}>{children}</T>;
export const Small = ({ children, style }: { children: ReactNode; style?: TextStyle }) => (
  <T style={[{ fontSize: 13, lineHeight: 18, color: C.muted }, style]}>{children}</T>
);

/** Soft lilac panel. Used sparingly: one level only, never nested. */
export function Panel({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.panel, style]}>{children}</View>;
}

export function Icon({ ios, android, size = 20, color = C.primary }: { ios: any; android: any; size?: number; color?: string }) {
  return <SymbolView name={{ ios, android, web: android }} size={size} tintColor={color} />;
}

/** Pill chip: lilac outline, purple text; selected = purple fill. */
export function Chip({ label, active, onPress, color = C.primary }: { label: string; active?: boolean; onPress: () => void; color?: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      style={({ pressed }) => [s.chip, active && { backgroundColor: color, borderColor: color }, pressed && { opacity: 0.7 }]}>
      <T style={{ fontSize: 16, fontWeight: '500', color: active ? '#fff' : C.primary }}>{label}</T>
    </Pressable>
  );
}

/** Euki-style pill button with an uppercase label. */
export function Button({ label, onPress, kind = 'primary' }: { label: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'danger' }) {
  const bg = kind === 'primary' ? C.primary : '#fff';
  const fg = kind === 'primary' ? '#fff' : kind === 'danger' ? '#B0232A' : C.primary;
  const border = kind === 'primary' ? C.primary : kind === 'danger' ? '#F0C9CB' : C.ring;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [s.button, { backgroundColor: bg, borderColor: border, opacity: pressed ? 0.75 : 1 }]}>
      <T style={{ fontSize: 15, fontWeight: '700', letterSpacing: 1, color: fg }}>{label.toUpperCase()}</T>
    </Pressable>
  );
}

export function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" style={{ alignSelf: 'center', paddingVertical: 12 }}>
      <T style={{ fontSize: 16, fontWeight: '600', color: C.primary, textDecorationLine: 'underline' }}>{label}</T>
    </Pressable>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 34, lineHeight: 40, fontWeight: '700', color: C.ink, letterSpacing: -0.5 },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '600' },
  p: { fontSize: 16, lineHeight: 23 },
  panel: { backgroundColor: C.surface, borderRadius: 24, padding: 18, gap: 10 },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: C.ring,
    backgroundColor: '#fff',
  },
  button: { minHeight: 52, borderRadius: 999, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, paddingHorizontal: 24 },
});
