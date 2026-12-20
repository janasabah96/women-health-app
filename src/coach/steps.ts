// Today's steps: the phone's own step counter (Expo Pedometer) plus steps she types in from Samsung Health,
// Apple Health or a watch. iOS can read the whole day from the motion chip; Android counts while the app is open.
import { Pedometer } from 'expo-sensors';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { readJSON, writeJSON } from '../lib/store';
import { CK, today } from './store';

type Day = { sensor: number; manual: number };
type Log = Record<string, Day>;

export function useSteps() {
  const [day, setDay] = useState<Day>({ sensor: 0, manual: 0 });
  const [sensor, setSensor] = useState<'on' | 'off' | 'denied' | 'checking'>('checking');
  const [ready, setReady] = useState(false);
  const dayRef = useRef(day);
  dayRef.current = day;

  const save = (next: Day) => {
    setDay(next);
    readJSON<Log>(CK.steps, {}).then(log => {
      const key = today();
      // keep two weeks
      const keep = Object.fromEntries(Object.entries({ ...log, [key]: next }).sort().slice(-14));
      writeJSON(CK.steps, keep);
    });
  };

  useEffect(() => {
    let sub: { remove: () => void } | null = null;
    let alive = true;
    (async () => {
      const log = await readJSON<Log>(CK.steps, {});
      const saved = log[today()] ?? { sensor: 0, manual: 0 };
      if (alive) { setDay(saved); setReady(true); }
      if (Platform.OS === 'web') return alive && setSensor('off');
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
          const r = await Pedometer.getStepCountAsync(start, new Date());
          base = r.steps;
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
      readJSON<Log>(CK.steps, {}).then(log => writeJSON(CK.steps, { ...log, [today()]: dayRef.current }));
    };
  }, []);

  return {
    steps: day.sensor + day.manual,
    /** false until today's saved count is read */
    ready,
    sensor,
    /** add steps she read from another app or a watch */
    addManual: (n: number) => save({ ...dayRef.current, manual: Math.max(0, dayRef.current.manual + n) }),
    setManual: (n: number) => save({ ...dayRef.current, manual: Math.max(0, n) }),
  };
}
