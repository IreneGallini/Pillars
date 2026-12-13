import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { phaseFor } from '@/src/cycle';
import { useStore } from '@/src/store';
import { C, PHASE_COLOR } from '@/src/theme';
import { Card, H1, P, Screen, fmt, fmtRange } from '@/src/ui';

const pad = (n: number) => String(n).padStart(2, '0');

export default function Calendar() {
  const { today, data, prediction: p, stats } = useStore();
  const [month, setMonth] = useState(today.slice(0, 7)); // 'YYYY-MM'
  const [y, m] = month.split('-').map(Number);

  const first = `${month}-01`;
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // Monday-first
  const cells: (string | null)[] = [...Array(lead).fill(null)];
  for (let d = 1; d <= daysInMonth; d++) cells.push(`${month}-${pad(d)}`);

  const shift = (n: number) => {
    const d = new Date(Date.UTC(y, m - 1 + n, 1));
    setMonth(`${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`);
  };

  return (
    <Screen>
      <H1>Calendar</H1>
      <Card>
        <View style={st.header}>
          <Pressable onPress={() => shift(-1)} hitSlop={12}><Text style={st.arrow}>‹</Text></Pressable>
          <Text style={st.month}>{fmt(first, { month: 'long', year: 'numeric' })}</Text>
          <Pressable onPress={() => shift(1)} hitSlop={12}><Text style={st.arrow}>›</Text></Pressable>
        </View>
        <View style={st.grid}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <Text key={i} style={[st.cell, st.dow]}>{d}</Text>
          ))}
          {cells.map((date, i) => {
            if (!date) return <View key={i} style={st.cell} />;
            const log = data.logs[date];
            const bleeding = log?.flow && log.flow !== 'spotting';
            const predicted = !!p && date >= p.windowStart && date <= p.windowEnd && date > today;
            const isToday = date === today;
            const phase = date <= today ? phaseFor(date, stats) : null;
            return (
              <Pressable
                key={i}
                style={st.cell}
                disabled={date > today}
                onPress={() => router.push(`/log/${date}`)}>
                <View
                  style={[
                    st.day,
                    bleeding && { backgroundColor: C.period },
                    log?.flow === 'spotting' && { backgroundColor: C.periodSoft },
                    predicted && { borderWidth: 2, borderStyle: 'dashed', borderColor: C.period },
                    isToday && { borderWidth: 2, borderColor: C.ink },
                  ]}>
                  <Text style={[st.num, bleeding && { color: '#fff', fontWeight: '700' }, date > today && { color: '#aaa' }]}>
                    {Number(date.slice(8))}
                  </Text>
                  {phase && !bleeding && <View style={[st.dot, { backgroundColor: PHASE_COLOR[phase] }]} />}
                  {log && log.symptoms.length > 0 && <View style={st.symptomDot} />}
                </View>
              </Pressable>
            );
          })}
        </View>
        <View style={st.legend}>
          <Legend swatch={<View style={[st.sw, { backgroundColor: C.period }]} />} label="Period" />
          <Legend swatch={<View style={[st.sw, { borderWidth: 2, borderStyle: 'dashed', borderColor: C.period }]} />} label="Likely" />
          <Legend swatch={<View style={[st.sw, { borderWidth: 2, borderColor: C.ink, borderRadius: 8 }]} />} label="Today" />
          <Legend swatch={<View style={[st.dot, { backgroundColor: PHASE_COLOR.ovulatory, position: 'relative', bottom: 0 }]} />} label="Phase" />
        </View>
      </Card>
      <P style={{ color: C.muted }}>Tap any past day to log flow and symptoms. Dots show the estimated phase.</P>
      {p && (
        <P style={{ color: C.muted }}>
          Next period window: {fmtRange(p.windowStart, p.windowEnd)} (best guess {fmt(p.nextStart, { day: "numeric", month: "long" })}).
        </P>
      )}
    </Screen>
  );
}

const Legend = ({ swatch, label }: { swatch: React.ReactNode; label: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
    {swatch}
    <Text style={{ color: C.muted }}>{label}</Text>
  </View>
);

const st = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  arrow: { fontSize: 30, color: C.ink, paddingHorizontal: 8 },
  month: { fontSize: 18, fontWeight: '700', color: C.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, padding: 3, textAlign: 'center' },
  dow: { color: C.muted, fontWeight: '600', aspectRatio: undefined, paddingVertical: 6 },
  day: { flex: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  num: { fontSize: 16, color: C.ink },
  dot: { width: 6, height: 6, borderRadius: 3, position: 'absolute', bottom: 4 },
  symptomDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: C.ink, position: 'absolute', top: 4, right: 6 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 6 },
  sw: { width: 16, height: 16, borderRadius: 4 },
});
