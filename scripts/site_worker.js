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
async function payApi(request, env, url) {
  if (!env.WAYL_KEY) return json({ error: 'payment-not-ready' }, 503);
  const auth = { 'X-WAYL-AUTHENTICATION': env.WAYL_KEY, 'Content-Type': 'application/json' };
  if (url.pathname === '/api/pay' && request.method === 'POST') {
    const price = Math.max(1000, parseInt(env.WAYL_PRICE_IQD || '13000', 10));
    const rnd = crypto.getRandomValues(new Uint8Array(6));
    const ref = 'GC-' + Date.now().toString(36).toUpperCase() + '-' + [...rnd].map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    const r = await fetch(WAYL + '/links', { method: 'POST', headers: auth, body: JSON.stringify({
      env: env.WAYL_ENV || 'live', referenceId: ref, total: price, currency: 'IQD',
      lineItem: [{ label: 'Girly Care - yearly subscription', amount: price, type: 'increase' }],
      redirectionUrl: `https://${HOST}/subscribe`, linkExpiresIn: '1h',
    }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.data || !d.data.url) return json({ error: 'wayl', status: r.status }, 502);
    return json({ ref, url: d.data.url, total: price });
  }
  const m = url.pathname.match(/^\/api\/pay\/(GC-[A-Z0-9-]{6,40})$/);
  if (m && request.method === 'GET') {
    const r = await fetch(WAYL + '/links/' + encodeURIComponent(m[1]), { headers: auth });
    if (r.status === 404) return json({ paid: false, status: 'NotFound' });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.data) return json({ error: 'wayl', status: r.status }, 502);
    const paid = PAID_STATES.includes(d.data.status);
    return json({ paid, status: d.data.status, since: paid ? (d.data.completedAt || d.data.updatedAt) : null });
  }
  return json({ error: 'not-found' }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname !== HOST) {
      return Response.redirect(`https://${HOST}${url.pathname}${url.search}`, 301);
    }
    if (url.pathname.startsWith('/api/')) return payApi(request, env, url);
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
    return out;
  },
};
