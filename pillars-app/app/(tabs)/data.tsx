import { Alert, Pressable, Text, View } from 'react-native';
import { DEFAULT_CYCLE, DEFAULT_PERIOD, Settings } from '@/src/cycle';
import { exportData } from '@/src/export';
import { useStore } from '@/src/store';
import { C } from '@/src/theme';
import { Button, Card, H1, Label, P, Screen } from '@/src/ui';

function Stepper({ label, value, auto, onChange }: { label: string; value: number; auto: boolean; onChange: (v?: number) => void }) {
  const btn = (t: string, d: number) => (
    <Pressable onPress={() => onChange(value + d)} style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 20 }}>{t}</Text>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 16, color: C.ink }}>{label}</Text>
        <Pressable onPress={() => onChange(undefined)}>
          <Text style={{ color: auto ? C.follicular : C.muted, fontSize: 13 }}>{auto ? 'Auto from history ✓' : 'Manual · tap to use history'}</Text>
        </Pressable>
      </View>
      {btn('−', -1)}
      <Text style={{ fontSize: 18, fontWeight: '700', width: 32, textAlign: 'center' }}>{value}</Text>
      {btn('+', 1)}
    </View>
  );
}

export default function MyData() {
  const { data, stats, setSettings, loadDemo, wipe } = useStore();
  const entries = Object.keys(data.logs).length;
  const bytes = JSON.stringify(data).length;
  const set = (patch: Partial<Settings>) => setSettings({ ...data.settings, ...patch });

  const doExport = (f: 'json' | 'csv') => exportData(data, f).catch((e) => Alert.alert('Export failed', String(e)));

  return (
    <Screen>
      <H1>My data</H1>

      <Card>
        <Label>Where your data lives</Label>
        <P>
          {entries} days logged · {(bytes / 1024).toFixed(1)} KB. Stored only in this app's private storage on this phone
          (AsyncStorage). There is no account, no server, no analytics SDK, and the app makes no network requests.
        </P>
      </Card>

      <Card>
        <Label>Export</Label>
        <P style={{ color: C.muted }}>Creates a file and opens the share sheet. You choose where it goes.</P>
        <Button label="Export as JSON" onPress={() => doExport('json')} />
        <Button label="Export as CSV (spreadsheet)" kind="secondary" onPress={() => doExport('csv')} />
      </Card>

      <Card>
        <Label>Prediction settings</Label>
        <Stepper
          label="Cycle length (days)"
          value={data.settings.cycleLengthOverride ?? stats.avgCycle ?? DEFAULT_CYCLE}
          auto={!data.settings.cycleLengthOverride}
          onChange={(v) => set({ cycleLengthOverride: v && Math.min(60, Math.max(15, v)) })}
        />
        <Stepper
          label="Period length (days)"
          value={data.settings.periodLengthOverride ?? stats.avgPeriod ?? DEFAULT_PERIOD}
          auto={!data.settings.periodLengthOverride}
          onChange={(v) => set({ periodLengthOverride: v && Math.min(10, Math.max(1, v)) })}
        />
      </Card>

      <Card>
        <Label>Demo</Label>
        <Button label="Load demo user (6 months)" kind="secondary" onPress={loadDemo} />
        <Button
          label="Delete all my data"
          kind="danger"
          onPress={() =>
            Alert.alert('Delete everything?', 'This removes every entry from this phone. It cannot be undone.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive', onPress: wipe },
            ])
          }
        />
      </Card>
    </Screen>
  );
}
