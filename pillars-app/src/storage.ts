/**
 * The entire "database": one JSON string under one key in AsyncStorage,
 * which lives in the app's private sandbox on the phone. No server, no account.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppData } from './cycle';

const KEY = 'pillars:data:v1';

export async function load(): Promise<AppData | null> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? (JSON.parse(raw) as AppData) : null;
}

export const save = (data: AppData) => AsyncStorage.setItem(KEY, JSON.stringify(data));
export const clear = () => AsyncStorage.removeItem(KEY);
