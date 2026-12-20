// iPhone: Apple Health (iPhone and Apple Watch steps, counted once). Samples entered by hand
// (they carry HKWasUserEntered) are left out.
import { Linking } from 'react-native';
import type { HealthStatus } from './health';

type HK = typeof import('@kingstinct/react-native-healthkit');
let hk: HK | null = null;
const lib = (): HK | null => {
  if (hk) return hk;
  try { hk = require('@kingstinct/react-native-healthkit') as HK; } catch { hk = null; } // not in Expo Go
  return hk;
};
const STEPS = 'HKQuantityTypeIdentifierStepCount' as const;

export async function connectHealth(): Promise<HealthStatus> {
  const h = lib();
  if (!h) return 'unsupported';
  try {
    if (!h.isHealthDataAvailable()) return 'unsupported';
    // iOS never says whether reading was refused; no data afterwards is the only sign
    await h.requestAuthorization({ toRead: [STEPS] });
    return 'ok';
  } catch {
    return 'denied';
  }
}

export async function healthStepsToday(): Promise<number | null> {
  const h = lib();
  if (!h) return null;
  try {
    if (!h.isHealthDataAvailable()) return null;
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const r = await h.queryStatisticsForQuantity(STEPS, ['cumulativeSum'], {
      unit: 'count',
      filter: { AND: [{ date: { startDate: start, endDate: new Date() } }], NOT: [{ metadata: { withMetadataKey: 'HKWasUserEntered' } }] },
    });
    return Math.max(0, Math.round(r.sumQuantity?.quantity ?? 0));
  } catch {
    return null;
  }
}

export function openHealthSettings() {
  Linking.openURL('x-apple-health://').catch(() => Linking.openSettings());
}

export const HEALTH_NAME = { ar: 'Apple Health (صحة)', en: 'Apple Health' };
