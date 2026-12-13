import { SymbolView } from 'expo-symbols';
import { Tabs } from 'expo-router';
import { C, F } from '@/src/theme';

type Icon = { ios: any; android: any; web: any };
const icon = (name: Icon) => ({ color }: { color: any }) => <SymbolView name={name} tintColor={color} size={24} />;

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.primary,
        tabBarInactiveTintColor: C.muted,
        tabBarLabelStyle: { fontFamily: F.medium, fontSize: 11 },
        tabBarStyle: { backgroundColor: '#fff', borderTopColor: C.border },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: icon({ ios: 'circle.circle', android: 'radio_button_checked', web: 'radio_button_checked' }) }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar', tabBarIcon: icon({ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }) }} />
      <Tabs.Screen name="insights" options={{ title: 'Insights', tabBarIcon: icon({ ios: 'waveform.path.ecg', android: 'monitoring', web: 'monitoring' }) }} />
      <Tabs.Screen name="data" options={{ title: 'My data', tabBarIcon: icon({ ios: 'lock.shield', android: 'shield_lock', web: 'shield_lock' }) }} />
    </Tabs>
  );
}
