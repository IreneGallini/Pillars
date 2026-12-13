import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { PhaseWheel } from '@/src/charts';
import { PHASES, addDays, diffDays, phaseFor } from '@/src/cycle';
import { useStore } from '@/src/store';
import { C, PHASE_TEXT } from '@/src/theme';
import { Button, P, Screen, Small, T, TextLink, fmt, fmtRange } from '@/src/ui';

/** Mon–Sun circles for the current week (after the Euki tracking screen). Tap a past day to log it. */
function WeekStrip() {
  const { today, data, prediction: p } = useStore();
  const dow = (new Date(today + 'T12:00:00Z').getUTCDay() + 6) % 7;
  const monday = addDays(today, -dow);
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {days.map((d) => {
        const log = data.logs[d];
        const bleeding = !!log?.flow && log.flow !== 'spotting';
        const isToday = d === today;
        const future = d > today;
        const predicted = !!p && future && d >= p.windowStart && d <= p.windowEnd;
        return (
          <Pressable
            key={d}
            disabled={future}
            onPress={() => router.push(`/log/${d}`)}
            accessibilityLabel={`${fmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}${bleeding ? ', period logged' : ''}`}
            style={{ alignItems: 'center', gap: 6 }}>
            <T style={{ fontSize: 13, color: C.muted }}>{fmt(d, { weekday: 'short' }).slice(0, 3)}</T>
            <View
              style={{
                width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
                borderWidth: isToday ? 3 : 1.5,
                borderColor: isToday ? C.primary : predicted ? C.red : C.ring,
                borderStyle: predicted ? 'dashed' : 'solid',
                backgroundColor: bleeding ? C.redFill : log?.flow === 'spotting' ? C.pink : '#fff',
              }}>
              <T style={{ fontSize: 16, fontWeight: isToday || bleeding ? '700' : '400', color: bleeding ? '#fff' : future ? C.muted : C.ink }}>
                {Number(d.slice(8))}
              </T>
            </View>
            <View style={{ height: 6, flexDirection: 'row', gap: 3 }}>
              {log && log.symptoms.length > 0 && <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: C.primary }} />}
              {log && (log.mood || log.energy) && <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: C.orange }} />}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function Today() {
  const { today, prediction: p, stats, data, setLog } = useStore();
  const phase = phaseFor(today, stats);
  const phaseInfo = PHASES.find((x) => x.key === phase);
  const todayLog = data.logs[today];
  const bleedingToday = !!todayLog?.flow && todayLog.flow !== 'spotting';
  // "Period started" is only the main action when a period is actually due (or late).
  // On other days a mis-tap would start a new cycle and shift every prediction.
  const periodDue = !p || (p.daysUntil <= 3 && p.cycleDay > 10);

  const startPeriod = () => setLog({ ...(todayLog ?? { date: today, symptoms: [] }), flow: todayLog?.flow ?? 'medium' });
  const undoPeriod = () => todayLog && setLog({ ...todayLog, flow: undefined });
  const logToday = () => router.push(`/log/${today}`);

  return (
    <Screen title="Today" subtitle={fmt(today, { weekday: 'long', day: 'numeric', month: 'long' })}>
      <WeekStrip />

      {p ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18, paddingVertical: 4 }}>
          <PhaseWheel cycle={stats.avgCycle} period={stats.avgPeriod} day={p.cycleDay} size={148} />
          <View style={{ flex: 1, gap: 6 }}>
            {phaseInfo && (
              <T style={{ fontSize: 20, fontWeight: '600', color: PHASE_TEXT[phaseInfo.key] }}>{phaseInfo.label} phase</T>
            )}
            {phaseInfo && <Small>{phaseInfo.blurb}</Small>}
          </View>
        </View>
      ) : (
        <P>No periods logged yet. Tap below when your period starts, and predictions will appear here.</P>
      )}

      {p && (
        <View style={{ gap: 4, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 16 }}>
          <T style={{ fontSize: 22, fontWeight: '700', lineHeight: 28 }}>
            {p.daysUntil >= 0
              ? `Next period likely ${fmtRange(p.windowStart, p.windowEnd)}`
              : `Period is ${-p.daysUntil} day${p.daysUntil === -1 ? '' : 's'} late`}
          </T>
          <Small>
            {stats.source === 'history'
              ? `Estimated on this phone from your last ${stats.recent.length} cycles. ${p.daysUntil >= 0 ? `About ${diffDays(today, p.nextStart)} days away.` : ''}`
              : stats.source === 'override'
                ? `Using your ${stats.avgCycle}-day cycle setting.`
                : 'Using a 28-day default until you log 2 periods.'}
          </Small>
        </View>
      )}

      <View style={{ gap: 4 }}>
        {bleedingToday ? (
          <>
            <Button label="Log today" onPress={logToday} />
            <TextLink label="Period logged today · Undo" onPress={undoPeriod} />
          </>
        ) : periodDue ? (
          <>
            <Button label="My period started today" onPress={startPeriod} />
            <View style={{ height: 8 }} />
            <Button label="Log symptoms" kind="secondary" onPress={logToday} />
          </>
        ) : (
          <>
            <Button label="Log today" onPress={logToday} />
            <TextLink label="Period started early? Log it" onPress={startPeriod} />
          </>
        )}
      </View>
    </Screen>
  );
}
