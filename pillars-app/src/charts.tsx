import { Pressable, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import { CycleStats, Phase, addDays, diffDays } from './cycle';
import { HORMONES, Hormone, hormoneLevel, ovulationDay, peakDay } from './hormones';
import { C, F, HORMONE_COLOR, PHASE_COLOR } from './theme';
import { T, fmt } from './ui';

// ---------- phase wheel ----------
/** Donut split into the 4 phases of an average cycle, with a marker for today. */
export function PhaseWheel({ cycle, period, day, size = 150 }: { cycle: number; period: number; day: number; size?: number }) {
  // Ovulation ≈ 14 days before the next period → cycle day (cycle − 13); the ovulatory window is that day ±1.
  const segs: [Phase, number][] = [
    ['menstrual', period],
    ['follicular', Math.max(cycle - 15 - period, 0)],
    ['ovulatory', 3],
    ['luteal', 0],
  ];
  segs[3][1] = cycle - segs.slice(0, 3).reduce((a, [, n]) => a + n, 0);

  const stroke = size * 0.13;
  const r = size / 2 - stroke / 2 - 4;
  const cx = size / 2;
  const circ = 2 * Math.PI * r;
  let acc = 0;
  const angle = ((Math.min(day, cycle) - 0.5) / cycle) * 2 * Math.PI - Math.PI / 2;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        {segs.map(([ph, n]) => {
          const len = (n / cycle) * circ;
          const el = (
            <Circle
              key={ph} cx={cx} cy={cx} r={r} fill="none" stroke={PHASE_COLOR[ph]} strokeWidth={stroke}
              strokeDasharray={`${Math.max(len - 3, 0)} ${circ}`} strokeDashoffset={-acc}
              transform={`rotate(-90 ${cx} ${cx})`}
            />
          );
          acc += len;
          return el;
        })}
        <Circle cx={cx + r * Math.cos(angle)} cy={cx + r * Math.sin(angle)} r={stroke * 0.55} fill="#fff" stroke={C.primary} strokeWidth={3.5} />
      </Svg>
      <T style={{ fontSize: size * 0.2, fontWeight: '700', lineHeight: size * 0.24 }}>Day {day}</T>
      <T style={{ fontSize: 14, color: C.muted }}>of ~{cycle}</T>
    </View>
  );
}

// ---------- hormone chart (after phases.webp) ----------
const dome = (x0: number, x1: number, base: number, ryScale = 1) => {
  const rx = (x1 - x0) / 2;
  return `M ${x0} ${base} A ${rx} ${rx * ryScale} 0 0 1 ${x1} ${base} Z`;
};

function Starburst({ x, y, r = 13 }: { x: number; y: number; r?: number }) {
  const rays = Array.from({ length: 28 }, (_, i) => (i / 28) * 2 * Math.PI);
  return (
    <G>
      {rays.map((a, i) => (
        <Line key={i} x1={x + Math.cos(a) * r * 0.35} y1={y + Math.sin(a) * r * 0.35} x2={x + Math.cos(a) * r} y2={y + Math.sin(a) * r} stroke={C.starburst} strokeWidth={1.4} />
      ))}
      <Circle cx={x} cy={y} r={r * 0.4} fill={C.starburst} />
    </G>
  );
}

export function HormoneChart({ cycle, period, day }: { cycle: number; period: number; day: number | null }) {
  const { width: screenW } = useWindowDimensions();
  const W = screenW - 40;
  const H = 250;
  const top = 34; // room for the starburst
  const base = H - 30; // room for day labels
  const x = (d: number) => 6 + ((d - 1) / (cycle - 1)) * (W - 12);
  const y = (v: number) => base - v * (base - top - 6);
  const ov = ovulationDay(cycle);

  const curve = (h: Hormone) => {
    let d = '';
    for (let t = 1; t <= cycle; t += 0.2) d += `${d ? 'L' : 'M'}${x(t).toFixed(1)},${y(hormoneLevel(h, t, cycle)).toFixed(1)} `;
    return d;
  };
  const lhPeak = peakDay('lh', cycle);
  const pPeak = peakDay('progesterone', cycle);
  const todayX = day && day >= 1 && day <= cycle ? x(day) : null;

  return (
    <View>
      <Svg width={W} height={H}>
        {/* phase domes, as in phases.webp */}
        <Path d={dome(x(1), x(ov - 0.4), base)} fill={C.pink} />
        <Path d={dome(x(1), x(period + 1.5), base)} fill={C.red} />
        <Circle cx={x(period + 1.2)} cy={base - (x(period + 1.5) - x(1)) / 2 - 2} r={4.5} fill={C.red} />
        <Circle cx={x(period + 2)} cy={base - (x(period + 1.5) - x(1)) / 2 + 9} r={3} fill={C.red} />
        <Path d={dome(x(period + 1.5), x(ov - 0.4), base, 0.85)} fill={C.orange} />
        <Path d={dome(x(ov + 0.4), x(cycle), base)} fill={C.teal} />
        <Path d={dome(x(ov + 0.4), x(cycle), base, 0.5)} fill={C.lavender} />

        {/* ovulation: line + starburst */}
        <Line x1={x(ov)} x2={x(ov)} y1={base} y2={top} stroke={C.ink} strokeWidth={2} />
        <Starburst x={x(ov)} y={top - 16} />

        {/* hormone curves; light lines get a dark underlay so they read off the domes */}
        {HORMONES.map(({ key }) =>
          key === 'lh' || key === 'fsh' ? <Path key={`u${key}`} d={curve(key)} stroke={C.ink} strokeOpacity={0.2} strokeWidth={5} fill="none" /> : null,
        )}
        {HORMONES.map(({ key }) => (
          <Path key={key} d={curve(key)} stroke={HORMONE_COLOR[key]} strokeWidth={3} fill="none" strokeLinecap="round" />
        ))}

        {/* labelled peaks */}
        <SvgText x={x(lhPeak) - 8} y={y(hormoneLevel('lh', lhPeak, cycle)) + 4} fontSize={12} fontFamily={F.semibold} fill={C.ink} textAnchor="end">LH surge</SvgText>
        <SvgText x={x(pPeak)} y={y(hormoneLevel('progesterone', pPeak, cycle)) - 8} fontSize={12} fontFamily={F.semibold} fill={C.ink} textAnchor="middle">Progesterone peak</SvgText>

        {/* axis + today */}
        <Line x1={x(1)} x2={x(cycle)} y1={base} y2={base} stroke={C.ink} strokeWidth={2.5} strokeLinecap="round" />
        {todayX !== null && (
          <G>
            <Line x1={todayX} x2={todayX} y1={top + 4} y2={base} stroke={C.primary} strokeWidth={2} strokeDasharray="4 4" />
            <Circle cx={todayX} cy={base} r={6} fill={C.primary} stroke="#fff" strokeWidth={2} />
            <SvgText
              x={Math.min(Math.max(todayX, 2), W - 2)}
              y={base + 22}
              fontSize={13}
              fontFamily={F.bold}
              fill={C.primary}
              textAnchor={todayX < 30 ? 'start' : todayX > W - 30 ? 'end' : 'middle'}>
              Today
            </SvgText>
          </G>
        )}
        {(todayX === null || todayX - x(1) > 44) && <SvgText x={x(1)} y={base + 22} fontSize={12} fontFamily={F.regular} fill={C.muted}>Day 1</SvgText>}
        {(todayX === null || x(cycle) - todayX > 44) && (
          <SvgText x={x(cycle)} y={base + 22} fontSize={12} fontFamily={F.regular} fill={C.muted} textAnchor="end">{`Day ${cycle}`}</SvgText>
        )}
      </Svg>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, marginTop: 8 }}>
        {HORMONES.map((h) => (
          <View key={h.key} style={{ width: '50%', flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ width: 22, height: 5, borderRadius: 3, backgroundColor: HORMONE_COLOR[h.key], borderWidth: h.key === 'fsh' ? 1 : 0, borderColor: C.muted }} />
            <T style={{ fontSize: 14 }}>{h.short}</T>
          </View>
        ))}
      </View>
    </View>
  );
}

// ---------- cycle summary (after analytics_page.png) ----------
export function StatCircle({ value, unit, label }: { value: string; unit: string; label: string }) {
  return (
    <View style={{ alignItems: 'center', gap: 8, flex: 1 }}>
      <View style={{ width: 92, height: 92, borderRadius: 46, borderWidth: 2, borderColor: C.ring, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
        <T style={{ fontSize: 28, fontWeight: '700', lineHeight: 32, color: C.primary }}>{value}</T>
        <T style={{ fontSize: 13, color: C.muted }}>{unit}</T>
      </View>
      <T style={{ fontSize: 14, textAlign: 'center', color: C.ink }}>{label}</T>
    </View>
  );
}

// ---------- cycle history (after analytics_page.png) ----------
export function CycleHistory({ stats, today, onPressCycle }: { stats: CycleStats; today: string; onPressCycle?: (start: string) => void }) {
  const { periods, avgCycle } = stats;
  const rows = periods.map((p, i) => {
    const next = periods[i + 1]?.start;
    const length = next ? diffDays(p.start, next) : diffDays(p.start, today) + 1;
    return { start: p.start, end: next ? addDays(next, -1) : today, length, period: p.length, current: !next };
  });
  const recent = rows.slice(-7).reverse();
  const max = Math.max(avgCycle, ...recent.map((r) => r.length));

  return (
    <View style={{ gap: 16 }}>
      {recent.map((r) => (
        <Pressable key={r.start} onPress={() => onPressCycle?.(r.start)} disabled={!onPressCycle} style={{ gap: 6 }}>
          <T style={{ fontSize: 15 }}>
            <T style={{ fontSize: 15, fontWeight: '600' }}>{r.current ? `Current cycle · day ${r.length}` : `${r.length} days`}</T>
            <T style={{ fontSize: 15, color: C.muted }}>{`  ${fmt(r.start)} – ${r.current ? 'today' : fmt(r.end)}`}</T>
          </T>
          <View style={{ flexDirection: 'row', height: 24, alignItems: 'center' }}>
            <View style={{ width: `${(Math.min(r.period, r.length) / max) * 100}%`, minWidth: 34, height: 24, borderRadius: 12, backgroundColor: C.redFill, alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>
              <T style={{ fontSize: 13, fontWeight: '700', color: '#fff' }}>{r.period}</T>
            </View>
            <View style={{ width: `${(Math.max(r.length - r.period, 0) / max) * 100}%`, height: 12, marginLeft: -8, borderTopRightRadius: 6, borderBottomRightRadius: 6, backgroundColor: C.primarySoft }} />
            {r.current && r.length < avgCycle && (
              <View style={{ width: `${((avgCycle - r.length) / max) * 100}%`, height: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.ring, borderRadius: 6, marginLeft: 2 }} />
            )}
          </View>
        </Pressable>
      ))}
    </View>
  );
}
