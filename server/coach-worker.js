// «مدربي اليومي» server: a Cloudflare Worker.
//  - POST /meal            food photo → foods, grams and macros (Workers AI vision model)
//  - POST /user            register a code and name
//  - POST /steps           today's steps for a code (feeds every competition she is in)
//  - POST /comp/create     a 24-hour step competition, inviting codes
//  - POST /comp/join       accept an invitation
//  - GET  /comps?code=…    her competitions: members, steps, feed of milestones
// Competition data lives in one SQLite-backed Durable Object ("Hub"). Deploy: scripts/deploy-coach-api.sh
import { DurableObject } from 'cloudflare:workers';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...CORS } });
const CODE = /^GC-[A-Z0-9]{5}$/;
const MODELS = ['@cf/meta/llama-4-scout-17b-16e-instruct', '@cf/meta/llama-3.2-11b-vision-instruct'];

const MEAL_PROMPT = `You are a precise dietitian looking at a photo of a meal.
Identify every food and drink you can see. Estimate the cooked weight in grams of each from the plate size and portions,
then its calories, protein, carbohydrate and fat. Use typical Iraqi / Middle Eastern dishes when they fit
(e.g. timman rice, samoon bread, tikka, kebab, dolma, biryani, kubba, quzi, bamia, fasoulia, lentil soup, falafel, shawarma).
Reply with JSON only, no other text:
{"dish_ar":"اسم الوجبة بالعربي","dish_en":"name of the meal","foods":[{"ar":"الاسم بالعربي","en":"English name","grams":0,"kcal":0,"protein":0,"carbs":0,"fat":0,"fried":false,"sugary":false}],"confidence":"high|medium|low","not_food":false}
If the photo shows no food, reply {"not_food":true,"foods":[]}.`;

function parseJSON(text) {
  if (typeof text !== 'string') return text && typeof text === 'object' ? text : null;
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try { return JSON.parse(text.slice(a, b + 1)); } catch { return null; }
}

async function analyseMeal(req, env) {
  const body = await req.json().catch(() => null);
  const image = body && typeof body.image === 'string' ? body.image : '';
  if (!image || image.length > 2_000_000) return json({ error: 'image missing or too large' }, 400);
  const dataUrl = image.startsWith('data:') ? image : `data:image/jpeg;base64,${image}`;
  let lastErr = '';
  for (const model of MODELS) {
    try {
      if (model.includes('llama-3.2')) await env.AI.run(model, { prompt: 'agree' }).catch(() => {}); // licence, once per account
      const out = await env.AI.run(model, {
        messages: [{ role: 'user', content: [{ type: 'text', text: MEAL_PROMPT }, { type: 'image_url', image_url: { url: dataUrl } }] }],
        max_tokens: 900,
        temperature: 0.2,
      });
      const parsed = parseJSON(out && (out.response ?? out.result?.response ?? out));
      if (parsed && Array.isArray(parsed.foods)) {
        const num = v => Math.max(0, Math.round(Number(v) || 0));
        parsed.foods = parsed.foods.slice(0, 15).map(f => ({
          ar: String(f.ar || f.en || '').slice(0, 60), en: String(f.en || f.ar || '').slice(0, 60),
          grams: num(f.grams), kcal: num(f.kcal), protein: num(f.protein), carbs: num(f.carbs), fat: num(f.fat),
          fried: !!f.fried, sugary: !!f.sugary,
        }));
        return json({ ...parsed, model });
      }
      lastErr = 'unreadable answer';
    } catch (e) {
      lastErr = String(e && e.message || e).slice(0, 200);
    }
  }
  return json({ error: 'analysis failed', detail: lastErr }, 502);
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url);
    if (url.pathname === '/' || url.pathname === '/health') return json({ ok: true });
    if (url.pathname === '/meal' && req.method === 'POST') return analyseMeal(req, env);
    const hub = env.HUB.get(env.HUB.idFromName('hub'));
    return hub.fetch(req);
  },
};

export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS users (code TEXT PRIMARY KEY, name TEXT, updated INTEGER);
      CREATE TABLE IF NOT EXISTS comps (id TEXT PRIMARY KEY, name TEXT, owner TEXT, starts INTEGER, ends INTEGER);
      CREATE TABLE IF NOT EXISTS members (comp TEXT, code TEXT, status TEXT, steps INTEGER DEFAULT 0, mark INTEGER DEFAULT 0, PRIMARY KEY (comp, code));
      CREATE TABLE IF NOT EXISTS feed (id INTEGER PRIMARY KEY AUTOINCREMENT, comp TEXT, t INTEGER, kind TEXT, code TEXT, steps INTEGER);
    `);
    // last accepted count per person, for the plausibility check
    for (const col of ['steps INTEGER DEFAULT 0', 'last_at INTEGER DEFAULT 0']) {
      try { this.sql.exec(`ALTER TABLE users ADD COLUMN ${col}`); } catch { /* already there */ }
    }
  }

  name(code) {
    const r = this.sql.exec('SELECT name FROM users WHERE code = ?', code).toArray()[0];
    return r ? r.name : code;
  }

  /**
   * The count we believe: nobody walks faster than MAX_RATE steps a minute, so a jump bigger than
   * the minutes since the last report allow (plus a little for late syncing from a watch) is cut down.
   * A smaller number than before means a new day (the phone's count starts again at midnight).
   */
  plausible(code, sent, now) {
    const MAX_RATE = 220, BURST = 3000, DAY_MAX = 60000, FIRST_MAX = 30000;
    const u = this.sql.exec('SELECT steps, last_at FROM users WHERE code = ?', code).toArray()[0];
    let accepted;
    if (!u || !u.last_at) accepted = Math.min(sent, FIRST_MAX);
    else {
      const prev = sent < u.steps ? 0 : u.steps;
      const minutes = Math.max(0, (now - u.last_at) / 60000);
      accepted = Math.min(sent, prev + Math.round(minutes * MAX_RATE) + BURST, DAY_MAX);
    }
    this.sql.exec('INSERT INTO users (code, name, updated, steps, last_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(code) DO UPDATE SET steps = excluded.steps, last_at = excluded.last_at', code, code, now, accepted, now);
    return accepted;
  }

  /** today's last accepted count, or 0 when it is from another day */
  known(code, now) {
    const u = this.sql.exec('SELECT steps, last_at FROM users WHERE code = ?', code).toArray()[0];
    return u && now - u.last_at < 20 * 3600_000 ? u.steps : 0;
  }

  async fetch(req) {
    const url = new URL(req.url);
    const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
    const now = Date.now();
    const code = String(body.code || url.searchParams.get('code') || '').toUpperCase();
    if (!CODE.test(code)) return json({ error: 'bad code' }, 400);

    if (url.pathname === '/user') {
      const name = String(body.name || '').trim().slice(0, 30) || code;
      this.sql.exec('INSERT INTO users (code, name, updated) VALUES (?, ?, ?) ON CONFLICT(code) DO UPDATE SET name = excluded.name, updated = excluded.updated', code, name, now);
      return json({ ok: true });
    }

    if (url.pathname === '/steps') {
      // only walked steps: from the phone's health store or motion sensor, never typed in
      if (body.source !== 'health' && body.source !== 'sensor') return json({ error: 'steps must come from walking' }, 400);
      const sent = Math.max(0, Math.round(Number(body.steps) || 0));
      const accepted = this.plausible(code, sent, now);
      const active = this.sql.exec("SELECT m.comp, m.steps, m.mark FROM members m JOIN comps c ON c.id = m.comp WHERE m.code = ? AND m.status = 'joined' AND c.ends > ?", code, now).toArray();
      for (const m of active) {
        // steps only go up during a competition
        const s = Math.max(m.steps, accepted);
        const mark = Math.floor(s / 5000);
        this.sql.exec('UPDATE members SET steps = ?, mark = ? WHERE comp = ? AND code = ?', s, Math.max(mark, m.mark), m.comp, code);
        for (let k = m.mark + 1; k <= mark; k++) this.sql.exec("INSERT INTO feed (comp, t, kind, code, steps) VALUES (?, ?, 'milestone', ?, ?)", m.comp, now, code, k * 5000);
      }
      return json({ ok: true, steps: accepted, capped: accepted < sent, competitions: active.length });
    }

    if (url.pathname === '/comp/create') {
      const id = Array.from({ length: 6 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');
      const name = String(body.name || '').trim().slice(0, 40) || 'تحدي الخطوات';
      const hours = Math.max(1, Math.min(72, Number(body.hours) || 24));
      this.sql.exec('INSERT INTO comps (id, name, owner, starts, ends) VALUES (?, ?, ?, ?, ?)', id, name, code, now, now + hours * 3600_000);
      this.sql.exec("INSERT INTO members (comp, code, status, steps) VALUES (?, ?, 'joined', ?)", id, code, this.known(code, now));
      const invite = (Array.isArray(body.invite) ? body.invite : []).map(c => String(c).toUpperCase().trim()).filter(c => CODE.test(c) && c !== code).slice(0, 30);
      for (const c of invite) this.sql.exec("INSERT OR IGNORE INTO members (comp, code, status) VALUES (?, ?, 'invited')", id, c);
      this.sql.exec("INSERT INTO feed (comp, t, kind, code, steps) VALUES (?, ?, 'start', ?, 0)", id, now, code);
      return json({ ok: true, id });
    }

    if (url.pathname === '/comp/join') {
      const id = String(body.id || '').toUpperCase();
      const comp = this.sql.exec('SELECT * FROM comps WHERE id = ?', id).toArray()[0];
      if (!comp || comp.ends < now) return json({ error: 'not found or ended' }, 404);
      // joining by the competition id works too, not only by invitation
      this.sql.exec("INSERT INTO members (comp, code, status, steps) VALUES (?, ?, 'joined', ?) ON CONFLICT(comp, code) DO UPDATE SET status = 'joined'", id, code, this.known(code, now));
      this.sql.exec("INSERT INTO feed (comp, t, kind, code, steps) VALUES (?, ?, 'join', ?, 0)", id, now, code);
      return json({ ok: true });
    }

    if (url.pathname === '/comp/decline') {
      this.sql.exec("DELETE FROM members WHERE comp = ? AND code = ? AND status = 'invited'", String(body.id || '').toUpperCase(), code);
      return json({ ok: true });
    }

    if (url.pathname === '/comps') {
      const since = now - 48 * 3600_000;
      const comps = this.sql.exec('SELECT c.*, m.status AS my FROM comps c JOIN members m ON m.comp = c.id WHERE m.code = ? AND c.ends > ? ORDER BY c.ends DESC LIMIT 10', code, since).toArray();
      return json({
        now,
        comps: comps.map(c => ({
          id: c.id, name: c.name, owner: c.owner, ownerName: this.name(c.owner), starts: c.starts, ends: c.ends, my: c.my,
          members: this.sql.exec('SELECT code, status, steps FROM members WHERE comp = ? ORDER BY steps DESC', c.id).toArray().map(m => ({ ...m, name: this.name(m.code) })),
          feed: this.sql.exec('SELECT id, t, kind, code, steps FROM feed WHERE comp = ? ORDER BY id DESC LIMIT 40', c.id).toArray().map(f => ({ ...f, name: this.name(f.code) })),
        })),
      });
    }
    return json({ error: 'not found' }, 404);
  }
}
