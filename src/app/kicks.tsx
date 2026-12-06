import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn, Card, H2, P, Page } from '../components/ui';
import { DATA, useStored } from '../lib/store';
import { C, F, shadow } from '../lib/theme';

const DAY = 864e5;
const hourLabel = (h: number) => `${h % 12 || 12} ${h < 12 ? 'ص' : 'م'}`;

/** Fetal movement counter: each tap is one movement; the last 24 hours are kept. */
export default function Kicks() {
  const [log, setLog] = useStored<number[]>(DATA.kicks, []);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(t);
  }, []);
  const recent = log.filter(t => now - t < DAY);
  const n = recent.length;
  const last = n ? recent[n - 1] : null;
  const mins = last ? Math.round((now - last) / 60000) : 0;
  const ago = !last ? '' : mins < 1 ? 'هسه' : mins < 60 ? `قبل ${mins} دقيقة` : `قبل ${Math.floor(mins / 60)} ساعة`;
  const word = n === 1 ? 'حركة وحدة' : n === 2 ? 'حركتين' : `${n} ${n <= 10 ? 'حركات' : 'حركة'}`;

  const byHour = new Map<string, { h: number; t: number; n: number }>();
  for (const t of recent) {
    const d = new Date(t);
    const k = `${d.toDateString()}-${d.getHours()}`;
    const r = byHour.get(k) ?? { h: d.getHours(), t, n: 0 };
    r.n++;
    byHour.set(k, r);
  }
  const rows = [...byHour.values()].sort((a, b) => b.t - a.t).slice(0, 8);
  const max = Math.max(1, ...rows.map(r => r.n));

  const kick = () => { const t = Date.now(); setNow(t); setLog(l => [...l.filter(x => t - x < DAY), t]); };

  return (
    <Page title="عدّاد حركة الجنين" back="/menu">
      <P center color={C.muted}>كلما تحسين بحركة أو ركلة، اضغطي على الدائرة 💜</P>
      <View style={{ alignItems: 'center', paddingVertical: 8 }}>
        <Pressable onPress={kick} accessibilityRole="button" accessibilityLabel={`سجّلي حركة. العدد خلال 24 ساعة: ${n}`} style={({ pressed }) => [styles.kick, pressed && { transform: [{ scale: 0.95 }] }]}>
          <Text style={{ fontSize: 30 }}>👣</Text>
          <Text style={styles.count}>{n}</Text>
          <Text style={styles.plus}>+1 حركة</Text>
        </Pressable>
      </View>
      <Text style={styles.summary} accessibilityLiveRegion="polite">{n ? `${word} خلال 24 ساعة · آخر وحدة ${ago}` : 'ابدئي العد من هسه 🌙'}</Text>
      <Btn kind="ghost" label="تراجعي عن آخر وحدة" disabled={!n} onPress={() => setLog(recent.slice(0, -1))} />
      <Card>
        <H2>آخر 24 ساعة</H2>
        {!n ? <P>بعد ما سجّلتِ حركات. ارتاحي على جنبكِ الأيسر وركّزي على حركته.</P> : null}
        {rows.map(r => (
          <View key={r.t} style={styles.bar}>
            <Text style={styles.barLabel}>{hourLabel(r.h)} – {hourLabel((r.h + 1) % 24)}</Text>
            <View style={styles.track}><View style={[styles.fill, { width: `${Math.round((r.n / max) * 100)}%` }]} /></View>
            <Text style={styles.barN}>{r.n}</Text>
          </View>
        ))}
      </Card>
      <P size={12} center color="#7D7590">كل طفل إله نمط حركة خاص بيه. إذا حسّيتي حركته قلّت أو تغيّرت عن المعتاد، لا تنتظرين، راجعي طبيبتكِ فوراً.</P>
    </Page>
  );
}

const styles = StyleSheet.create({
  kick: { width: 220, height: 220, borderRadius: 110, backgroundColor: '#A895DD', alignItems: 'center', justifyContent: 'center', gap: 2, ...shadow('#6E56A8', 0.35, 30, 14) },
  count: { fontFamily: F.title, fontSize: 64, lineHeight: 76, color: C.white },
  plus: { fontFamily: F.bodyMedium, fontSize: 13, color: C.white },
  summary: { fontFamily: F.bodySemi, fontSize: 14, color: '#5C4F86', textAlign: 'center' },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  barLabel: { width: 96, fontFamily: F.body, fontSize: 12.5, color: C.muted },
  track: { flex: 1, height: 10, borderRadius: 5, backgroundColor: '#EEE8F8', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5, backgroundColor: '#A895DD' },
  barN: { width: 28, textAlign: 'left', fontFamily: F.bodySemi, fontSize: 13, color: '#5C4F86' },
});
