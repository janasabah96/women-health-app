import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Btn, Chips, Dialog, H2, Icon, ICON, P, Page, PREG_TABS } from '../components/ui';
import { LIBRARY } from '../knowledge/library';
import { getItem, KEYS, setItem } from '../lib/storage';
import { DATA, readJSON, useStored } from '../lib/store';
import { C, F } from '../lib/theme';

type Mode = 'preg' | 'post';
type Msg =
  | { kind: 'user'; text: string }
  | { kind: 'bot'; text: string; bold?: string; opts?: [string, string][] }
  | { kind: 'card'; level: 0 | 1 | 2; title: string; body: string; causes: string; advice: string; ctx: string };

const TRIAL_DAYS = 14;
const DAY = 864e5;
const AGES = [1, 3, 5, 7, 10, 14, 21, 30, 45, 60, 90, 120, 180, 270];
const LV = [
  { c: '#3FA36B', bg: '#EEF8F2', fg: '#24563F', name: 'عرض بسيط', note: 'إذا زاد أو تغيّر، راجعي طبيبتكِ المختصة.' },
  { c: '#EE8B45', bg: '#FDF1E7', fg: '#7A4318', name: 'يحتاج متابعة', note: 'ننصحكِ تراجعين طبيبتكِ المختصة خلال يوم أو يومين.' },
  { c: '#D9667A', bg: '#FCEFF1', fg: '#8A3445', name: 'يحتاج مراجعة سريعة', note: 'الأفضل تراجعين طبيبتكِ المختصة أو المستشفى اليوم حتى يطمنوكِ 💜' },
];

const ageText = (d: number) => (d < 14 ? (d === 1 ? 'يوم واحد' : d === 2 ? 'يومين' : `${d} ${d <= 10 ? 'أيام' : 'يوم'}`) : d < 60 ? `${Math.round(d / 7)} أسابيع` : `${Math.round(d / 30)} أشهر`);
const norm = (x: string) => x.replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

/** find the topic a question is about; topics are ordered so the more specific one wins */
function match(q: string, mode: Mode) {
  const toks = norm(q).replace(/[؟?!.,،:؛()/0-9٠-٩]/g, ' ').split(/\s+/).filter(Boolean);
  const text = ` ${toks.join(' ')} `;
  const pre = ['', 'و', 'ب', 'ف', 'ل', 'ال', 'بال', 'وال', 'لل', 'ع'];
  const suf = ['', 'ي', 'ه', 'ها', 'ات', 'كم'];
  const hit = (k0: string) => {
    const k = norm(k0).trim();
    if (k.includes(' ')) return text.includes(` ${k} `) || text.includes(` ${k}`);
    return toks.some(t => pre.some(p => {
      if (!t.startsWith(p)) return false;
      const r = t.slice(p.length);
      return k.length >= 4 ? r.startsWith(k) : suf.some(x => r === k + x);
    }));
  };
  for (const tp of LIBRARY.topics) if (tp.mode === mode && ((tp.test && tp.test(text)) || tp.k.some(hit))) return tp;
  return null;
}

/** «اسأليني»: guided questions from the reviewed library; it calms and directs, never diagnoses or prescribes. */
export default function Ask() {
  const [name, setName] = useState('');
  const [mode, setModeS] = useState<Mode>('preg');
  const [week, setWeek] = useState(22);
  const [days, setDays] = useState<number | null>(null); // real baby age when the birth date is saved
  const [di, setDi] = useState(3);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [pending, setPending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [q, setQ] = useState('');
  const [introSeen, setIntroSeen, introLoaded] = useStored<boolean>('askIntroSeen', false);
  const [start, setStart, startLoaded] = useStored<number>('askStart', 0);
  const [sub] = useStored<{ plan: string; since: string } | null>(DATA.sub, null);
  const scroll = useRef<any>(null);

  const babyDays = days ?? AGES[di];
  const fill = (t?: string) => (t || '').replace(/\{w\}/g, String(week)).replace(/\{d\}/g, ageText(babyDays));
  const opening = (m: Mode, n: string): Msg[] => {
    const hi = `أهلاً ${n || 'بكِ'} 💜 `;
    return [
      { kind: 'bot', text: '', bold: LIBRARY.disclaimer },
      { kind: 'bot', text: m === 'post' ? hi + 'اسأليني عن نفسكِ بعد الولادة أو عن طفلكِ، وأنا أسألكِ كم سؤال حتى أوجّهكِ صح.' : hi + 'اكتبي أي شي تحسّين بيه، وأنا أسألكِ كم سؤال حتى أوجّهكِ صح حسب أسبوع حملكِ.' },
    ];
  };

  useEffect(() => {
    (async () => {
      const [n, m, w, baby] = await Promise.all([getItem(KEYS.name), getItem('askMode'), getItem('pregWeek'), readJSON<{ date?: string } | null>(DATA.baby, null)]);
      const nm = (n || '').trim();
      const md: Mode = m === 'post' ? 'post' : 'preg';
      setName(nm);
      setModeS(md);
      if (Number(w)) setWeek(Math.max(4, Math.min(42, Number(w))));
      if (baby?.date) setDays(Math.max(1, Math.floor((Date.now() - new Date(baby.date).getTime()) / DAY) + 1));
      setMsgs(opening(md, nm));
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (startLoaded && !start) setStart(Date.now()); }, [startLoaded, start, setStart]);
  useEffect(() => { setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60); }, [msgs, typing]);

  const daysLeft = Math.max(0, TRIAL_DAYS - Math.floor((Date.now() - (start || Date.now())) / DAY));
  const locked = !sub && startLoaded && !!start && daysLeft <= 0;
  const ctx = () => (mode === 'post' ? `👶 حسب عمر طفلكِ: ${ageText(babyDays)}` : `🤰 حسب أسبوع حملكِ: ${week}`);

  const setMode = (m: Mode, keep = false) => {
    setItem('askMode', m);
    setModeS(m);
    if (!keep) { setPending(false); setMsgs(opening(m, name)); }
  };
  const later = (fn: () => void) => {
    setTyping(true);
    setTimeout(() => { fn(); setTyping(false); }, 700);
  };
  const go = (id0: string) => {
    let id = id0, n = LIBRARY.nodes[id];
    for (let guard = 0; guard < 6 && (n.w || n.d); guard++) {
      const v = n.w ? week : babyDays;
      id = (n.w || n.d).find(([max]: [number, string]) => v <= max)[1];
      n = LIBRARY.nodes[id];
    }
    if (n.q) {
      setMsgs(m => [...m, { kind: 'bot', text: fill(n.ask), bold: fill(n.bold), opts: n.opts }]);
      setPending(true);
    } else {
      setMsgs(m => [...m, { kind: 'card', level: n.level, title: n.title, body: fill(n.body), causes: fill(n.causes), advice: fill(n.advice), ctx: ctx() }]);
    }
  };
  const send = () => {
    const text = q.trim();
    if (!text || typing || locked) return;
    setQ('');
    setPending(false);
    setMsgs(m => [...m, { kind: 'user', text }]);
    const tp = match(text, mode);
    const other = tp ? null : match(text, mode === 'preg' ? 'post' : 'preg');
    later(() => {
      if (tp) go(tp.start);
      else if (other) {
        setMode(other.mode, true);
        setMsgs(m => [...m, { kind: 'bot', text: other.mode === 'post' ? 'هذا السؤال يخص فترة بعد الولادة، فحوّلت المحادثة لـ«بعد الولادة».' : 'هذا السؤال يخص فترة الحمل، فحوّلت المحادثة لـ«أثناء الحمل».' }]);
        go(other.start);
      } else {
        const names = LIBRARY.topics.filter((t: any) => t.mode === mode).map((t: any) => t.name).join('، ');
        setMsgs(m => [...m, { kind: 'bot', text: `ما گدرت أفهم سؤالكِ بالضبط. جربي تكتبين العرض بكلمة وحدة، أو اختاري من هاي المواضيع: ${names}. `, bold: 'وإذا شي يقلقكِ، طبيبتكِ دائماً أفضل من يطمنكِ.' }]);
      }
    });
  };
  const pick = (label: string, next: string) => {
    if (typing) return;
    setPending(false);
    setMsgs(m => [...m, { kind: 'user', text: label }]);
    later(() => go(next));
  };

  const post = mode === 'post';
  return (
    <Page title="اسأليني" tabs={PREG_TABS} active="ask" scroll={false}
      overlay={introLoaded && !introSeen ? (
        <Dialog>
          <H2>قبل ما نبدأ 💜</H2>
          <P bold>{LIBRARY.disclaimer}</P>
          <P>• «اسأليني» يرتّب أعراضكِ ويطمنكِ، بس ما يشخّص، وما يعطي أدوية أو وصفات.{'\n'}• الأجوبة حسب أسبوع حملكِ، أو عمر طفلكِ بعد الولادة.{'\n'}• كل جواب بلون: أخضر بسيط، برتقالي يحتاج متابعة، وردي يحتاج مراجعة سريعة.{'\n'}• إذا حسّيتِ إن حالتكِ ما تتحمّل الانتظار، روحي للمستشفى مباشرة.{'\n'}• مجانية لمدة {TRIAL_DAYS} يوم، وبعدها تبقى ويّا اشتراك التغذية.</P>
          <Btn label="فهمت، نبدأ" onPress={() => setIntroSeen(true)} />
        </Dialog>
      ) : undefined}>
      <Chips options={[['preg', 'أثناء الحمل'], ['post', 'بعد الولادة']]} value={mode} onChange={k => setMode(k as Mode)} />
      <View style={styles.ctx}>
        <Text style={styles.ctxLabel}>{post ? 'عمر الطفل' : 'أسبوع الحمل'}</Text>
        {post && days != null ? (
          <Text style={styles.ctxVal}>{ageText(days)}</Text>
        ) : (
          <>
            <Pressable style={styles.step} accessibilityRole="button" accessibilityLabel="أقل" onPress={() => (post ? setDi(Math.max(0, di - 1)) : setWeek(w => { const n = Math.max(4, w - 1); setItem('pregWeek', String(n)); return n; }))}><Text style={styles.sign}>−</Text></Pressable>
            <Text style={styles.ctxVal}>{post ? ageText(AGES[di]) : week}</Text>
            <Pressable style={styles.step} accessibilityRole="button" accessibilityLabel="أكثر" onPress={() => (post ? setDi(Math.min(AGES.length - 1, di + 1)) : setWeek(w => { const n = Math.min(42, w + 1); setItem('pregWeek', String(n)); return n; }))}><Text style={styles.sign}>+</Text></Pressable>
          </>
        )}
      </View>
      {!sub && !locked ? <Text style={styles.trial}>🎁 تجربة مجانية · باقي {daysLeft === 1 ? 'يوم واحد' : daysLeft === 2 ? 'يومين' : `${daysLeft} ${daysLeft <= 10 ? 'أيام' : 'يوم'}`}</Text> : null}

      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingVertical: 6 }} keyboardShouldPersistTaps="handled">
        {msgs.map((m, i) => {
          if (m.kind === 'user') return <View key={i} style={styles.user}><Text style={styles.userText}>{m.text}</Text></View>;
          if (m.kind === 'bot') {
            const last = i === msgs.length - 1 && pending && !typing;
            return (
              <View key={i} style={{ gap: 8 }}>
                <View style={styles.bot}><Text style={styles.botText}>{m.text}{m.bold ? <Text style={{ fontFamily: F.bodySemi }}>{m.bold}</Text> : null}</Text></View>
                {last && m.opts ? (
                  <View style={styles.opts}>
                    {m.opts.map(([l, next]) => (
                      <Pressable key={l} onPress={() => pick(l, next)} accessibilityRole="button" style={styles.opt}><Text style={styles.optText}>{l}</Text></Pressable>
                    ))}
                  </View>
                ) : null}
              </View>
            );
          }
          const L = LV[m.level];
          return (
            <View key={i} style={[styles.card, { backgroundColor: L.bg, borderColor: L.c }]} accessibilityRole={m.level === 2 ? 'alert' : undefined}>
              <View style={styles.levels}>
                {LV.map((x, j) => <View key={j} style={[styles.lvDot, { backgroundColor: j === m.level ? x.c : C.white, borderColor: j === m.level ? x.c : '#E4DCF0', width: j === m.level ? 16 : 11, height: j === m.level ? 16 : 11 }]} />)}
                <Text style={[styles.lvName, { color: L.c }]}>{L.name}</Text>
              </View>
              <Text style={[styles.cardSmall, { color: L.fg }]}>{m.ctx}</Text>
              <Text style={[styles.cardTitle, { color: L.fg }]}>{m.title}</Text>
              <P color={L.fg}>{m.body}</P>
              <P color={L.fg}><Text style={{ fontFamily: F.bodySemi }}>الأسباب المحتملة: </Text>{m.causes}</P>
              <P color={L.fg}><Text style={{ fontFamily: F.bodySemi }}>نصائح: </Text>{m.advice}</P>
              <P color={L.fg} bold>🩺 {L.note}</P>
            </View>
          );
        })}
        {typing ? <View style={styles.bot}><Text style={styles.botText}>• • •</Text></View> : null}
      </ScrollView>

      {locked ? (
        <View style={styles.lock}>
          <H2>خلصت التجربة المجانية 💜</H2>
          <P>«اسأليني» صارت جزء من اشتراك التغذية بـ 10$ مرة وحدة، ويشمل فترة الحمل والرضاعة.</P>
          <Btn label="اشتركي وكمّلي الأسئلة" onPress={() => router.push('/subscribe')} />
        </View>
      ) : (
        <View style={styles.inputRow}>
          <TextInput
            value={q}
            onChangeText={setQ}
            onSubmitEditing={send}
            placeholder="اكتبي سؤالكِ…"
            placeholderTextColor="#B5ACBD"
            accessibilityLabel="اكتبي سؤالكِ"
            returnKeyType="send"
            style={styles.input}
          />
          <Pressable onPress={send} accessibilityRole="button" accessibilityLabel="إرسال" style={[styles.send, { backgroundColor: q.trim() ? '#8D7CC4' : '#C9BEE6' }]}>
            <Icon d={ICON.chevL} color={C.white} />
          </Pressable>
        </View>
      )}
      <Text style={styles.disc}>{LIBRARY.disclaimer}</Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  ctx: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'center' },
  ctxLabel: { fontFamily: F.body, fontSize: 13, color: C.muted },
  ctxVal: { fontFamily: F.bodySemi, fontSize: 15, color: C.plum, minWidth: 60, textAlign: 'center' },
  step: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  sign: { fontFamily: F.bodySemi, fontSize: 20, color: C.plum },
  trial: { fontFamily: F.body, fontSize: 12.5, color: '#8A5A12', textAlign: 'center' },
  user: { alignSelf: 'flex-start', maxWidth: '85%', backgroundColor: '#8D7CC4', borderRadius: 18, borderTopRightRadius: 4, paddingHorizontal: 14, paddingVertical: 10 },
  userText: { fontFamily: F.body, fontSize: 14, lineHeight: 22, color: C.white },
  bot: { alignSelf: 'flex-end', maxWidth: '90%', backgroundColor: C.white, borderRadius: 18, borderTopLeftRadius: 4, paddingHorizontal: 14, paddingVertical: 10 },
  botText: { fontFamily: F.body, fontSize: 14, lineHeight: 23, color: C.ink },
  opts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'flex-end' },
  opt: { minHeight: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1.5, borderColor: '#C9BEE6', backgroundColor: '#F7F4FC', justifyContent: 'center' },
  optText: { fontFamily: F.bodyMedium, fontSize: 13.5, color: '#5C4F86' },
  card: { borderRadius: 20, borderWidth: 1.5, padding: 14, gap: 6 },
  levels: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  lvDot: { borderRadius: 8, borderWidth: 1.5 },
  lvName: { fontFamily: F.bodySemi, fontSize: 12.5 },
  cardSmall: { fontFamily: F.body, fontSize: 12 },
  cardTitle: { fontFamily: F.bodySemi, fontSize: 15.5, lineHeight: 24 },
  lock: { backgroundColor: '#F4EFFB', borderRadius: 20, padding: 14, gap: 8 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, minHeight: 48, borderRadius: 24, borderWidth: 1.5, borderColor: '#E2D9F4', backgroundColor: C.white, paddingHorizontal: 16, fontFamily: F.body, fontSize: 16, color: C.ink, textAlign: 'right' },
  send: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  disc: { fontFamily: F.body, fontSize: 11, color: '#7D7590', textAlign: 'center' },
});
