// Girly Care: served only on its own domain (every other address redirects there), with security headers.
const HOST = 'girlycare.vorqia.net';
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'sha256-5eMP8fK3rlsrQMv6UQLqlxhdHIm8BKKdAelmwIIPCNc='",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self' data: blob:",
  "connect-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');
const SECURITY = {
  'Content-Security-Policy': CSP,
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
};
// ---- WAYL payment (web only). Secrets live in the Pages project settings, never in the app:
//      WAYL_KEY (merchant token from Wayl), optional WAYL_ENV ("live" | "test", default live), WAYL_PRICE_IQD (default 13000).
const WAYL = 'https://api.thewayl.com/api/v1';
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...SECURITY } });
const PAID_STATES = ['Complete', 'Delivered'];
// ---- Accounts (email + password). KV (STATS namespace) keys:
//      u:<email> → { salt, hash, name, created, sub? }   b:<email> → her data copy (JSON)   t:<token> → email (1 year)
const enc = new TextEncoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const randHex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
async function hashPw(password, saltB64) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const salt = Uint8Array.from(atob(saltB64), c => c.charCodeAt(0));
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 10000 }, key, 256));
}
const cleanEmail = e => String(e || '').trim().toLowerCase();
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
async function whoIs(request, env) {
  const t = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!/^[a-f0-9]{64}$/.test(t) || !env.STATS) return null;
  return env.STATS.get('t:' + t);
}
async function newToken(env, email) {
  const t = randHex(32);
  await env.STATS.put('t:' + t, email, { expirationTtl: 60 * 60 * 24 * 365 });
  return t;
}
async function getUser(env, email) { return env.STATS.get('u:' + email, 'json'); }
async function accountApi(request, env, url) {
  const p = url.pathname;
  if (!['/api/auth', '/api/me', '/api/backup', '/api/logout', '/api/account'].includes(p)) return null;
  if (!env.STATS) return json({ error: 'not-ready' }, 503);
  if (p === '/api/auth' && request.method === 'POST') {
    const b = await request.json().catch(() => ({}));
    const email = cleanEmail(b.email), password = String(b.password || '');
    if (!EMAIL_RE.test(email)) return json({ error: 'bad-email' }, 400);
    if (password.length < 6 || password.length > 64) return json({ error: 'bad-password' }, 400);
    let user = await getUser(env, email), isNew = false;
    if (!user) {
      const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
      user = { salt, hash: await hashPw(password, salt), name: String(b.name || '').slice(0, 24), created: new Date().toISOString() };
      await env.STATS.put('u:' + email, JSON.stringify(user));
      isNew = true;
    } else if (!sameText(await hashPw(password, user.salt), user.hash)) {
      return json({ error: 'wrong-password' }, 401);
    }
    const token = await newToken(env, email);
    const backup = isNew ? null : await env.STATS.get('b:' + email, 'json');
    return json({ token, email, name: user.name, sub: user.sub || null, backup, isNew });
  }
  const email = await whoIs(request, env);
  if (!email) return json({ error: 'signed-out' }, 401);
  if (p === '/api/me' && request.method === 'GET') {
    const user = await getUser(env, email);
    if (!user) return json({ error: 'signed-out' }, 401);
    return json({ email, name: user.name, sub: user.sub || null });
  }
  if (p === '/api/backup' && request.method === 'POST') {
    const text = await request.text();
    if (text.length > 4_000_000) return json({ error: 'too-big' }, 413);
    let data;
    try { data = JSON.parse(text).data; } catch { return json({ error: 'bad-data' }, 400); }
    if (!data || typeof data !== 'object') return json({ error: 'bad-data' }, 400);
    await env.STATS.put('b:' + email, JSON.stringify(data));
    return json({ ok: true });
  }
  if (p === '/api/logout' && request.method === 'POST') {
    const t = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    await env.STATS.delete('t:' + t);
    return json({ ok: true });
  }
  if (p === '/api/account' && request.method === 'DELETE') {
    const t = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    await Promise.all([env.STATS.delete('u:' + email), env.STATS.delete('b:' + email), env.STATS.delete('t:' + t)]);
    return json({ ok: true });
  }
  return json({ error: 'not-found' }, 404);
}

async function payApi(request, env, url) {
  // the key's name is matched without caring about upper or lower case (WAYL_KEY, Wayl_Key…)
  const keyName = Object.keys(env).find(k => k.toUpperCase() === 'WAYL_KEY');
  const key = keyName ? String(env[keyName]).trim() : '';
  if (!key) return json({ error: 'payment-not-ready' }, 503);
  // WAYL requires a webhook address; payment is confirmed by GET /api/pay/{ref}, so the hook only acknowledges
  if (url.pathname === '/api/wayl-hook') return json({ ok: true });
  const auth = { 'X-WAYL-AUTHENTICATION': key, 'Content-Type': 'application/json' };
  if (url.pathname === '/api/pay' && request.method === 'POST') {
    const price = Math.max(1000, parseInt(env.WAYL_PRICE_IQD || '13000', 10));
    const rnd = crypto.getRandomValues(new Uint8Array(6));
    const ref = 'GC-' + Date.now().toString(36).toUpperCase() + '-' + [...rnd].map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    const who = await whoIs(request, env);
    const r = await fetch(WAYL + '/links', { method: 'POST', headers: auth, body: JSON.stringify({
      env: env.WAYL_ENV || 'live', referenceId: ref, total: price, currency: 'IQD',
      ...(who ? { customParameter: 'u:' + who } : {}),
      lineItem: [{ label: 'Girly Care - yearly subscription', amount: price, type: 'increase' }],
      redirectionUrl: `https://${HOST}/subscribe`, linkExpiresIn: '1h',
      webhookUrl: `https://${HOST}/api/wayl-hook`, webhookSecret: 'gc-' + ref.toLowerCase(),
    }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.data || !d.data.url) return json({ error: 'wayl', status: r.status, msg: d.message || d.msg || d.error || null }, 400);
    return json({ ref, url: d.data.url, total: price });
  }
  const m = url.pathname.match(/^\/api\/pay\/(GC-[A-Z0-9-]{6,40})$/);
  if (m && request.method === 'GET') {
    const r = await fetch(WAYL + '/links/' + encodeURIComponent(m[1]), { headers: auth });
    if (r.status === 404) return json({ paid: false, status: 'NotFound' });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.data) return json({ error: 'wayl', status: r.status }, 502);
    const paid = PAID_STATES.includes(d.data.status);
    // a paid link made from her account: the year belongs to the account, on every device
    if (paid) {
      const owner = String(d.data.customParameter || '').startsWith('u:') ? d.data.customParameter.slice(2) : await whoIs(request, env);
      const user = owner ? await getUser(env, owner) : null;
      if (user && (!user.sub || user.sub.ref !== m[1])) {
        user.sub = { plan: 'year', since: d.data.completedAt || d.data.updatedAt || new Date().toISOString(), ref: m[1] };
        await env.STATS.put('u:' + owner, JSON.stringify(user));
      }
    }
    return json({ paid, status: d.data.status, since: paid ? (d.data.completedAt || d.data.updatedAt) : null });
  }
  return json({ error: 'not-found' }, 404);
}

// ---- Beta counters (anonymous). Each event is one KV key "e:<day>:<type>:<device>:<random>", so
//      nothing is overwritten when many people act at once; the admin page counts the keys.
//      Types: view (opened the download page, once a day per browser), dl (download / install tap),
//      open (app opened, once a day per device), new (first open ever). STATS = KV binding, ADMIN_PASS = secret.
const DEVICES = /^(android|ios|appstore-iphone|web-iphone|web-android|web-pc|home-iphone|home-android|home-pc|iphone|pc)$/;
const day = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10); // Baghdad date
function uaDevice(request) {
  const ua = request.headers.get('User-Agent') || '';
  return /iPhone|iPad|iPod/i.test(ua) ? 'iphone' : /Android/i.test(ua) ? 'android' : 'pc';
}
const BOT = /bot|crawl|spider|facebookexternalhit|Facebot|WhatsApp|TelegramBot|Slackbot|Discordbot|preview|HeadlessChrome|curl|wget|python/i;
async function count(env, type, device, request) {
  if (!env.STATS) return;
  if (request && BOT.test(request.headers.get('User-Agent') || '')) return; // link previews and robots are not people
  const rnd = [...crypto.getRandomValues(new Uint8Array(5))].map(b => b.toString(16).padStart(2, '0')).join('');
  try { await env.STATS.put(`e:${day()}:${type}:${device}:${rnd}`, '', { expirationTtl: 60 * 60 * 24 * 400 }); } catch { /* counting never blocks the app */ }
}
function sameText(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}
async function waylPayments(env) {
  const keyName = Object.keys(env).find(k => k.toUpperCase() === 'WAYL_KEY');
  if (!keyName) return null;
  const auth = { 'X-WAYL-AUTHENTICATION': String(env[keyName]).trim() };
  const out = { links: 0, paid: 0, amount: 0, list: [] };
  for (let skip = 0; skip < 5000; skip += 100) {
    const r = await fetch(`${WAYL}/links?take=100&skip=${skip}`, { headers: auth });
    if (!r.ok) { out.error = r.status; break; }
    const d = await r.json().catch(() => ({}));
    const rows = Array.isArray(d.data) ? d.data : [];
    for (const l of rows) {
      if (!String(l.referenceId || '').startsWith('GC-')) continue;
      if (l.env && l.env !== 'live') continue;
      out.links++;
      if (PAID_STATES.includes(l.status)) {
        out.paid++;
        out.amount += Number(l.total) || 0;
        out.list.push({ at: l.completedAt || l.updatedAt, total: Number(l.total) || 0, method: l.paymentMethod || '' });
      }
    }
    if (rows.length < 100) break;
  }
  return out;
}
async function statsApi(request, env, url) {
  const p = url.pathname;
  if (p === '/api/ev' && request.method === 'POST') {
    const b = await request.json().catch(() => ({}));
    const dev = DEVICES.test(String(b.p || '')) ? b.p : 'other';
    if (b.e === 'open') {
      await count(env, 'open', dev, request);
      if (b.first === true) await count(env, 'new', dev, request);
    }
    if (b.e === 'install') await count(env, 'dl', dev, request);
    return json({ ok: true });
  }
  if (p === '/api/stats' && request.method === 'GET') {
    const given = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    if (!env.ADMIN_PASS || !sameText(given, String(env.ADMIN_PASS))) return json({ error: 'wrong-password' }, 401);
    const totals = {}, days = {};
    let cursor, pages = 0;
    if (env.STATS) do {
      const r = await env.STATS.list({ prefix: 'e:', cursor });
      for (const k of r.keys) {
        const [, d, type, dev] = k.name.split(':');
        totals[type] ??= { all: 0, by: {} };
        totals[type].all++;
        totals[type].by[dev] = (totals[type].by[dev] || 0) + 1;
        days[d] ??= {};
        days[d][type] = (days[d][type] || 0) + 1;
      }
      cursor = r.list_complete ? undefined : r.cursor;
    } while (cursor && ++pages < 100);
    let accounts = 0, c2, n2 = 0;
    if (env.STATS) do {
      const r = await env.STATS.list({ prefix: 'u:', cursor: c2 });
      accounts += r.keys.length;
      c2 = r.list_complete ? undefined : r.cursor;
    } while (c2 && ++n2 < 50);
    const pay = await waylPayments(env).catch(() => null);
    return json({ today: day(), totals, days, pay, accounts, price: parseInt(env.WAYL_PRICE_IQD || '13000', 10) });
  }
  return null;
}

// Per-IP limits (password guessing, and spam that would use up the free KV writes).
// Kept in the edge cache, which costs no KV writes; counts are per data centre and approximate.
const LIMITS = { auth: [10, 600], admin: [8, 600], pay: [10, 600], ev: [30, 600], dl: [20, 600], acct: [60, 600] };
async function tooMany(request, bucket) {
  const [max, ttl] = LIMITS[bucket];
  const ip = request.headers.get('cf-connecting-ip') || 'x';
  const key = new Request(`https://${HOST}/__rl/${bucket}/${encodeURIComponent(ip)}`);
  const cache = caches.default;
  const hit = await cache.match(key);
  const n = hit ? Number(await hit.text()) || 0 : 0;
  if (n >= max) return true;
  await cache.put(key, new Response(String(n + 1), { headers: { 'Cache-Control': `max-age=${ttl}` } }));
  return false;
}
function bucketFor(path, method) {
  if (path === '/api/auth') return 'auth';
  if (path === '/api/stats') return 'admin';
  if (path === '/api/pay' && method === 'POST') return 'pay';
  if (path === '/api/ev') return 'ev';
  if (path === '/api/backup' || path === '/api/account' || path === '/api/me') return 'acct';
  return null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname !== HOST) {
      return Response.redirect(`https://${HOST}${url.pathname}${url.search}`, 301);
    }
    if (url.pathname.startsWith('/api/')) {
      const bk = bucketFor(url.pathname, request.method);
      if (bk && await tooMany(request, bk)) return new Response(JSON.stringify({ error: 'too-many' }), { status: 429, headers: { 'Content-Type': 'application/json', 'Retry-After': '600' } });
    }
    if (url.pathname.startsWith('/api/')) return (await statsApi(request, env, url)) || (await accountApi(request, env, url)) || payApi(request, env, url);
    // download links: counted, then sent on
    if (url.pathname === '/dl/android') {
      if (!(await tooMany(request, 'dl'))) await count(env, 'dl', 'android', request);
      return Response.redirect(`https://${HOST}/GirlyCare.apk`, 302);
    }
    if (url.pathname === '/dl/web') {
      if (!(await tooMany(request, 'dl'))) await count(env, 'dl', uaDevice(request) === 'iphone' ? 'home-iphone' : 'web-' + uaDevice(request), request);
      return Response.redirect(`https://${HOST}/`, 302);
    }
    // the download page: one "view" per browser per day
    if ((url.pathname === '/get' || url.pathname === '/get/') && request.method === 'GET' && !/(^|;\s*)gcv=/.test(request.headers.get('Cookie') || '')) {
      const res = await env.ASSETS.fetch(request);
      const out = new Response(res.body, res);
      for (const [k, v] of Object.entries(SECURITY)) out.headers.set(k, v);
      out.headers.set('Cache-Control', 'no-store');
      if (res.ok) {
        out.headers.append('Set-Cookie', 'gcv=1; Max-Age=86400; Path=/get; Secure; HttpOnly; SameSite=Lax');
        await count(env, 'view', uaDevice(request), request);
      }
      return out;
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    const res = await env.ASSETS.fetch(request);
    const out = new Response(res.body, res);
    out.headers.delete('Access-Control-Allow-Origin');
    for (const [k, v] of Object.entries(SECURITY)) out.headers.set(k, v);
    const p = url.pathname;
    if (p === '/sw.js') out.headers.set('Cache-Control', 'no-cache');
    else if (p === '/manifest.webmanifest') out.headers.set('Content-Type', 'application/manifest+json');
    else if (p.startsWith('/_expo/') || p.startsWith('/assets/')) out.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    else if (p.startsWith('/admin')) { out.headers.set('Cache-Control', 'no-store'); out.headers.set('X-Robots-Tag', 'noindex, nofollow'); }
    else if (p.startsWith('/get')) out.headers.set('Cache-Control', 'no-store');
    return out;
  },
};
