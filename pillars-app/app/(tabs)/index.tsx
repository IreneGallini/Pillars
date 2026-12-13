import { router } from 'expo-router';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { PHASES, phaseFor } from '@/src/cycle';
import { useStore } from '@/src/store';
import { C, PHASE_COLOR } from '@/src/theme';
import { Button, Card, H1, Label, P, Screen, fmt, fmtRange } from '@/src/ui';

function Ring({ day, total }: { day: number; total: number }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const progress = Math.min(day / total, 1);
  return (
    <View style={{ width: 130, height: 130, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={130} height={130} style={{ position: 'absolute' }}>
        <Circle cx={65} cy={65} r={r} stroke="#EBCFC6" strokeWidth={12} fill="none" />
        <Circle
          cx={65} cy={65} r={r} stroke={C.period} strokeWidth={12} fill="none"
          strokeDasharray={`${circ * progress} ${circ}`} strokeLinecap="round"
          transform="rotate(-90 65 65)"
        />
      </Svg>
      <Text style={{ fontSize: 34, fontWeight: '800', color: C.ink }}>{day}</Text>
      <Text style={{ color: C.muted }}>day</Text>
    </View>
  );
}

export default function Today() {
  const { today, prediction: p, stats, data, setLog } = useStore();
  const phase = phaseFor(today, stats);
  const phaseInfo = PHASES.find((x) => x.key === phase);
  const todayLog = data.logs[today];

  const startPeriod = () =>
    setLog({ ...(todayLog ?? { date: today, symptoms: [] }), flow: todayLog?.flow ?? 'medium' });

  return (
    <Screen>
      <View>
        <Text style={{ color: C.muted, fontSize: 16 }}>{fmt(today, { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
        <H1>Today</H1>
      </View>

      {p ? (
        <Card style={{ backgroundColor: C.periodSoft, borderColor: C.periodSoft, flexDirection: 'row', gap: 16, alignItems: 'center' }}>
          <Ring day={p.cycleDay} total={stats.avgCycle} />
          <View style={{ flex: 1, gap: 6 }}>
            <Label color={C.period}>Cycle</Label>
            <Text style={{ fontSize: 22, fontWeight: '800', color: C.ink }}>
              {p.daysUntil >= 0
                ? `Next period likely ${fmtRange(p.windowStart, p.windowEnd)}`
                : `Period is ${-p.daysUntil} day${p.daysUntil === -1 ? '' : 's'} late`}
            </Text>
            <P style={{ color: C.period }}>
              {stats.source === 'history'
                ? `Estimated from your last ${stats.recent.length} cycles.`
                : stats.source === 'override'
                  ? `Using your ${stats.avgCycle}-day cycle setting.`
                  : 'Using a 28-day default until you log 2 periods.'}
            </P>
          </View>
        </Card>
      ) : (
        <Card>
          <P>No periods logged yet. Tap below when your period starts.</P>
        </Card>
      )}

      {phaseInfo && (
        <Card>
          <Label color={PHASE_COLOR[phaseInfo.key]}>Phase · estimate</Label>
          <Text style={{ fontSize: 22, fontWeight: '800', color: C.ink }}>{phaseInfo.label}</Text>
          <P style={{ color: C.muted }}>{phaseInfo.blurb}</P>
        </Card>
      )}

      <Button label={todayLog?.flow ? 'Period logged today ✓' : 'My period started today'} onPress={startPeriod} />
      <Button label="Log symptoms for today" kind="secondary" onPress={() => router.push(`/log/${today}`)} />
    </Screen>
  );
}
