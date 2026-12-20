// Today's steps, counted only from walking: the phone's health store (Health Connect on Android,
// Apple Health on iPhone, so watches and closed-app walking count too) or, without it, the phone's
// own motion sensor. Nobody can type steps in on the phone. In the web trial, which has no sensor,
// steps are entered by hand and marked as a demo: they open games there but never count in a competition.
import { Pedometer } from 'expo-sensors';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { readJSON, writeJSON } from '../lib/store';
import { connectHealth, healthStepsToday, type HealthStatus } from './health';
import { CK, today } from './store';

type Day = { sensor: number; health: number; demo: number };
type Log = Record<string, Partial<Day> & { manual?: number }>;
export type StepSource = 'health' | 'sensor' | 'demo' | 'none';

const HEALTH_ON = 'coachHealthOn';
const EMPTY: Day = { sensor: 0, health: 0, demo: 0 };
export const IS_DEMO = Platform.OS === 'web';

export function useSteps() {
  const [day, setDay] = useState<Day>(EMPTY);
  const [sensor, setSensor] = useState<'on' | 'off' | 'denied' | 'checking'>('checking');
  const [health, setHealth] = useState<HealthStatus | 'off'>('off');
  const [ready, setReady] = useState(false);
  const dayRef = useRef(day);
  dayRef.current = day;

  const save = useCallback((next: Day) => {
    setDay(next);
    readJSON<Log>(CK.steps, {}).then(log => {
      // keep two weeks
      writeJSON(CK.steps, Object.fromEntries(Object.entries({ ...log, [today()]: next }).sort().slice(-14)));
    });
  }, []);

  const readHealth = useCallback(async () => {
    const n = await healthStepsToday();
    if (n === null) return;
    setHealth('ok');
    if (n !== dayRef.current.health) save({ ...dayRef.current, health: n });
  }, [save]);

  useEffect(() => {
    let sub: { remove: () => void } | null = null;
    let poll: ReturnType<typeof setInterval> | null = null;
    let alive = true;
    const appSub = AppState.addEventListener('change', s => { if (s === 'active') readHealth(); });
    (async () => {
      const log = await readJSON<Log>(CK.steps, {});
      const s = log[today()] ?? {};
      // older saves kept typed-in steps as `manual`; they no longer count on the phone
      const saved: Day = { sensor: s.sensor ?? 0, health: s.health ?? 0, demo: IS_DEMO ? (s.demo ?? s.manual ?? 0) : 0 };
      if (alive) { setDay(saved); setReady(true); }
      if (IS_DEMO) return alive && setSensor('off');
      // the health store, once she has allowed it, read every minute and when the app comes back
      if (await readJSON<boolean>(HEALTH_ON, false)) { await readHealth(); poll = setInterval(readHealth, 60_000); }
      try {
        if (!(await Pedometer.isAvailableAsync())) return alive && setSensor('off');
        const perm = await Pedometer.requestPermissionsAsync();
        if (!perm.granted) return alive && setSensor('denied');
        if (!alive) return;
        setSensor('on');
        let base = saved.sensor;
        if (Platform.OS === 'ios') {
          const start = new Date();
          start.setHours(0, 0, 0, 0);
          base = (await Pedometer.getStepCountAsync(start, new Date())).steps;
          if (alive) save({ ...dayRef.current, sensor: base });
        }
        let lastSaved = 0;
        sub = Pedometer.watchStepCount(r => {
          const next = { ...dayRef.current, sensor: base + r.steps };
          setDay(next);
          if (Date.now() - lastSaved > 15000) { lastSaved = Date.now(); save(next); }
        });
      } catch {
        if (alive) setSensor('off');
      }
    })();
    return () => {
      alive = false;
      sub?.remove();
      appSub.remove();
      if (poll) clearInterval(poll);
      readJSON<Log>(CK.steps, {}).then(log => writeJSON(CK.steps, { ...log, [today()]: dayRef.current }));
    };
  }, [readHealth, save]);

  const source: StepSource = IS_DEMO ? 'demo' : day.health > 0 && day.health >= day.sensor ? 'health' : sensor === 'on' ? 'sensor' : health === 'ok' ? 'health' : 'none';
  return {
    /** the higher of the health store and the phone's sensor (they count the same walking) */
    steps: IS_DEMO ? day.demo : Math.max(day.health, day.sensor),
    /** false until today's saved count is read */
    ready,
    sensor,
    health,
    source,
    /** walked steps from a sensor or health store; demo steps never are */
    trusted: !IS_DEMO,
    /** asks to read steps from Health Connect / Apple Health */
    connect: async () => {
      const r = await connectHealth();
      setHealth(r);
      if (r === 'ok') { await writeJSON(HEALTH_ON, true); await readHealth(); }
      return r;
    },
    /** web trial only: try the games without a step sensor */
    addDemo: (n: number) => { if (IS_DEMO) save({ ...dayRef.current, demo: Math.max(0, dayRef.current.demo + n) }); },
    clearDemo: () => { if (IS_DEMO) save({ ...dayRef.current, demo: 0 }); },
  };
}
