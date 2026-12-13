/** Export = write a file into the app's cache, then hand it to the OS share sheet. The user decides where it goes. */
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { AppData, SYMPTOMS } from './cycle';

export function toCSV(data: AppData): string {
  const header = ['date', 'flow', 'mood', 'energy', ...SYMPTOMS.map((s) => s.key)];
  const rows = Object.values(data.logs)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => [
      l.date,
      l.flow ?? '',
      l.mood ?? '',
      l.energy ?? '',
      ...SYMPTOMS.map((s) => (l.symptoms.includes(s.key) ? '1' : '0')),
    ]);
  return [header, ...rows].map((r) => r.join(',')).join('\n');
}

export async function exportData(data: AppData, format: 'json' | 'csv') {
  const name = `pillars-export-${new Date().toISOString().slice(0, 10)}.${format}`;
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  await file.write(format === 'json' ? JSON.stringify(data, null, 2) : toCSV(data));
  if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not available on this device');
  await Sharing.shareAsync(file.uri, {
    mimeType: format === 'json' ? 'application/json' : 'text/csv',
    dialogTitle: 'Export your data',
  });
}
