import { View } from 'react-native';
import { CycleHistory, HormoneChart, StatCircle } from '@/src/charts';
import { PHASES, SYMPTOMS, phaseFor, symptomsByPhase } from '@/src/cycle';
import { useStore } from '@/src/store';
import { C, PHASE_COLOR, PHASE_TEXT } from '@/src/theme';
import { Heading, Icon, P, Panel, Screen, Small, T } from '@/src/ui';

function Section({ title, children, note }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 12 }}>
      <View style={{ gap: 4 }}>
        <Heading>{title}</Heading>
        {note && <Small style={{ fontSize: 14, lineHeight: 20 }}>{note}</Small>}
      </View>
      {children}
    </View>
  );
}

export default function Insights() {
  const { data, stats, prediction: p, today } = useStore();
  const current = phaseFor(today, stats);
  const byPhase = symptomsByPhase(data, stats);
  const variation = stats.recent.length ? stats.maxCycle - stats.minCycle : 0;

  return (
    <Screen title="Insights">
      <Section
        title="Your hormones this cycle"
        note={`A typical pattern, stretched to your ${stats.avgCycle}-day average cycle. This app doesn't measure hormones.`}>
        <HormoneChart cycle={stats.avgCycle} period={stats.avgPeriod} day={p?.cycleDay ?? null} />
        <View style={{ gap: 10, marginTop: 4 }}>
          {PHASES.map((ph) => {
            const now = current === ph.key;
            return (
              <View key={ph.key} style={{ flexDirection: 'row', gap: 12, padding: 10, borderRadius: 16, backgroundColor: now ? C.surface : 'transparent' }}>
                <View style={{ width: 14, height: 14, borderRadius: 7, marginTop: 3, backgroundColor: PHASE_COLOR[ph.key] }} />
                <View style={{ flex: 1, gap: 2 }}>
                  <T style={{ fontSize: 16, fontWeight: '600', color: PHASE_TEXT[ph.key] }}>
                    {ph.label}
                    {now ? ' · you are here' : ''}
                  </T>
                  <T style={{ fontSize: 15, lineHeight: 21, color: C.muted }}>{ph.blurb}</T>
                </View>
              </View>
            );
          })}
        </View>
      </Section>

      <Section title="Cycle summary">
        <View style={{ flexDirection: 'row' }}>
          <StatCircle value={String(stats.avgCycle)} unit="days" label="Avg. cycle length" />
          <StatCircle value={String(variation)} unit="days" label="Cycle variation" />
          <StatCircle value={String(stats.avgPeriod)} unit="days" label="Avg. period length" />
        </View>
      </Section>

      {stats.periods.length > 0 && (
        <Section title="Your cycles" note="Red is the period; the number is how many days it lasted.">
          <CycleHistory stats={stats} today={today} />
        </Section>
      )}

      <Panel>
        <Heading>How this estimate is made</Heading>
        <P>
          {stats.source === 'history'
            ? `Your last ${stats.recent.length} cycles averaged ${stats.avgCycle} days and ranged from ${stats.minCycle} to ${stats.maxCycle}. Because they vary, the app shows a window instead of a single date. Ovulation is estimated as 14 days before the next period.`
            : stats.source === 'override'
              ? `You set your cycle length to ${stats.avgCycle} days, so the next period is that many days after the last one started.`
              : 'With fewer than 2 logged periods, the app assumes a 28-day cycle.'}
        </P>
        <Small style={{ fontSize: 14 }}>Calculated on this phone, from your entries only. Nothing is uploaded.</Small>
      </Panel>

      <Section title="Symptoms by phase" note="Share of logged days in each phase that included the symptom.">
        <View style={{ flexDirection: 'row' }}>
          <View style={{ flex: 1.5 }} />
          {PHASES.map((ph) => (
            <T key={ph.key} numberOfLines={1} adjustsFontSizeToFit style={{ flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '600', color: PHASE_TEXT[ph.key] }}>
              {ph.label}
            </T>
          ))}
        </View>
        {SYMPTOMS.map((s) => (
          <View key={s.key} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <T style={{ flex: 1.5, fontSize: 15 }}>{s.label}</T>
            {PHASES.map((ph) => {
              const c = byPhase[ph.key];
              const pct = c.days ? Math.round((100 * c[s.key]) / c.days) : 0;
              return (
                <View key={ph.key} style={{ flex: 1, alignItems: 'center', padding: 2 }}>
                  <View style={{ width: '92%', paddingVertical: 7, borderRadius: 999, alignItems: 'center', overflow: 'hidden' }}>
                    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: PHASE_COLOR[ph.key], opacity: 0.1 + (0.55 * pct) / 100 }} />
                    <T style={{ fontSize: 13, fontWeight: '600' }}>{pct}%</T>
                  </View>
                </View>
              );
            })}
          </View>
        ))}
      </Section>

      <View style={{ flexDirection: 'row', gap: 12, padding: 16, borderRadius: 20, borderWidth: 1.5, borderColor: '#F0C9CB', backgroundColor: '#FFF5F5' }}>
        <Icon ios="exclamationmark.triangle.fill" android="warning" color="#B0232A" size={22} />
        <T style={{ flex: 1, fontSize: 15, lineHeight: 21 }}>
          <T style={{ fontSize: 15, fontWeight: '700' }}>Not birth control. </T>
          These are estimates and can't tell you when unprotected sex is safe. Ask a clinician about contraception.
        </T>
      </View>
    </Screen>
  );
}
