import { SymbolView } from 'expo-symbols';
import { Tabs } from 'expo-router';
import { C } from '@/src/theme';

type Icon = { ios: any; android: any; web: any };
const icon = (name: Icon) => ({ color }: { color: any }) => (
  <SymbolView name={name} tintColor={color} size={24} />
);

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.ink, tabBarStyle: { backgroundColor: '#fff' } }}>
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: icon({ ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' }) }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar', tabBarIcon: icon({ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }) }} />
      <Tabs.Screen name="insights" options={{ title: 'Insights', tabBarIcon: icon({ ios: 'chart.xyaxis.line', android: 'show_chart', web: 'show_chart' }) }} />
      <Tabs.Screen name="data" options={{ title: 'My data', tabBarIcon: icon({ ios: 'externaldrive', android: 'database', web: 'database' }) }} />
    </Tabs>
  );
}
