import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useStore } from '@/src/store';
import { C } from '@/src/theme';
import { Icon, Screen, Small, T, fmt, fmtRange } from '@/src/ui';

const pad = (n: number) => String(n).padStart(2, '0');

export default function Calendar() {
  const { today, data, prediction: p } = useStore();
  const [month, setMonth] = useState(today.slice(0, 7)); // 'YYYY-MM'
  const [y, m] = month.split('-').map(Number);

  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // Monday-first
  const cells: (string | null)[] = [...Array(lead).fill(null)];
  for (let d = 1; d <= daysInMonth; d++) cells.push(`${month}-${pad(d)}`);

  const shift = (n: number) => {
    const d = new Date(Date.UTC(y, m - 1 + n, 1));
    setMonth(`${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`);
  };

  return (
    <Screen title="Calendar">
      <View style={st.header}>
        <Pressable onPress={() => shift(-1)} hitSlop={10} accessibilityLabel="Previous month" style={st.navBtn}>
          <Icon ios="chevron.left" android="chevron_left" />
        </Pressable>
        <T style={{ fontSize: 20, fontWeight: '600' }}>{fmt(`${month}-01`, { month: 'long', year: 'numeric' })}</T>
        <Pressable onPress={() => shift(1)} hitSlop={10} accessibilityLabel="Next month" style={st.navBtn}>
          <Icon ios="chevron.right" android="chevron_right" />
        </Pressable>
      </View>

      <View style={st.grid}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
          <T key={d} style={st.dow}>{d}</T>
        ))}
        {cells.map((date, i) => {
          if (!date) return <View key={i} style={st.cell} />;
          const log = data.logs[date];
          const bleeding = !!log?.flow && log.flow !== 'spotting';
          const future = date > today;
          const predicted = !!p && future && date >= p.windowStart && date <= p.windowEnd;
          const isToday = date === today;
          return (
            <Pressable
              key={i}
              style={st.cell}
              disabled={future}
              onPress={() => router.push(`/log/${date}`)}
              accessibilityLabel={`${fmt(date, { day: 'numeric', month: 'long' })}${bleeding ? ', period' : ''}${predicted ? ', period likely' : ''}`}>
              <View
                style={[
                  st.day,
                  bleeding && { backgroundColor: C.redFill, borderColor: C.redFill },
                  log?.flow === 'spotting' && { backgroundColor: C.pink, borderColor: C.pink },
                  predicted && { borderColor: C.red, borderStyle: 'dashed', borderWidth: 2 },
                  isToday && { borderColor: C.primary, borderWidth: 3 },
                ]}>
                <T style={{ fontSize: 15, fontWeight: bleeding || isToday ? '700' : '400', color: bleeding ? '#fff' : future ? C.muted : C.ink }}>
                  {Number(date.slice(8))}
                </T>
              </View>
              <View style={st.dots}>
                {log && log.symptoms.length > 0 && <View style={[st.dot, { backgroundColor: C.primary }]} />}
                {log && (log.mood || log.energy) && <View style={[st.dot, { backgroundColor: C.orange }]} />}
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={st.legend}>
        <Legend swatch={<View style={[st.sw, { backgroundColor: C.redFill }]} />} label="Period" />
        <Legend swatch={<View style={[st.sw, { borderWidth: 2, borderStyle: 'dashed', borderColor: C.red }]} />} label="Likely" />
        <Legend swatch={<View style={[st.sw, { borderWidth: 3, borderColor: C.primary }]} />} label="Today" />
        <Legend swatch={<View style={[st.dot, { backgroundColor: C.primary }]} />} label="Symptoms" />
        <Legend swatch={<View style={[st.dot, { backgroundColor: C.orange }]} />} label="Mood or energy" />
      </View>

      {p && (
        <Small style={{ fontSize: 15, lineHeight: 21 }}>
          Next period likely {fmtRange(p.windowStart, p.windowEnd)}. Tap any past day to log flow and symptoms.
        </Small>
      )}
    </Screen>
  );
}

const Legend = ({ swatch, label }: { swatch: React.ReactNode; label: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
    {swatch}
    <T style={{ fontSize: 14, color: C.muted }}>{label}</T>
  </View>
);

const st = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  navBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: C.ring, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dow: { width: "14.28%", textAlign: 'center', fontSize: 13, color: C.muted, paddingBottom: 8 },
  cell: { width: "14.28%", alignItems: 'center', paddingVertical: 3 },
  day: { width: 42, height: 42, borderRadius: 21, borderWidth: 1.5, borderColor: C.ring, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  dots: { height: 10, flexDirection: 'row', gap: 3, alignItems: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 10 },
  sw: { width: 16, height: 16, borderRadius: 8 },
});
