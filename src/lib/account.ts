// Her Girly Care account: email + password. Everything she saves is copied to her account a few minutes
// after it changes, so a wiped or new phone gets it all back when she signs in with the same email.
// A subscription paid on the website belongs to the account too, so it follows her to any device.
import { AppState, Platform } from 'react-native';
import { allItems, getItem, onWrite, removeItem, setItem, setMany } from './storage';

const SITE = 'https://girlycare.vorqia.net';
const base = () => (Platform.OS === 'web' && typeof location !== 'undefined' && location.hostname === 'girlycare.vorqia.net' ? '' : SITE);
export const AUTH = { token: 'authToken', email: 'authEmail' } as const;
// device-only keys that never go to the account
const LOCAL = new Set<string>([AUTH.token, AUTH.email, 'pingDay', 'afterRestart', 'payRef']);

export type Me = { email: string; name?: string; sub?: { plan: string; since: string; ref?: string } | null };
type EnterResult = Me & { token: string; backup: Record<string, string> | null; isNew: boolean };

async function call<T>(path: string, init: RequestInit = {}, token?: string | null): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const r = await fetch(base() + path, { ...init, headers: { ...headers, ...(init.headers as Record<string, string> | undefined) } });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || 'http-' + r.status), { code: d.error || 'http-' + r.status, status: r.status });
  return d as T;
}

export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
export const getToken = () => getItem(AUTH.token);
export const getEmail = () => getItem(AUTH.email);

/** signs her in, or makes her account the first time; brings back her saved data. Returns whether data was restored. */
export async function enter(email: string, password: string, name: string): Promise<{ restored: boolean; isNew: boolean; name?: string }> {
  const d = await call<EnterResult>('/api/auth', { method: 'POST', body: JSON.stringify({ email: email.trim().toLowerCase(), password, name: name.trim() }) });
  let restored = false;
  if (d.backup && Object.keys(d.backup).length) {
    const items: Record<string, string> = {};
    for (const [k, v] of Object.entries(d.backup)) if (!LOCAL.has(k) && typeof v === 'string') items[k] = v;
    await setMany(items);
    restored = true;
  }
  if (d.sub) await setItem('subscription', JSON.stringify(d.sub));
  await setMany({ [AUTH.token]: d.token, [AUTH.email]: d.email });
  if (!restored) schedule(5_000);
  return { restored, isNew: d.isNew, name: d.name };
}

/** copies everything to her account now */
export async function backupNow(): Promise<boolean> {
  const token = await getToken();
  if (!token) return false;
  const all = await allItems();
  const data: Record<string, string> = {};
  for (const [k, v] of Object.entries(all)) if (!LOCAL.has(k) && v != null) data[k] = v;
  try {
    await call('/api/backup', { method: 'POST', body: JSON.stringify({ data }) }, token);
    dirty = false;
    return true;
  } catch (e) {
    if ((e as { status?: number }).status === 401) await forget();
    return false;
  }
}

/** the subscription on her account (paid on another device) */
export async function refreshMe(): Promise<Me | null> {
  const token = await getToken();
  if (!token) return null;
  try {
    const me = await call<Me>('/api/me', {}, token);
    if (me.sub) await setItem('subscription', JSON.stringify(me.sub));
    return me;
  } catch (e) {
    if ((e as { status?: number }).status === 401) await forget();
    return null;
  }
}

async function forget() { await removeItem(AUTH.token); await removeItem(AUTH.email); }

/** signs out on this device (her account and its copy stay) */
export async function signOut() {
  await backupNow();
  const token = await getToken();
  if (token) call('/api/logout', { method: 'POST' }, token).catch(() => {});
  await forget();
}

/** deletes her account and everything copied to it */
export async function deleteAccount(): Promise<boolean> {
  const token = await getToken();
  if (!token) return true;
  try { await call('/api/account', { method: 'DELETE' }, token); await forget(); return true; } catch { return false; }
}

/** the token for paid requests (the website's payment) */
export const authHeader = async (): Promise<Record<string, string>> => {
  const t = await getToken();
  return t ? { Authorization: 'Bearer ' + t } : {};
};

// ---- copying changes: a few minutes after the last change, and when she leaves the app
let dirty = false;
let timer: ReturnType<typeof setTimeout> | null = null;
function schedule(ms = 3 * 60_000) {
  if (timer) return;
  timer = setTimeout(() => { timer = null; if (dirty || ms < 60_000) backupNow(); }, ms);
}
let started = false;
export function startSync() {
  if (started) return;
  started = true;
  onWrite(key => { if (LOCAL.has(key)) return; dirty = true; schedule(); });
  AppState.addEventListener('change', s => { if (s !== 'active' && dirty) backupNow(); });
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && dirty) backupNow(); });
  }
  refreshMe();
}
