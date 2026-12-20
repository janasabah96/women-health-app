// Group step competitions: keeps her steps on the server, reads the competitions she is in or
// invited to every 30 seconds, and tells her (notification, or a banner on the web) each time
// someone in her group passes another 5,000 steps, plus the standings every few hours.
import { useCallback, useEffect, useRef, useState } from 'react';
import { tr } from '../lib/i18n';
import { readJSON, writeJSON } from '../lib/store';
import { listComps, postSteps, registerUser, type Comp, type FeedItem } from './api';
import { notifyNow } from './notify';
import type { StepSource } from './steps';

const SEEN = 'coachSeenFeed';
const STANDING = 'coachLastStanding';
const POLL_MS = 30_000;
const STANDING_MS = 3 * 3600_000;

const fmt = (n: number) => n.toLocaleString(tr('ar-IQ', 'en-GB'));

export function feedText(f: FeedItem, mine: string): string {
  const who = f.code === mine ? tr('انتِ', 'You') : f.name;
  if (f.kind === 'milestone') return tr(`🎉 ${who}: ${fmt(f.steps)} خطوة! يلا الكل نلحك 💪`, `🎉 ${who}: ${fmt(f.steps)} steps! Come on everyone, keep up 💪`);
  if (f.kind === 'join') return tr(`👋 ${who} ويانا بالمسابقة هسه`, `👋 ${who} joined`);
  return tr(`🏁 المسابقة بدت، والمنظم ${who}`, `🏁 ${who} started the competition`);
}

export const rank = (c: Comp) => c.members.filter(m => m.status === 'joined').sort((a, b) => b.steps - a.steps);

export function useCompetitions(code: string, name: string, steps: number, source: StepSource) {
  const [comps, setComps] = useState<Comp[] | null>(null);
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const lastPost = useRef({ steps: -1, at: 0 });
  const registered = useRef('');

  const refresh = useCallback(async () => {
    if (!code) return;
    try {
      if (registered.current !== code + name) { await registerUser(code, name); registered.current = code + name; }
      const r = await listComps(code);
      setComps(r.comps);
      setNow(r.now);
      setError(false);
      // news since she last looked: friends passing 5,000-step marks, people joining
      const seen = new Set(await readJSON<string[]>(SEEN, []));
      const fresh = r.comps.flatMap(c => c.feed.filter(f => !seen.has(`${c.id}:${f.id}`) && f.code !== code && f.kind !== 'start').map(f => ({ c, f })));
      const first = seen.size === 0;
      for (const { c, f } of r.comps.flatMap(c => c.feed.map(f => ({ c, f })))) seen.add(`${c.id}:${f.id}`);
      await writeJSON(SEEN, [...seen].slice(-400));
      if (!first && fresh.length) {
        const { c, f } = fresh[0];
        const text = feedText(f, code);
        setBanner(text);
        await notifyNow(c.name, text);
      }
      // the standings, every few hours while a competition runs
      const last = await readJSON<Record<string, number>>(STANDING, {});
      for (const c of r.comps) {
        if (c.my !== 'joined' || c.ends < r.now || Date.now() - (last[c.id] ?? c.starts) < STANDING_MS) continue;
        const list = rank(c).slice(0, 4).map((m, i) => `${i + 1}. ${m.code === code ? tr('انتِ', 'You') : m.name} ${fmt(m.steps)}`).join(' · ');
        await notifyNow(tr(`ترتيب ${c.name} 🏆`, `${c.name} standings 🏆`), list);
        last[c.id] = Date.now();
      }
      await writeJSON(STANDING, last);
    } catch {
      setError(true);
    }
  }, [code, name]);

  // her steps go up to the server at most once a minute
  useEffect(() => {
    // demo steps from the web trial never reach a competition
    if (!code || (source !== 'health' && source !== 'sensor')) return;
    if (steps === lastPost.current.steps || Date.now() - lastPost.current.at < 60_000) return;
    lastPost.current = { steps, at: Date.now() };
    postSteps(code, steps, source).then(refresh).catch(() => setError(true));
  }, [code, steps, source, refresh]);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, POLL_MS);
    const tick = setInterval(() => setNow(n => n + 1000), 1000);
    return () => { clearInterval(id); clearInterval(tick); };
  }, [refresh]);

  return { comps, now, error, refresh, banner, clearBanner: () => setBanner(null) };
}
