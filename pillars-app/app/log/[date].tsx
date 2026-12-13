import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { DayLog, Energy, Flow, Mood, SYMPTOMS, Symptom } from '@/src/cycle';
import { useStore } from '@/src/store';
import { C } from '@/src/theme';
import { Button, Chip, Screen, T, fmt } from '@/src/ui';

const FLOWS: { key: Flow; label: string; drops: [number, number, number][] }[] = [
  // each drop: [x, y, scale] inside a 60×60 box
  { key: 'spotting', label: 'Spotting', drops: [[22, 22, 0.32], [36, 30, 0.28], [26, 40, 0.3]] },
  { key: 'light', label: 'Light flow', drops: [[30, 30, 0.55]] },
  { key: 'medium', label: 'Medium flow', drops: [[30, 30, 0.85]] },
  { key: 'heavy', label: 'Heavy flow', drops: [[22, 32, 0.8], [40, 26, 0.6], [38, 44, 0.45]] },
];
const MOODS: { key: Mood; label: string }[] = [{ key: 'low', label: 'Low' }, { key: 'okay', label: 'Okay' }, { key: 'good', label: 'Good' }];
const ENERGY: { key: Energy; label: string }[] = [{ key: 'low', label: 'Low' }, { key: 'ok', label: 'Okay' }, { key: 'high', label: 'High' }];

/** A drop centred at (x, y), ~24pt tall at scale 1. */
const drop = (x: number, y: number, s: number) =>
  `M ${x} ${y - 13 * s} C ${x + 7 * s} ${y - 3 * s} ${x + 10 * s} ${y + 2 * s} ${x + 10 * s} ${y + 5 * s} A ${10 * s} ${10 * s} 0 1 1 ${x - 10 * s} ${y + 5 * s} C ${x - 10 * s} ${y + 2 * s} ${x - 7 * s} ${y - 3 * s} ${x} ${y - 13 * s} Z`;

function FlowButton({ f, active, onPress }: { f: (typeof FLOWS)[number]; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: active }} accessibilityLabel={f.label} style={{ alignItems: 'center', gap: 8, width: '25%' }}>
      <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: '#ECE9F4', borderWidth: active ? 3.5 : 0, borderColor: C.primary, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={60} height={60}>
          {f.drops.map(([x, y, s], i) => (
            <Path key={i} d={drop(x, y, s)} fill={C.red} stroke="#7A1418" strokeWidth={1.2} />
          ))}
        </Svg>
      </View>
      <T style={{ fontSize: 14, fontWeight: active ? '700' : '400', color: C.primary, textAlign: 'center' }}>{f.label}</T>
    </Pressable>
  );
}

const SectionTitle = ({ children, dot }: { children: string; dot?: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
    {dot && <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: dot }} />}
    <T style={{ fontSize: 20, fontWeight: '600', color: C.primary }}>{children}</T>
  </View>
);
const Row = ({ children }: { children: React.ReactNode }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{children}</View>;

export default function LogDay() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const { data, setLog } = useStore();
  const log: DayLog = data.logs[date] ?? { date, symptoms: [] };
  const count = (log.flow ? 1 : 0) + log.symptoms.length + (log.mood ? 1 : 0) + (log.energy ? 1 : 0);

  // Every tap saves immediately: no "save" step to forget.
  const set = (patch: Partial<DayLog>) => setLog({ ...log, ...patch });
  const toggle = <K extends 'flow' | 'mood' | 'energy'>(k: K, v: DayLog[K]) => set({ [k]: log[k] === v ? undefined : v });
  const toggleSymptom = (s: Symptom) => set({ symptoms: log.symptoms.includes(s) ? log.symptoms.filter((x) => x !== s) : [...log.symptoms, s] });

  return (
    <Screen>
      <Stack.Screen options={{ title: fmt(date, { weekday: 'short', day: 'numeric', month: 'long' }) }} />
      <SectionTitle dot={C.red}>Bleeding</SectionTitle>
      <View style={{ flexDirection: 'row' }}>
        {FLOWS.map((f) => <FlowButton key={f.key} f={f} active={log.flow === f.key} onPress={() => toggle('flow', f.key)} />)}
      </View>

      <SectionTitle>Symptoms</SectionTitle>
      <Row>
        {SYMPTOMS.map((s) => <Chip key={s.key} label={s.label} active={log.symptoms.includes(s.key)} onPress={() => toggleSymptom(s.key)} />)}
      </Row>

      <SectionTitle>Mood</SectionTitle>
      <Row>
        {MOODS.map((v) => <Chip key={v.key} label={v.label} active={log.mood === v.key} onPress={() => toggle('mood', v.key)} />)}
      </Row>

      <SectionTitle>Energy</SectionTitle>
      <Row>
        {ENERGY.map((v) => <Chip key={v.key} label={v.label} active={log.energy === v.key} onPress={() => toggle('energy', v.key)} />)}
      </Row>

      <View style={{ height: 4 }} />
      <Button label={count ? `Done tracking (${count})` : 'Done'} onPress={() => router.back()} />
    </Screen>
  );
}
