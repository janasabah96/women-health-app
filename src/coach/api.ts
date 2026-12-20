// The coach's small server (a Cloudflare Worker, server/coach-worker.js): meal photo analysis,
// and group step competitions between people's codes.
import { myKey } from './social';

export const API = 'https://girlycare-coach-api.girlycare.workers.dev';

async function call<T>(path: string, body?: unknown, timeoutMs = 20000): Promise<T> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch(API + path, body === undefined ? { signal: ctl.signal } : {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal,
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((data as { error?: string }).error || `HTTP ${r.status}`);
    return data as T;
  } finally {
    clearTimeout(timer);
  }
}

// ── meal photos ──
export interface FoodGuess { ar: string; en: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; fried: boolean; sugary: boolean }
export interface MealGuess { dish_ar?: string; dish_en?: string; foods: FoodGuess[]; confidence?: 'high' | 'medium' | 'low'; not_food?: boolean }

/** what is on the plate, with grams and macros for each food, from the photo alone */
export const analyseMeal = (base64Jpeg: string) => call<MealGuess>('/meal', { image: base64Jpeg }, 45000);

export function mealTotals(m: MealGuess) {
  return m.foods.reduce((a, f) => ({ kcal: a.kcal + f.kcal, p: a.p + f.protein, c: a.c + f.carbs, f: a.f + f.fat }), { kcal: 0, p: 0, c: 0, f: 0 });
}

// ── group competitions ──
export interface Member { code: string; name: string; steps: number; status: 'invited' | 'joined' }
export interface FeedItem { id: number; t: number; kind: 'milestone' | 'start' | 'join'; code: string; name: string; steps: number }
export interface Comp { id: string; name: string; owner: string; ownerName: string; starts: number; ends: number; my: 'invited' | 'joined'; members: Member[]; feed: FeedItem[] }

/** a change for her ID: signed with this phone's key, which the server checks */
const signed = async <T>(path: string, body: Record<string, unknown>) => call<T>(path, { ...body, key: await myKey() });

export const registerUser = (code: string, name: string) => signed<{ ok: true }>('/user', { code, name });
/** only walked steps (health store or motion sensor); the server caps impossible jumps */
export const postSteps = (code: string, steps: number, source: 'health' | 'sensor') => signed<{ ok: true; steps: number }>('/steps', { code, steps, source });
export const createComp = (code: string, name: string, invite: string[], steps: number, hours = 24) =>
  signed<{ ok: true; id: string }>('/comp/create', { code, name, invite, steps, hours });
export const joinComp = (id: string, code: string, steps: number) => signed<{ ok: true }>('/comp/join', { id, code, steps });
export const declineComp = (id: string, code: string) => signed<{ ok: true }>('/comp/decline', { id, code });
export const listComps = (code: string) => call<{ comps: Comp[]; now: number }>(`/comps?code=${encodeURIComponent(code)}`);

// ── her ID and profile ──
export const codeFree = (code: string) => call<{ free: boolean }>(`/code/check?code=${encodeURIComponent(code)}`);
/** throws 'taken' when someone else has it */
export const renameCode = (code: string, to: string) => signed<{ ok: true; code: string }>('/code/rename', { code, to });
export interface Record_ { code: string; name: string; played: number; won: number; live: number }
export const loadRecord = (code: string) => call<Record_>(`/profile?code=${encodeURIComponent(code)}`);

// ── account (email + password): a copy of everything saved on the phone ──
export const signUp = async (email: string, password: string, code: string, data: Record<string, string | null>) =>
  signed<{ ok: true; token: string; updated: number }>('/account/register', { email, password, code, data });
export const signIn = (email: string, password: string) =>
  call<{ ok: true; token: string; code: string; key: string | null; data: Record<string, string | null>; updated: number }>('/account/login', { email, password });
export const backup = (token: string, data: Record<string, string | null>) => call<{ ok: true; updated: number }>('/account/backup', { token, data }, 30000);
