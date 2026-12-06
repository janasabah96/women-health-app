import AsyncStorage from '@react-native-async-storage/async-storage';

export const KEYS = {
  lang: 'appLang',
  name: 'avatarName',
  welcomed: 'welcomed',
  muted: 'voiceMuted',
  mode: 'userMode', // 'cycle' | 'pregnant'
  cycle: 'cycleSettings', // CycleSettings JSON
  periods: 'periodStarts', // logged period starts, newest first (JSON string[])
  pregnancy: 'pregnancySettings', // PregnancySettings JSON
} as const;

export async function getItem(key: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}

export async function setItem(key: string, value: string): Promise<void> {
  try {
    await AsyncStorage.setItem(key, value);
  } catch {
    // storage is best-effort; the app keeps working without it
  }
}
