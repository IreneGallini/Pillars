import { Stack, router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { DayLog, Energy, Flow, Mood, SYMPTOMS, Symptom } from '@/src/cycle';
import { useStore } from '@/src/store';
import { C } from '@/src/theme';
import { Button, Chip, Label, Screen, fmt } from '@/src/ui';

const FLOWS: Flow[] = ['spotting', 'light', 'medium', 'heavy'];
const MOODS: Mood[] = ['low', 'okay', 'good'];
const ENERGY: Energy[] = ['low', 'ok', 'high'];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

function Row({ children }: { children: React.ReactNode }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>;
}

export default function LogDay() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const { data, setLog } = useStore();
  const log: DayLog = data.logs[date] ?? { date, symptoms: [] };

  // Every tap saves immediately: no "save" step to forget.
  const set = (patch: Partial<DayLog>) => setLog({ ...log, ...patch });
  const toggle = <K extends 'flow' | 'mood' | 'energy'>(k: K, v: DayLog[K]) => set({ [k]: log[k] === v ? undefined : v });
  const toggleSymptom = (s: Symptom) =>
    set({ symptoms: log.symptoms.includes(s) ? log.symptoms.filter((x) => x !== s) : [...log.symptoms, s] });

  return (
    <Screen>
      <Stack.Screen options={{ title: fmt(date, { weekday: 'short', day: 'numeric', month: 'long' }) }} />
      <Label color={C.period}>Bleeding</Label>
      <Row>
        {FLOWS.map((f) => (
          <Chip key={f} label={cap(f)} active={log.flow === f} color={C.period} onPress={() => toggle('flow', f)} />
        ))}
      </Row>
      <Label>Symptoms</Label>
      <Row>
        {SYMPTOMS.map((s) => (
          <Chip key={s.key} label={s.label} active={log.symptoms.includes(s.key)} onPress={() => toggleSymptom(s.key)} />
        ))}
      </Row>
      <Label>Mood</Label>
      <Row>
        {MOODS.map((v) => (
          <Chip key={v} label={cap(v)} active={log.mood === v} color={C.luteal} onPress={() => toggle('mood', v)} />
        ))}
      </Row>
      <Label>Energy</Label>
      <Row>
        {ENERGY.map((v) => (
          <Chip key={v} label={cap(v)} active={log.energy === v} color={C.follicular} onPress={() => toggle('energy', v)} />
        ))}
      </Row>
      <View style={{ height: 8 }} />
      <Button label="Done" onPress={() => router.back()} />
    </Screen>
  );
}
