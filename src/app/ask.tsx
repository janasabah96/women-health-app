import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Avatar } from '../components/Avatar';
import { Btn, Chips, Dialog, H2, Icon, ICON, P, Page, PREG_TABS } from '../components/ui';
import { LIBRARY as LIB_AR } from '../knowledge/library';
import { EN } from '../knowledge/library.en';
import { currentLang, tr } from '../lib/i18n';
import { getItem, KEYS, setItem } from '../lib/storage';
import { DATA, readJSON, useStored } from '../lib/store';
import { C, F } from '../lib/theme';
import { PAID, useSub } from '../lib/sub';

type Mode = 'preg' | 'post';
type Msg =
  | { kind: 'user'; text: string }
  | { kind: 'bot'; text: string; bold?: string; opts?: [string, string][] }
  | { kind: 'card'; level: 0 | 1 | 2; title: string; body: string; causes: string; advice: string; ctx: string; lbl?: string; note?: string; tag?: string };

const TRIAL_DAYS = 7; // a free week, shared with «غذائي»; then the yearly $10 subscription
const DAY = 864e5;
const AGES = [1, 3, 5, 7, 10, 14, 21, 30, 45, 60, 90, 120, 180, 270];
const LV = [
  { c: '#3FA36B', bg: '#EEF8F2', fg: '#24563F', name: tr('عرض بسيط', 'Mild symptom'), note: tr('إذا زاد أو تغيّر، راجعي طبيبتكِ المختصة.', 'If it gets worse or changes, see your specialist doctor.') },
  { c: '#EE8B45', bg: '#FDF1E7', fg: '#7A4318', name: tr('يحتاج متابعة', 'Needs follow-up'), note: tr('ننصحكِ تراجعين طبيبتكِ المختصة خلال يوم أو يومين.', 'We advise seeing your specialist doctor within a day or two.') },
  { c: '#D9667A', bg: '#FCEFF1', fg: '#8A3445', name: tr('يحتاج مراجعة سريعة', 'Needs a prompt visit'), note: tr('الأفضل تراجعين طبيبتكِ المختصة أو المستشفى اليوم حتى يطمنوكِ 💜', 'It\'s best to see your specialist doctor or go to hospital today so they can reassure you 💜') },
];

// the same library with the English words laid over it (ids, routing and levels stay the same)
const isEn = currentLang() === 'en';
const LIBRARY: any = !isEn ? LIB_AR : {
  disclaimer: EN.disclaimer,
  topics: LIB_AR.topics.map((t: any) => {
    const { test: _arabicTest, ...rest } = t;
    return { ...rest, ...EN.topics[t.id] };
  }),
  nodes: Object.fromEntries(Object.entries(LIB_AR.nodes).map(([id, n]: [string, any]) => {
    const e = EN.nodes[id] || {};
    return [id, { ...n, ...e, opts: n.opts?.map((o: [string, string], i: number) => [e.opts?.[i] ?? o[0], o[1]]) }];
  })),
};

const ageText = (d: number) => isEn ? (d < 14 ? `${d} day${d === 1 ? '' : 's'}` : d < 60 ? `${Math.round(d / 7)} weeks` : `${Math.round(d / 30)} months`) : (d < 14 ? (d === 1 ? 'يوم واحد' : d === 2 ? 'يومين' : `${d} ${d <= 10 ? 'أيام' : 'يوم'}`) : d < 60 ? `${Math.round(d / 7)} أسابيع` : `${Math.round(d / 30)} أشهر`);
// a question can come in Arabic or English whatever the app language: each script is read with its own word list
const ARABIC = /[\u0600-\u06FF]/;
const normAr = (x: string) => x.replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const normEn = (x: string) => x.toLowerCase().replace(/[’]/g, "'");
const TOPICS_AR = LIB_AR.topics;
const TOPICS_EN = LIB_AR.topics.map((t: any) => { const { test: _t, pri: _p, ...rest } = t; return { ...rest, ...EN.topics[t.id] }; });

/** find the topic a question is about; topics are ordered so the more specific one wins */
function matchIn(topics: any[], en: boolean, q: string, mode: Mode) {
  const norm = en ? normEn : normAr;
  const toks = norm(q).replace(/[؟?!.,،:؛()/0-9٠-٩]/g, ' ').split(/\s+/).filter(Boolean);
  const text = ` ${toks.join(' ')} `;
  const pre = en ? [''] : ['', 'و', 'ب', 'ف', 'ل', 'ال', 'بال', 'وال', 'لل', 'ع'];
  const suf = en ? ['', 's', 'es', 'ed', 'ing'] : ['', 'ي', 'ه', 'ها', 'ات', 'كم'];
  const hit = (k0: string) => {
    const k = norm(k0).trim();
    if (k.includes(' ')) return text.includes(` ${k} `) || text.includes(` ${k}`);
    return toks.some(t => pre.some(p => {
      if (!t.startsWith(p)) return false;
      const r = t.slice(p.length);
      return k.length >= 4 ? r.startsWith(k) : suf.some(x => r === k + x);
    }));
  };
  // clear words (pri) win first, so «اكتئاب» or «منع الحمل» never fall into a baby topic that shares a word
  for (const tp of topics) if (tp.mode === mode && tp.pri && tp.pri.some(hit)) return tp;
  for (const tp of topics) if (tp.mode === mode && ((tp.test && tp.test(text)) || tp.k.some(hit))) return tp;
  return null;
}
/** «مرحبا عندي غثيان»: the hello at the start of a question, answered first (short, without the «how can I help»). */
function greetingFirst(q: string, name: string): string | null {
  const words = q.trim().split(/\s+/);
  if (words.length < 2 || /^هاي/.test(words[0])) return null; // «هاي» is also «this» in Iraqi
  for (const n of [2, 1]) {
    if (words.length <= n) continue;
    const h = smallTalk(words.slice(0, n).join(' '), name);
    if (h) return h.replace(/\s*(شلون|How can|How are).*$/u, '').trim();
  }
  return null;
}
function match(q: string, mode: Mode) {
  const ar = ARABIC.test(q);
  const found = ar ? matchIn(TOPICS_AR, false, q, mode) : matchIn(TOPICS_EN, true, q, mode);
  // answer with the topic in the app's own language
  return found ? LIBRARY.topics.find((t: any) => t.id === found.id) ?? null : null;
}

/** a greeting, thanks or «how are you» gets a warm reply instead of a symptom search; replies in the language she wrote in */
function smallTalk(q: string, name: string): string | null {
  const ar = ARABIC.test(q);
  const t = ar ? normAr(q).replace(/[؟?!.,،🌸💜❤️😊🙏]/g, ' ').replace(/\s+/g, ' ').trim() : normEn(q).replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
  const words = t ? t.split(' ').length : 0;
  if (!words || words > (ar ? 4 : 6)) return null;
  const n = name.trim();
  const dear = ar ? (n ? `يا ${n}` : 'يا عزيزتي') : (n ? n : 'dear');
  const has = (re: RegExp) => re.test(t);
  if (ar) {
    if (has(/السلام عليكم|سلام عليكم|^سلام/)) return `وعليكم السلام ورحمة الله ${dear} 🌸 شلون أگدر أساعدكِ اليوم؟`;
    if (has(/صباح/)) return `صباح النور والورد ${dear} ☀️ شلون أگدر أساعدكِ اليوم؟`;
    if (has(/مساء/)) return `مساء النور ${dear} 🌙 شلون أگدر أساعدكِ اليوم؟`;
    if (has(/شكرا|مشكوره|تسلمين|تسلمي|يسلمو|ممنونه|الله يخليج|الله يخليك/)) return `عفواً ${dear} 💜`;
    if (has(/شلونج|شلونك|كيفك|كيف حالك|شخبارج|شخبارك|شلون الحال/)) return `آني بخير الحمد لله ${dear} 💜 شلون أگدر أساعدج؟`;
    // «هاي» is also «this» in Iraqi, so alone (or with a word or two of greeting) it is a hello
    if (has(/^(مرحبا|مرحبتين|هلو|هلا|اهلا|اهلين|هلاو|يا هلا)/) || (words <= 2 && has(/^هاي/))) return `أهلاً وسهلاً ${dear} 🌸 شلون أگدر أساعدكِ اليوم؟`;
    return null;
  }
  if (has(/\b(thanks|thank you|thx|ty|cheers)\b/)) return `You're welcome, ${dear} 💜`;
  if (has(/\bgood morning\b|\bmorning\b/)) return `Good morning, ${dear} ☀️ How can I help you today?`;
  if (has(/\bgood (afternoon|evening)\b|\bevening\b/)) return `Good evening, ${dear} 🌙 How can I help you today?`;
  if (has(/how are you|how r u|how are u|how's it going|how you doing/)) return `I'm fine, thank God, ${dear} 💜 How can I help you?`;
  if (has(/\b(salam|salaam|assalamu alaikum|asalamu alaikum)\b/)) return `Wa alaikum assalam, ${dear} 🌸 How can I help you today?`;
  if (has(/^(hi+|hey+|hello+|helo|hiya|heya|yo|greetings|hi there|hello there|hey there)\b/)) return `Hello, ${dear} 🌸 How can I help you today?`;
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
  const [start, setStart, startLoaded] = useStored<number>('trialWeekStart', 0);
  const sub = useSub();
  const scroll = useRef<any>(null);

  const babyDays = days ?? AGES[di];
  const fill = (t?: string) => (t || '').replace(/\{w\}/g, String(week)).replace(/\{d\}/g, ageText(babyDays));
  const opening = (m: Mode, n: string): Msg[] => {
    const hi = tr(`أهلاً ${n || 'بكِ'} 💜 `, `Hello ${n || 'there'} 💜 `);
    return [
      { kind: 'bot', text: '', bold: LIBRARY.disclaimer },
      { kind: 'bot', text: m === 'post' ? hi + tr('اسأليني عن نفسكِ بعد الولادة أو عن طفلكِ، وأنا أسألكِ كم سؤال حتى أوجّهكِ صح.', 'Ask me about yourself after the birth or about your baby, and I\'ll ask you a few questions to guide you right.') : hi + tr('اكتبي أي شي تحسّين بيه، وأنا أسألكِ كم سؤال حتى أوجّهكِ صح حسب أسبوع حملكِ.', 'Write anything you\'re feeling, and I\'ll ask you a few questions to guide you right for your pregnancy week.') },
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
  const ctx = () => (mode === 'post' ? tr(`👶 حسب عمر طفلكِ: ${ageText(babyDays)}`, `👶 For your baby's age: ${ageText(babyDays)}`) : tr(`🤰 حسب أسبوع حملكِ: ${week}`, `🤰 For your pregnancy week: ${week}`));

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
      setMsgs(m => [...m, { kind: 'card', level: n.level, title: n.title, body: fill(n.body), causes: fill(n.causes), advice: fill(n.advice), ctx: ctx(), lbl: n.lbl, note: n.note, tag: n.tag }]);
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
    // a greeting, thanks or «how are you» (and no symptom in it) gets a warm reply
    const hello = tp || other ? null : smallTalk(text, name);
    if (hello) { later(() => setMsgs(m => [...m, { kind: 'bot', text: hello }])); return; }
    const greet = tp || other ? greetingFirst(text, name) : null;
    later(() => {
      if (greet) setMsgs(m => [...m, { kind: 'bot', text: greet }]);
      if (tp) go(tp.start);
      else if (other) {
        setMode(other.mode, true);
        setMsgs(m => [...m, { kind: 'bot', text: other.mode === 'post' ? tr('هذا السؤال يخص فترة بعد الولادة، فحوّلت المحادثة لـ«بعد الولادة».', 'This question is about the time after birth, so I switched the chat to “After birth”.') : tr('هذا السؤال يخص فترة الحمل، فحوّلت المحادثة لـ«أثناء الحمل».', 'This question is about pregnancy, so I switched the chat to “During pregnancy”.') }]);
        go(other.start);
      } else {
        const ar = ARABIC.test(text);
        setMsgs(m => [...m, { kind: 'bot', text: ar ? 'ما گدرت أفهم سؤالكِ بالضبط 🌸 احچيلي شنو تحسين بكلمات بسيطة، مثلاً «صداع» أو «غثيان» أو «ألم بالظهر».' : 'I couldn\'t quite understand your question 🌸 Tell me how you feel in simple words, for example “headache”, “nausea” or “back pain”.', bold: ar ? 'وإذا شي يقلقكِ، طبيبتكِ دائماً أفضل من يطمنكِ.' : 'And if something worries you, your doctor is always the best person to reassure you.' }]);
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
    <Page title={tr('اسأليني', 'Ask me')} tabs={PREG_TABS} active="ask" scroll={false}
      overlay={introLoaded && !introSeen ? (
        <Dialog>
          <H2>{tr('قبل ما نبدأ 💜', 'Before we start 💜')}</H2>
          <P bold>{LIBRARY.disclaimer}</P>
          <P>{tr('• «اسأليني» يرتّب أعراضكِ ويطمنكِ، بس ما يشخّص، وما يعطي أدوية أو وصفات.', '• “Ask me” sorts out your symptoms and reassures you, but it doesn\'t diagnose, and never gives medicines or prescriptions.')}{'\n'}{tr('• الأجوبة حسب أسبوع حملكِ، أو عمر طفلكِ بعد الولادة.', '• Answers follow your pregnancy week, or your baby\'s age after birth.')}{'\n'}{tr('• كل جواب بلون: أخضر بسيط، برتقالي يحتاج متابعة، وردي يحتاج مراجعة سريعة.', '• Each answer has a colour: green is mild, orange needs follow-up, pink needs a prompt visit.')}{'\n'}{tr('• إذا حسّيتِ إن حالتكِ ما تتحمّل الانتظار، روحي للمستشفى مباشرة.', '• If you feel your situation can\'t wait, go straight to hospital.')}{PAID ? <>{'\n'}{tr('• مجانية ليوم واحد، وبعدها تنفتح ويّا اشتراك «غذائي» السنوي (10 دولار للسنة، يشمل الخطة الغذائية و«اسأليني»).', '• Free for one day, then it opens with the yearly “My food” subscription ($10 a year, covering the nutrition plan and “Ask me”).')}</> : null}</P>
          <Btn label={tr('فهمت، نبدأ', 'Got it, let\'s start')} onPress={() => setIntroSeen(true)} />
        </Dialog>
      ) : undefined}>
      <View style={styles.friendRow}>
        <View style={styles.friendFace}><Avatar kind="cutout" width={64} height={64} fit="face" accessibilityLabel={tr('صديقتكِ في التطبيق', 'Your friend in the app')} /></View>
        <Text style={styles.friendSay}>{tr('اسأليني عن أي شي يحيّركِ، وأنا وياكِ خطوة بخطوة 💜', 'Ask me anything on your mind, I\'m with you every step 💜')}</Text>
      </View>
      <Chips options={[['preg', tr('أثناء الحمل', 'During pregnancy')], ['post', tr('بعد الولادة', 'After birth')]]} value={mode} onChange={k => setMode(k as Mode)} />
      <View style={styles.ctx}>
        <Text style={styles.ctxLabel}>{post ? tr('عمر الطفل', 'Baby\'s age') : tr('أسبوع الحمل', 'Pregnancy week')}</Text>
        {post && days != null ? (
          <Text style={styles.ctxVal}>{ageText(days)}</Text>
        ) : (
          <>
            <Pressable style={styles.step} accessibilityRole="button" accessibilityLabel={tr('أقل', 'Less')} onPress={() => (post ? setDi(Math.max(0, di - 1)) : setWeek(w => { const n = Math.max(4, w - 1); setItem('pregWeek', String(n)); return n; }))}><Text style={styles.sign}>−</Text></Pressable>
            <Text style={styles.ctxVal}>{post ? ageText(AGES[di]) : week}</Text>
            <Pressable style={styles.step} accessibilityRole="button" accessibilityLabel={tr('أكثر', 'More')} onPress={() => (post ? setDi(Math.min(AGES.length - 1, di + 1)) : setWeek(w => { const n = Math.min(42, w + 1); setItem('pregWeek', String(n)); return n; }))}><Text style={styles.sign}>+</Text></Pressable>
          </>
        )}
      </View>
      {!sub && !locked ? <Text style={styles.trial}>{tr(`🎁 أسبوعكِ المجاني للتجربة: باقي ${daysLeft} ${daysLeft === 1 ? 'يوم' : daysLeft === 2 ? 'يومين' : 'أيام'}`, `🎁 Your free trial week: ${daysLeft} day${daysLeft === 1 ? '' : 's'} left`)}</Text> : null}

      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingVertical: 6 }} keyboardShouldPersistTaps="handled" onLayout={() => scroll.current?.scrollToEnd({ animated: false })}>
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
                {m.tag ? null : LV.map((x, j) => <View key={j} style={[styles.lvDot, { backgroundColor: j === m.level ? x.c : C.white, borderColor: j === m.level ? x.c : '#E4DCF0', width: j === m.level ? 16 : 11, height: j === m.level ? 16 : 11 }]} />)}
                <Text style={[styles.lvName, { color: L.c }]}>{m.tag ?? L.name}</Text>
              </View>
              <Text style={[styles.cardSmall, { color: L.fg }]}>{m.ctx}</Text>
              <Text style={[styles.cardTitle, { color: L.fg }]}>{m.title}</Text>
              <P color={L.fg}>{m.body}</P>
              <P color={L.fg}><Text style={{ fontFamily: F.bodySemi }}>{m.lbl ?? tr('الأسباب المحتملة:', 'Possible causes:')} </Text>{m.causes}</P>
              <P color={L.fg}><Text style={{ fontFamily: F.bodySemi }}>{tr('نصائح:', 'Advice:')} </Text>{m.advice}</P>
              <P color={L.fg} bold>🩺 {m.note ?? L.note}</P>
            </View>
          );
        })}
        {!post && !locked && !typing && msgs.length <= 2 ? (
          <View style={styles.opts}>
            {([['🍽️ الأكل بالحمل والتحضير للولادة', '🍽️ Food in pregnancy and getting ready for birth', 'food1']] as const).map(([ar, en, id]) => (
              <Pressable key={id} onPress={() => pick(tr(ar, en), id)} accessibilityRole="button" style={styles.opt}>
                <Text style={styles.optText}>{tr(ar, en)}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        {typing ? <View style={styles.bot}><Text style={styles.botText}>• • •</Text></View> : null}
      </ScrollView>

      {locked ? (
        <View style={styles.lock}>
          <H2>{tr('خلصت التجربة المجانية 💜', 'Your free trial has ended 💜')}</H2>
          <P>{tr('«اسأليني» تنفتح ويّا اشتراك «غذائي» السنوي: 10 دولار للسنة، يشمل الخطة الغذائية و«اسأليني» سوا.', '“Ask me” opens with the yearly “My food” subscription: $10 a year, covering the nutrition plan and “Ask me” together.')}</P>
          <Btn label={tr('اشتركي وكمّلي الأسئلة', 'Subscribe and keep asking')} onPress={() => router.push('/subscribe')} />
        </View>
      ) : (
        <View style={styles.inputRow}>
          <TextInput
            value={q}
            onChangeText={setQ}
            onSubmitEditing={send}
            placeholder={tr('اكتبي سؤالكِ…', 'Type your question…')}
            placeholderTextColor="#B5ACBD"
            accessibilityLabel={tr('اكتبي سؤالكِ', 'Type your question')}
            returnKeyType="send"
            style={styles.input}
          />
          <Pressable onPress={send} accessibilityRole="button" accessibilityLabel={tr('إرسال', 'Send')} style={[styles.send, { backgroundColor: q.trim() ? '#8D7CC4' : '#C9BEE6' }]}>
            <Icon d={ICON.chevL} color={C.white} />
          </Pressable>
        </View>
      )}
      <Text style={styles.disc}>{LIBRARY.disclaimer}</Text>
    </Page>
  );
}

const START = currentLang() === 'en' ? 'left' : 'right';
const styles = StyleSheet.create({
  friendRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  friendFace: { width: 64, height: 64, borderRadius: 32, overflow: 'hidden', backgroundColor: C.lilacBg, borderWidth: 2, borderColor: '#fff' },
  friendSay: { flex: 1, fontFamily: F.body, fontSize: 14, lineHeight: 21, color: C.ink },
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
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, width: '100%', minWidth: 0 },
  input: { flex: 1, flexBasis: 0, minWidth: 0, width: '100%', minHeight: 48, borderRadius: 24, borderWidth: 1.5, borderColor: '#E2D9F4', backgroundColor: C.white, paddingHorizontal: 16, fontFamily: F.body, fontSize: 16, color: C.ink, textAlign: START },
  send: { width: 48, height: 48, flexShrink: 0, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  disc: { fontFamily: F.body, fontSize: 11, color: '#7D7590', textAlign: 'center' },
});
