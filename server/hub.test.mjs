// Run: npm test. Loads server/coach-worker.js with an in-memory SQLite in place of the Durable Object storage.
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
const src = readFileSync(new URL('./coach-worker.js', import.meta.url), 'utf8')
  .replace("import { DurableObject } from 'cloudflare:workers';", 'class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }');
const file = join(mkdtempSync(join(tmpdir(), 'hub-')), 'worker.mjs');
writeFileSync(file, src);
const { Hub } = await import(file);

test('IDs belong to one phone, are unique, wins are counted, accounts save and restore', async () => {
  const db = new DatabaseSync(':memory:');
  const sql = { exec(q, ...args) {
    const stmts = q.split(';').map(x => x.trim()).filter(Boolean);
    if (stmts.length > 1 && !args.length) { db.exec(q); return { toArray: () => [] }; }
    const st = db.prepare(q); const isSel = /^\s*SELECT/i.test(q);
    const rows = isSel ? st.all(...args) : (st.run(...args), []);
    return { toArray: () => rows.map(r => ({ ...r })) };
  } };
  const hub = new Hub({ storage: { sql, transactionSync: f => f() } }, {});
  const post = async (path, body) => { const r = await hub.fetch(new Request('https://x' + path, { method: 'POST', body: JSON.stringify(body) })); return [r.status, await r.json()]; };
  const get = async path => { const r = await hub.fetch(new Request('https://x' + path)); return [r.status, await r.json()]; };
  const K1 = 'a'.repeat(32), K2 = 'b'.repeat(32);
  assert.equal((await post('/user', { code: 'GC-AAAAA', name: 'Jana', key: K1 }))[0], 200);
  assert.equal((await post('/user', { code: 'GC-AAAAA', name: 'Evil', key: K2 }))[0], 403, 'other phone cannot act for the ID');
  assert.equal((await post('/user', { code: 'SARA', name: 'Sara', key: K2 }))[0], 200);
  assert.deepEqual((await get('/code/check?code=sara'))[1], { free: false });
  assert.equal((await post('/code/rename', { code: 'GC-AAAAA', key: K1, to: 'sara' }))[1].error, 'taken');
  assert.equal((await post('/code/rename', { code: 'GC-AAAAA', key: K1, to: 'jana_96' }))[1].code, 'JANA_96');
  assert.deepEqual((await get('/code/check?code=GC-AAAAA'))[1], { free: true });
  // competition: Jana wins
  await post('/steps', { code: 'JANA_96', key: K1, steps: 1000, source: 'health' });
  const [, c] = await post('/comp/create', { code: 'JANA_96', key: K1, name: 'x', invite: ['SARA'], hours: 1 });
  await post('/comp/join', { code: 'SARA', key: K2, id: c.id });
  await post('/steps', { code: 'JANA_96', key: K1, steps: 3000, source: 'health' });
  db.prepare('UPDATE comps SET ends = ?').run(Date.now() - 1);
  let [, p] = await get('/profile?code=JANA_96'); assert.equal(p.won, 1); assert.equal(p.played, 1);
  [, p] = await get('/profile?code=SARA'); assert.equal(p.won, 0); assert.equal(p.played, 1);
  // accounts
  let [s, a] = await post('/account/register', { email: 'X@Y.com', password: 'secret12', code: 'JANA_96', key: K1, data: { coachProfile: '{"name":"Jana"}' } });
  assert.equal(s, 200); assert.ok(a.token);
  assert.equal((await post('/account/register', { email: 'x@y.com', password: 'secret12', code: 'JANA_96', key: K1 }))[0], 409);
  assert.equal((await post('/account/register', { email: 'z@y.com', password: 'secret12', code: 'JANA_96', key: K2 }))[0], 403);
  assert.equal((await post('/account/login', { email: 'x@y.com', password: 'wrongpass' }))[0], 401);
  [s, a] = await post('/account/login', { email: 'x@y.com', password: 'secret12' });
  assert.equal(s, 200); assert.equal(a.code, 'JANA_96'); assert.equal(a.key, K1); assert.equal(a.data.coachProfile, '{"name":"Jana"}');
  assert.equal((await post('/account/backup', { token: a.token, data: { k: 'v' } }))[0], 200);
  [, a] = await post('/account/login', { email: 'x@y.com', password: 'secret12' }); assert.deepEqual(a.data, { k: 'v' });
  for (let i = 0; i < 5; i++) await post('/account/login', { email: 'x@y.com', password: 'nopenope' });
  assert.equal((await post('/account/login', { email: 'x@y.com', password: 'secret12' }))[0], 429, 'locked after 5 wrong tries');
});
