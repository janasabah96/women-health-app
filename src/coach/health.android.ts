// Android: Health Connect (Samsung Health, Google Fit and watches write their steps there).
// Steps typed in by hand are subtracted so nobody can add steps without walking.
import type { HealthStatus } from './health';

type HC = typeof import('react-native-health-connect');
let hc: HC | null = null;
let ready = false;
const lib = (): HC | null => {
  if (hc) return hc;
  try { hc = require('react-native-health-connect') as HC; } catch { hc = null; } // not in Expo Go
  return hc;
};

const MANUAL_ENTRY = 3; // RecordingMethod.RECORDING_METHOD_MANUAL_ENTRY

async function init(h: HC): Promise<HealthStatus> {
  const status = await h.getSdkStatus();
  if (status !== h.SdkAvailabilityStatus.SDK_AVAILABLE) return 'missing';
  if (!ready) ready = await h.initialize();
  return ready ? 'ok' : 'missing';
}

export async function connectHealth(): Promise<HealthStatus> {
  const h = lib();
  if (!h) return 'unsupported';
  try {
    const s = await init(h);
    if (s !== 'ok') return s;
    const granted = await h.requestPermission([{ accessType: 'read', recordType: 'Steps' }]);
    return granted.some(p => 'recordType' in p && p.recordType === 'Steps') ? 'ok' : 'denied';
  } catch {
    return 'unsupported';
  }
}

export async function healthStepsToday(): Promise<number | null> {
  const h = lib();
  if (!h) return null;
  try {
    if ((await init(h)) !== 'ok') return null;
    const granted = await h.getGrantedPermissions();
    if (!granted.some(p => 'recordType' in p && p.recordType === 'Steps')) return null;
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const timeRangeFilter = { operator: 'between' as const, startTime: start.toISOString(), endTime: new Date().toISOString() };
    // the total, with phone and watch counted once
    const agg = await h.aggregateRecord({ recordType: 'Steps', timeRangeFilter });
    const total = Number((agg as { COUNT_TOTAL?: number }).COUNT_TOTAL ?? 0);
    // minus steps typed into Samsung Health / Health Connect by hand
    let manual = 0, pageToken: string | undefined;
    do {
      const r = await h.readRecords('Steps', { timeRangeFilter, pageToken });
      for (const rec of r.records) if (rec.metadata?.recordingMethod === MANUAL_ENTRY) manual += rec.count;
      pageToken = r.pageToken || undefined;
    } while (pageToken);
    return Math.max(0, Math.round(total - manual));
  } catch {
    return null;
  }
}

export function openHealthSettings() {
  try { lib()?.openHealthConnectSettings(); } catch { /* nothing to open */ }
}

export const HEALTH_NAME = { ar: 'Health Connect (سامسونك هيلث)', en: 'Health Connect (Samsung Health)' };
