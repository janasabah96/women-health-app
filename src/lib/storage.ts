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
  greeted: 'greetedLangs', // languages she has heard the full greeting in, comma separated
  afterRestart: 'afterRestart', // where to go after the phone restarts the app for a new layout direction
} as const;

export async function getItem(key: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}

// account.ts listens here so a change is copied to her account a little later
const writeListeners: ((key: string) => void)[] = [];
export function onWrite(fn: (key: string) => void) { writeListeners.push(fn); }

export async function setItem(key: string, value: string): Promise<void> {
  try {
    await AsyncStorage.setItem(key, value);
    writeListeners.forEach(fn => fn(key));
  } catch {
    // storage is best-effort; the app keeps working without it
  }
}

/** writes many keys at once (restoring her saved data after she signs in) */
export async function setMany(items: Record<string, string>): Promise<void> {
  try {
    await AsyncStorage.multiSet(Object.entries(items));
  } catch {
    // best-effort
  }
}

export async function removeItem(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // nothing to remove
  }
}

/** every saved key and value, for «تصدير بياناتي» */
export async function allItems(): Promise<Record<string, string | null>> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const pairs = await AsyncStorage.multiGet(keys);
    return Object.fromEntries(pairs);
  } catch {
    return {};
  }
}

/** removes everything this app saved on the device */
export async function clearAll(): Promise<void> {
  try {
    await AsyncStorage.clear();
  } catch {
    // nothing to clear
  }
}
