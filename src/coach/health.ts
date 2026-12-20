// Steps from the phone's health store: Health Connect on Android (Samsung Health writes there),
// Apple Health on iPhone. Platform files: health.android.ts and health.ios.ts. On the web there is none.
export type HealthStatus = 'ok' | 'denied' | 'missing' | 'unsupported';

/** asks for permission to read steps; 'missing' means the health app must be installed or updated */
export async function connectHealth(): Promise<HealthStatus> {
  return 'unsupported';
}

/** today's steps that the phone or a watch recorded, leaving out steps typed in by hand; null when unavailable */
export async function healthStepsToday(): Promise<number | null> {
  return null;
}

export function openHealthSettings() {}

export const HEALTH_NAME = { ar: '', en: '' };
