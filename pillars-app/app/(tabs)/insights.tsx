import { Text, View } from 'react-native';
import Svg, { Circle, Line, Rect, Text as SvgText } from 'react-native-svg';
import { PHASES, Phase, SYMPTOMS, phaseFor, symptomsByPhase } from '@/src/cycle';
import { useStore } from '@/src/store';
import { C, PHASE_COLOR } from '@/src/theme';
import { Card, H1, Label, P, Screen } from '@/src/ui';

/** Donut split into the 4 phases of an average cycle, with a marker for today. */
function PhaseWheel({ cycle, period, day }: { cycle: number; period: number; day: number }) {
  // Ovulation ≈ 14 days before the next period → cycle day (cycle − 13); the ovulatory window is that day ±1.
  const segs: [Phase, number][] = [
    ['menstrual', period],
    ['follicular', Math.max(cycle - 15 - period, 0)],
    ['ovulatory', 3],
    ['luteal', 0],
  ];
  segs[3][1] = cycle - segs.slice(0, 3).reduce((a, [, n]) => a + n, 0);

  const size = 220, r = 85, cx = size / 2, circ = 2 * Math.PI * r;
  let acc = 0;
  const angle = ((Math.min(day, cycle) - 0.5) / cycle) * 2 * Math.PI - Math.PI / 2;
  return (
    <Svg width={size} height={size}>
      {segs.map(([ph, n]) => {
        const len = (n / cycle) * circ;
        const el = (
          <Circle
            key={ph} cx={cx} cy={cx} r={r} fill="none" stroke={PHASE_COLOR[ph]} strokeWidth={26}
            strokeDasharray={`${Math.max(len - 2, 0)} ${circ}`} strokeDashoffset={-acc}
            transform={`rotate(-90 ${cx} ${cx})`}
          />
        );
        acc += len;
        return el;
      })}
      <Circle cx={cx + r * Math.cos(angle)} cy={cx + r * Math.sin(angle)} r={11} fill="#fff" stroke={C.ink} strokeWidth={3} />
      <SvgText x={cx} y={cx - 4} fontSize={30} fontWeight="800" fill={C.ink} textAnchor="middle">{`Day ${day}`}</SvgText>
      <SvgText x={cx} y={cx + 20} fontSize={14} fill={C.muted} textAnchor="middle">{`of ~${cycle}`}</SvgText>
    </Svg>
  );
}

/** One bar per past cycle, with a dashed line at the average. */
function CycleBars({ lengths, avg }: { lengths: number[]; avg: number }) {
  const w = 320, h = 150, pad = 24, max = Math.max(...lengths, avg) + 3, min = Math.min(...lengths, avg) - 6;
  const bw = (w - pad) / lengths.length;
  const y = (v: number) => h - pad - ((v - min) / (max - min)) * (h - pad * 1.6);
  return (
    <Svg width={w} height={h}>
      {lengths.map((len, i) => (
        <Rect key={i} x={pad + i * bw + 6} y={y(len)} width={bw - 12} height={h - pad - y(len)} rx={6} fill={C.period} opacity={0.4 + (0.6 * (i + 1)) / lengths.length} />
      ))}
      {lengths.map((len, i) => (
        <SvgText key={`t${i}`} x={pad + i * bw + bw / 2} y={y(len) - 6} fontSize={13} fontWeight="700" fill={C.ink} textAnchor="middle">{len}</SvgText>
      ))}
      <Line x1={pad} x2={w} y1={y(avg)} y2={y(avg)} stroke={C.ink} strokeDasharray="4 4" />
      <SvgText x={0} y={y(avg) + 4} fontSize={11} fill={C.ink}>{`avg`}</SvgText>
      <SvgText x={w / 2} y={h - 4} fontSize={11} fill={C.muted} textAnchor="middle">oldest → most recent cycle (days)</SvgText>
    </Svg>
  );
}

export default function Insights() {
  const { data, stats, prediction: p, today } = useStore();
  const current = phaseFor(today, stats);
  const byPhase = symptomsByPhase(data, stats);

  return (
    <Screen>
      <H1>Insights</H1>

      {p && (
        <Card style={{ alignItems: 'center' }}>
          <PhaseWheel cycle={stats.avgCycle} period={stats.avgPeriod} day={p.cycleDay} />
          <View style={{ alignSelf: 'stretch', gap: 10 }}>
            {PHASES.map((ph) => (
              <View key={ph.key} style={{ flexDirection: 'row', gap: 10, opacity: current === ph.key ? 1 : 0.55 }}>
                <View style={{ width: 12, height: 12, borderRadius: 6, marginTop: 4, backgroundColor: PHASE_COLOR[ph.key] }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '700', color: C.ink }}>{ph.label}{current === ph.key ? ' · now' : ''}</Text>
                  <Text style={{ color: C.muted }}>{ph.blurb}</Text>
                </View>
              </View>
            ))}
          </View>
        </Card>
      )}

      {stats.cycleLengths.length > 0 && (
        <Card>
          <Label>Cycle length history</Label>
          <CycleBars lengths={stats.cycleLengths.slice(-8)} avg={stats.avgCycle} />
        </Card>
      )}

      <Card style={{ backgroundColor: C.periodSoft, borderColor: C.periodSoft }}>
        <Text style={{ fontSize: 20, fontWeight: '800', color: C.ink }}>How this estimate is made</Text>
        <P>
          {stats.source === 'history'
            ? `Your last ${stats.recent.length} cycles averaged ${stats.avgCycle} days and ranged from ${stats.minCycle} to ${stats.maxCycle}. Because they vary, we show a window instead of a single date. Ovulation is estimated as 14 days before the next period.`
            : stats.source === 'override'
              ? `You set your cycle length to ${stats.avgCycle} days, so the next period is that many days after the last one started.`
              : 'With fewer than 2 logged periods we assume a 28-day cycle.'}
        </P>
        <P style={{ color: C.muted, fontSize: 13 }}>Calculated on this phone, from your entries only. Nothing is uploaded.</P>
      </Card>

      <Card>
        <Label>Symptoms by phase</Label>
        <P style={{ color: C.muted, fontSize: 13 }}>Share of logged days in each phase that included the symptom.</P>
        <View style={{ flexDirection: 'row' }}>
          <Text style={{ flex: 1.6 }} />
          {PHASES.map((ph) => (
            <Text key={ph.key} style={{ flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '700', color: PHASE_COLOR[ph.key] }}>{ph.label.slice(0, 5)}</Text>
          ))}
        </View>
        {SYMPTOMS.map((s) => (
          <View key={s.key} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ flex: 1.6, color: C.ink }}>{s.label}</Text>
            {PHASES.map((ph) => {
              const c = byPhase[ph.key];
              const pct = c.days ? Math.round((100 * c[s.key]) / c.days) : 0;
              return (
                <View key={ph.key} style={{ flex: 1, alignItems: 'center', padding: 2 }}>
                  <View style={{ width: '90%', paddingVertical: 6, borderRadius: 8, alignItems: 'center', backgroundColor: PHASE_COLOR[ph.key], opacity: 0.15 + (0.85 * pct) / 100 }}>
                    <Text style={{ color: pct > 40 ? '#fff' : C.ink, fontWeight: '600', fontSize: 12 }}>{pct}%</Text>
                  </View>
                </View>
              );
            })}
          </View>
        ))}
      </Card>

      <Card style={{ backgroundColor: C.dark, borderColor: C.dark }}>
        <Text style={{ color: '#fff', fontSize: 15, lineHeight: 21 }}>
          <Text style={{ fontWeight: '800' }}>⚠️ Not birth control. </Text>
          These are estimates and can't tell you when unprotected sex is safe. Ask a clinician about contraception.
        </Text>
      </Card>
    </Screen>
  );
}
