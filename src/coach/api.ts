// The coach's small server (a Cloudflare Worker, server/coach-worker.js): meal photo analysis,
// and group step competitions between people's codes.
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

export const registerUser = (code: string, name: string) => call<{ ok: true }>('/user', { code, name });
/** only walked steps (health store or motion sensor); the server caps impossible jumps */
export const postSteps = (code: string, steps: number, source: 'health' | 'sensor') => call<{ ok: true; steps: number }>('/steps', { code, steps, source });
export const createComp = (code: string, name: string, invite: string[], steps: number, hours = 24) =>
  call<{ ok: true; id: string }>('/comp/create', { code, name, invite, steps, hours });
export const joinComp = (id: string, code: string, steps: number) => call<{ ok: true }>('/comp/join', { id, code, steps });
export const declineComp = (id: string, code: string) => call<{ ok: true }>('/comp/decline', { id, code });
export const listComps = (code: string) => call<{ comps: Comp[]; now: number }>(`/comps?code=${encodeURIComponent(code)}`);
