import { Alert, Pressable, View } from 'react-native';
import { DEFAULT_CYCLE, DEFAULT_PERIOD, Settings } from '@/src/cycle';
import { exportData } from '@/src/export';
import { useStore } from '@/src/store';
import { C, PHASE_TEXT } from '@/src/theme';
import { Button, Heading, Icon, P, Panel, Screen, Small, T } from '@/src/ui';

function Stepper({ label, value, auto, onChange }: { label: string; value: number; auto: boolean; onChange: (v?: number) => void }) {
  const btn = (ios: string, android: string, d: number, a11y: string) => (
    <Pressable
      onPress={() => onChange(value + d)}
      accessibilityLabel={a11y}
      style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: C.ring, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
      <Icon ios={ios} android={android} size={18} />
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 }}>
      <View style={{ flex: 1, gap: 2 }}>
        <T style={{ fontSize: 16 }}>{label}</T>
        <Pressable onPress={() => onChange(undefined)} hitSlop={6} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          {auto && <Icon ios="checkmark" android="check" size={12} color={PHASE_TEXT.luteal} />}
          <T style={{ fontSize: 14, color: auto ? PHASE_TEXT.luteal : C.muted }}>{auto ? 'Auto from your history' : 'Manual · tap to use history'}</T>
        </Pressable>
      </View>
      {btn('minus', 'remove', -1, `Decrease ${label}`)}
      <T style={{ fontSize: 20, fontWeight: '700', width: 34, textAlign: 'center', color: C.primary }}>{value}</T>
      {btn('plus', 'add', 1, `Increase ${label}`)}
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
    <Screen title="My data">
      <Panel>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Icon ios="lock.shield.fill" android="shield_lock" size={26} />
          <Heading>Stays on this phone</Heading>
        </View>
        <P>
          {entries} days logged · {(bytes / 1024).toFixed(1)} KB, stored only in this app's private storage (AsyncStorage). There's no account, no server and no
          analytics, and the app makes no network requests.
        </P>
      </Panel>

      <View style={{ gap: 12 }}>
        <Heading>Export</Heading>
        <Small style={{ fontSize: 14 }}>Creates a file and opens the share sheet. You choose where it goes.</Small>
        <Button label="Export as JSON" onPress={() => doExport('json')} />
        <Button label="Export as CSV" kind="secondary" onPress={() => doExport('csv')} />
      </View>

      <View style={{ gap: 6 }}>
        <Heading>Prediction settings</Heading>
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
      </View>

      <View style={{ gap: 12 }}>
        <Heading>Demo</Heading>
        <Button label="Load demo user" kind="secondary" onPress={loadDemo} />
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
      </View>
    </Screen>
  );
}
