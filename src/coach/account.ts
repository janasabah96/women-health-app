// «حسابي»: email + password on the coach server, holding a copy of everything the app saved on the phone,
// so a new or reset phone gets it all back by signing in. The password never leaves the phone except to the server
// over HTTPS, where it is stored as a PBKDF2 hash. There is no email check or password reset yet.
import { useEffect } from 'react';
import { allItems, setItem } from '../lib/storage';
import { readJSON, writeJSON } from '../lib/store';
import { backup, signIn, signUp } from './api';
import { myCode, setMyCode } from './social';
import { CK } from './store';

export interface Account { email: string; token: string; backedUp: number }

/** everything saved on the phone except the sign-in itself and the phone's secret */
async function collect(): Promise<Record<string, string | null>> {
  const all = await allItems();
  delete all[CK.account];
  delete all[CK.myKey];
  return all;
}

export const loadAccount = () => readJSON<Account | null>(CK.account, null);

export async function createAccount(email: string, password: string): Promise<Account> {
  const r = await signUp(email.trim().toLowerCase(), password, await myCode(), await collect());
  const acc = { email: email.trim().toLowerCase(), token: r.token, backedUp: r.updated };
  await writeJSON(CK.account, acc);
  return acc;
}

/** signs in and puts the saved copy back on this phone (her ID comes back with it) */
export async function logIn(email: string, password: string): Promise<Account> {
  const r = await signIn(email.trim().toLowerCase(), password);
  for (const [k, v] of Object.entries(r.data ?? {})) if (v != null && k !== CK.account && k !== CK.myKey) await setItem(k, v);
  await setMyCode(r.code);
  if (r.key) await writeJSON(CK.myKey, r.key);
  const acc = { email: email.trim().toLowerCase(), token: r.token, backedUp: r.updated };
  await writeJSON(CK.account, acc);
  return acc;
}

export async function saveNow(): Promise<Account | null> {
  const acc = await loadAccount();
  if (!acc) return null;
  const r = await backup(acc.token, await collect());
  const next = { ...acc, backedUp: r.updated };
  await writeJSON(CK.account, next);
  return next;
}

export const logOut = () => writeJSON(CK.account, null);

let lastTry = 0;
/** keeps the copy fresh: at most every 3 hours while she uses the coach */
export function useAutoBackup() {
  useEffect(() => {
    if (Date.now() - lastTry < 10 * 60000) return;
    lastTry = Date.now();
    loadAccount().then(acc => {
      if (acc && Date.now() - acc.backedUp > 3 * 3600_000) saveNow().catch(() => { /* offline: next time */ });
    });
  }, []);
}
