import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { Btn, Card, Chips, Field, H2, ICON, Icon, Notice, P, Page, PREG_TABS, ToneKey, ui } from '../components/ui';
import { setItem } from '../lib/storage';
import { DATA, num, shortWhen, useStored } from '../lib/store';
import { C, F } from '../lib/theme';

// Alert thresholds: blood pressure NICE NG133; sugar targets in pregnancy ADA / ACOG (under 70 = low, ADA).
type Tab = 'bp' | 'sugar' | 'weight' | 'pulse' | 'sym';
type SugarKind = 'fast' | 'h1' | 'h2' | 'bed' | 'rand';
const KIND: Record<SugarKind, [string, number | null]> = { fast: ['صائم', 95], h1: ['بعد الأكل بساعة', 140], h2: ['بعد الأكل بساعتين', 120], bed: ['قبل النوم', null], rand: ['وقت ثاني', null] };
const NAME: Record<string, string> = { gdm: 'سكري الحمل', t1dm: 'سكري نوع 1', t2dm: 'سكري نوع 2', dm: 'سكري', htn: 'ضغط الدم', ckd: 'أمراض الكلى', cvd: 'أمراض القلب' };
const SYMPTOMS = ['غثيان', 'حموضة', 'ألم ظهر', 'تعب', 'صداع', 'إمساك', 'تورم القدمين', 'تشنج الساق', 'أرق', 'دوخة'];

interface Bp { t: string; sys: number; dia: number }
interface Sugar { t: string; v: number; kind: SugarKind }
interface W { day: string; kg: number }
interface NutriProfile { conditions?: string[]; prePregnancyKg?: number; currentKg?: number; phase?: string; [k: string]: unknown }

const bpTone = (s: number, d: number): ToneKey => (s >= 160 || d >= 110 ? 'danger' : s >= 140 || d >= 90 ? 'warn' : s < 90 || d < 60 ? 'low' : 'ok');
const sugarLevel = (r: Sugar) => (r.v < 70 ? 'low' : KIND[r.kind][1] != null && r.v >= (KIND[r.kind][1] as number) ? 'high' : 'ok');
const TONE_BG: Record<string, [string, string]> = { danger: ['#C2546A', '#FFFFFF'], warn: ['#F9DDD2', '#7A3414'], low: ['#E6E9F7', '#1F3F70'], ok: ['#DDEFE7', '#2F5F50'], high: ['#F9DDD2', '#7A3414'] };
const cnt = (n: number) => (n === 2 ? 'قراءتين' : `${n} قراءات`);

export default function Measures() {
  const [tab, setTab] = useState<Tab>('bp');
  const [bpLog, setBpLog] = useStored<Bp[]>(DATA.bpLog, []);
  const [sugarLog, setSugarLog] = useStored<Sugar[]>(DATA.sugarLog, []);
  const [wLog, setWLog] = useStored<W[]>(DATA.weightLog, []);
  const [pulse, setPulse] = useStored<{ t: string; v: number }[]>(DATA.pulseLog, []);
  const [sym, setSym] = useStored<Record<string, string[]>>(DATA.symptoms, {});
  const [prof, setProf] = useStored<NutriProfile | null>(DATA.nutri, null);
  const [sys, setSys] = useState('');
  const [dia, setDia] = useState('');
  const [sDraft, setSDraft] = useState('');
  const [sKind, setSKind] = useState<SugarKind>('fast');
  const [wDraft, setWDraft] = useState('');
  const [preDraft, setPreDraft] = useState('');
  const [pDraft, setPDraft] = useState('');
  const [err, setErr] = useState('');

  const conds = prof?.conditions ?? [];
  const diab = ['gdm', 't1dm', 't2dm', 'dm'].filter(c => conds.includes(c));
  const bpC = ['htn', 'ckd', 'cvd'].filter(c => conds.includes(c));
  const weekAgo = Date.now() - 7 * 864e5;
  const today = new Date().toISOString().slice(0, 10);

  // ----- blood pressure
  const s = parseInt(sys) || 0, d = parseInt(dia) || 0;
  let alert: { tone: ToneKey; title: string; body: string };
  if (!s && !d) alert = { tone: 'info', title: 'اكتبي القراءة واحفظيها', body: 'قيسي وانتِ قاعدة ومرتاحة 5 دقايق، والذراع بمستوى القلب.' };
  else if (s >= 160 || d >= 110) alert = { tone: 'danger', title: 'قراءة مرتفعة جداً — تحتاج تقييماً عاجلاً', body: 'توجّهي للطوارئ أو اتصلي بطبيبتكِ الآن، خصوصاً مع صداع أو زغللة أو ألم أعلى البطن.' };
  else if (s >= 140 || d >= 90) alert = { tone: 'warn', title: 'قراءة مرتفعة', body: 'ارتاحي 15 دقيقة وأعيدي القياس. إذا بقيت مرتفعة تواصلي مع طبيبتكِ اليوم.' };
  else if (s && (s < 90 || d < 60)) alert = { tone: 'low', title: 'قراءة منخفضة', body: 'اشربي ماءً واجلسي. إذا شعرتِ بدوخة شديدة أو إغماء اطلبي المساعدة.' };
  else alert = { tone: 'ok', title: 'ضمن المعدل الطبيعي', body: 'أحسنتِ! استمري بالقياس حسب توصية طبيبتكِ.' };
  const saveBp = () => {
    if (!(s >= 60 && s <= 260 && d >= 30 && d <= 160)) { setErr('اكتبي قراءة صحيحة (مثلاً 118 / 76).'); return; }
    setErr('');
    setBpLog(l => [...l, { t: new Date().toISOString(), sys: s, dia: d }].slice(-120));
  };
  const B = bpLog.slice(-7);
  const bpHigh = bpLog.filter(r => new Date(r.t).getTime() > weekAgo && (r.sys >= 140 || r.dia >= 90)).length;
  const bpTrend = B.length < 2 ? '' : B[B.length - 1].sys - B[0].sys >= 5 ? 'الاتجاه: يرتفع' : B[0].sys - B[B.length - 1].sys >= 5 ? 'الاتجاه: ينزل' : 'الاتجاه: مستقر';

  // ----- sugar
  const lastS = sugarLog[sugarLog.length - 1];
  const sHigh = sugarLog.filter(r => new Date(r.t).getTime() > weekAgo && sugarLevel(r) === 'high').length;
  let sAlert: { tone: ToneKey; title: string; body: string };
  if (!lastS) sAlert = { tone: 'info', title: 'اختاري وقت القراءة واكتبي الرقم', body: 'الوقت مهم لأن الهدف يختلف بين الصيام وبعد الأكل.' };
  else if (sugarLevel(lastS) === 'low') sAlert = { tone: 'low', title: `آخر قراءة ${lastS.v}: واطية`, body: 'كلي 15 غ سكر سريع (نص كوب عصير) وأعيدي القياس بعد 15 دقيقة. إذا ما ارتفعت أو تكررت، كلمي طبيبتكِ.' };
  else if (sugarLevel(lastS) === 'high') sAlert = { tone: 'warn', title: `آخر قراءة ${lastS.v}: أعلى من الهدف (${KIND[lastS.kind][0]})`, body: 'شوفي شنو أكلتي قبلها. إذا تكررت، راجعي طبيبتكِ.' };
  else sAlert = { tone: 'ok', title: `آخر قراءة ${lastS.v}: ضمن الهدف`, body: KIND[lastS.kind][1] ? `الهدف ${KIND[lastS.kind][0]}: أقل من ${KIND[lastS.kind][1]}.` : 'ما عدنا هدف ثابت لهالوقت؛ طبيبتكِ تحدده.' };
  const saveSugar = () => {
    const v = parseInt(sDraft);
    if (!(v >= 20 && v <= 600)) { setErr('اكتبي رقم بين 20 و600.'); return; }
    setErr('');
    setSugarLog(l => [...l, { t: new Date().toISOString(), v, kind: sKind }].slice(-200));
    setSDraft('');
  };

  // ----- weight (the latest weight is the app's current weight; the nutrition plan reads it)
  const saveWeight = () => {
    const kg = Math.round(num(wDraft) * 10) / 10;
    if (!(kg >= 35 && kg <= 200)) { setErr('اكتبي وزن بين 35 و200 كغ.'); return; }
    setErr('');
    setWLog(l => [...l.filter(r => r.day !== today), { day: today, kg }].sort((a, b) => (a.day < b.day ? -1 : 1)).slice(-60));
    setItem(DATA.weight, JSON.stringify(String(kg)));
    if (prof) setProf({ ...prof, currentKg: kg });
    setWDraft('');
  };
  const savePre = () => {
    const kg = Math.round(num(preDraft) * 10) / 10;
    if (!(kg >= 35 && kg <= 200)) return;
    setProf({ phase: 'preg', conditions: [], ...(prof ?? {}), prePregnancyKg: kg });
    setPreDraft('');
  };
  const lastW = wLog[wLog.length - 1];
  const pre = prof?.prePregnancyKg;
  const gain = lastW && pre ? Math.round((lastW.kg - pre) * 10) / 10 : null;
  const fmtDay = (x: string) => `${x.slice(8, 10)}/${x.slice(5, 7)}`;

  // ----- pulse
  const savePulse = () => {
    const v = parseInt(pDraft);
    if (!(v >= 30 && v <= 220)) { setErr('اكتبي رقم بين 30 و220.'); return; }
    setErr('');
    setPulse(l => [...l, { t: new Date().toISOString(), v }].slice(-120));
    setPDraft('');
  };
  const lastP = pulse[pulse.length - 1];

  // ----- banner: her conditions + what the readings show
  let banner: { title: string; text: string } | null = null;
  if (tab === 'sugar') {
    if (diab.length) banner = { title: `حالتكِ: ${diab.map(c => NAME[c]).join('، ')}`, text: 'سجّلي القراءات بالأوقات اللي حددتها طبيبتكِ. آخر قراءة تطلع بـ«خطتي الغذائية» جنب خطتكِ.' + (sHigh >= 2 ? ` عندكِ ${cnt(sHigh)} أعلى من الهدف هالأسبوع؛ راجعي طبيبتكِ.` : '') };
    else if (sHigh >= 2) banner = { title: `${cnt(sHigh)} أعلى من الهدف هالأسبوع`, text: 'كلمي طبيبتكِ. إذا شخّصتكِ بسكري، ضيفيه بـ«حالتي الصحية» حتى تتعدّل خطتكِ الغذائية.' };
  } else if (tab === 'bp') {
    if (bpC.length) banner = { title: `حالتكِ: ${bpC.map(c => NAME[c]).join('، ')}`, text: 'سجّلي الضغط بالأوقات اللي حددتها طبيبتكِ. آخر قراءة تطلع بـ«خطتي الغذائية».' + (bpHigh >= 2 ? ` عندكِ ${cnt(bpHigh)} مرتفعة هالأسبوع؛ كلمي طبيبتكِ.` : '') };
    else if (bpHigh >= 2) banner = { title: `${cnt(bpHigh)} مرتفعة هالأسبوع`, text: 'كلمي طبيبتكِ اليوم. إذا شخّصتكِ بضغط، ضيفيه بـ«حالتي الصحية» حتى تتعدّل خطتكِ الغذائية.' };
  }

  const todaySym = sym[today] ?? [];
  const toggleSym = (k: string) => setSym(o => ({ ...o, [today]: todaySym.includes(k) ? todaySym.filter(x => x !== k) : [...todaySym, k] }));

  return (
    <Page title="قياساتي" tabs={PREG_TABS} active="measures">
      <Chips
        options={[['bp', 'الضغط' + (bpC.length ? ' •' : '')], ['sugar', 'السكر' + (diab.length ? ' •' : '')], ['weight', 'الوزن'], ['pulse', 'النبض'], ['sym', 'الأعراض']]}
        value={tab}
        onChange={t => { setTab(t); setErr(''); }}
      />
      {banner ? (
        <Pressable onPress={() => router.push('/nutrition-plan')} accessibilityRole="button">
          <Notice tone="note" title={banner.title} body={banner.text} />
        </Pressable>
      ) : null}
      {err ? <Notice tone="warn" title={err} /> : null}

      {tab === 'bp' ? (
        <>
          <Card>
            <H2>قراءة جديدة لضغط الدم</H2>
            <View style={ui.rowWrap}>
              <Field label="الانقباضي" value={sys} onChangeText={setSys} keyboardType="number-pad" placeholder="118" />
              <Field label="الانبساطي" value={dia} onChangeText={setDia} keyboardType="number-pad" placeholder="76" />
            </View>
            <P size={12} color={C.muted}>ملم زئبق</P>
            <Btn label="حفظ القراءة" onPress={saveBp} />
            <Notice tone={alert.tone} title={alert.title} body={alert.body} />
          </Card>
          <Card>
            <View style={styles.between}><H2>آخر قراءاتكِ</H2><Text style={styles.small}>{bpTrend}</Text></View>
            {!B.length ? <P>ما سجّلتي قراءة بعد. كل قراءة تحفظيها تطلع هنا بالرسم.</P> : <BpChart data={B} />}
            {B.slice().reverse().slice(0, 5).map(r => <Reading key={r.t} when={shortWhen(r.t)} val={`${r.sys}/${r.dia}`} tone={bpTone(r.sys, r.dia)} />)}
          </Card>
        </>
      ) : null}

      {tab === 'sugar' ? (
        <>
          <Card>
            <H2>قراءة سكر جديدة</H2>
            <Chips options={(Object.keys(KIND) as SugarKind[]).map(k => [k, KIND[k][0]])} value={sKind} onChange={setSKind} />
            <View style={ui.rowWrap}>
              <Field label="السكر (ملغ/دل)" value={sDraft} onChangeText={setSDraft} keyboardType="number-pad" placeholder="مثلاً 92" />
            </View>
            <Btn label="حفظ" onPress={saveSugar} />
            <Notice tone={sAlert.tone} title={sAlert.title} body={sAlert.body} />
          </Card>
          <Card>
            <H2>آخر قراءاتكِ</H2>
            {!sugarLog.length ? <P>ما سجّلتي قراءة بعد.</P> : null}
            {sugarLog.slice(-6).reverse().map(r => <Reading key={r.t} when={`${shortWhen(r.t)} · ${KIND[r.kind][0]}`} val={String(r.v)} tone={sugarLevel(r)} />)}
            <P size={12} color={C.muted}>{'الأهداف الشائعة بالحمل (ADA / ACOG):\nصائم: أقل من 95 · بعد ساعة من الأكل: أقل من 140 · بعد ساعتين: أقل من 120\nطبيبتكِ ممكن تحدد أهداف غير هاي.'}</P>
          </Card>
        </>
      ) : null}

      {tab === 'weight' ? (
        <>
          <Card>
            <H2>سجّلي وزنكِ اليوم</H2>
            <View style={ui.rowWrap}><Field label="الوزن (كغ)" value={wDraft} onChangeText={setWDraft} keyboardType="decimal-pad" placeholder="مثلاً 66.5" /></View>
            <Btn label="حفظ" onPress={saveWeight} />
            {!pre ? (
              <>
                <View style={ui.rowWrap}><Field label="وزنكِ قبل الحمل (كغ) حتى نحسب الزيادة" value={preDraft} onChangeText={setPreDraft} keyboardType="decimal-pad" /></View>
                <Btn kind="soft" label="حفظ وزن ما قبل الحمل" onPress={savePre} />
              </>
            ) : null}
          </Card>
          <Card>
            <View style={styles.bigRow}>
              <Text style={styles.big}>{!lastW ? '—' : gain == null ? String(lastW.kg) : `${gain >= 0 ? '+' : ''}${gain}`}</Text>
              <Text style={styles.small}>{!lastW ? 'ما سجّلتي وزن بعد' : gain == null ? 'كغ آخر وزن' : 'كغ من بداية الحمل'}</Text>
            </View>
            <P>{!lastW ? 'سجّلي وزنكِ مرة بالأسبوع بنفس الوقت (الصبح قبل الأكل)، وخطتكِ تتحدّث لحالها.' : `آخر وزن ${lastW.kg} كغ بتاريخ ${fmtDay(lastW.day)}${pre ? `، ووزنكِ قبل الحمل ${pre} كغ.` : '. اكتبي وزنكِ قبل الحمل حتى نحسب الزيادة.'}`}</P>
            {wLog.slice(-5).reverse().map(r => <Reading key={r.day} when={fmtDay(r.day)} val={`${r.kg} كغ`} tone="ok" />)}
            <Btn kind="ghost" label="هل الزيادة ضمن المتوقع؟ شوفيها بخطتي الغذائية" onPress={() => router.push('/nutrition-plan')} />
          </Card>
        </>
      ) : null}

      {tab === 'pulse' ? (
        <Card>
          <H2>النبض</H2>
          <View style={ui.rowWrap}><Field label="نبضة/دقيقة" value={pDraft} onChangeText={setPDraft} keyboardType="number-pad" placeholder="مثلاً 84" /></View>
          <Btn label="حفظ" onPress={savePulse} />
          {lastP ? <Notice tone={lastP.v > 120 ? 'warn' : 'ok'} title={`آخر قراءة ${lastP.v}`} body={lastP.v > 120 ? 'النبض عالي وانتِ مرتاحة؛ تواصلي مع طبيبتكِ، خصوصاً ويا ألم صدر أو ضيق نفس.' : 'يرتفع النبض قليلاً أثناء الحمل وهذا طبيعي غالباً.'} /> : null}
          {pulse.slice(-5).reverse().map(r => <Reading key={r.t} when={shortWhen(r.t)} val={String(r.v)} tone={r.v > 120 ? 'warn' : 'ok'} />)}
          <P size={12} color={C.muted}>تواصلي مع الطبيبة إذا تجاوز النبض 120 أثناء الراحة، أو صاحبه ألم صدر أو ضيق نفس.</P>
        </Card>
      ) : null}

      {tab === 'sym' ? (
        <Card>
          <H2>شنو تحسين اليوم؟</H2>
          <Chips multi options={SYMPTOMS.map(x => [x, x] as [string, string])} value={todaySym} onChange={toggleSym} />
          <P size={12.5} color={C.muted}>{todaySym.length ? `سجّلتِ ${todaySym.length} من الأعراض اليوم.` : 'اختاري الأعراض اللي عندكِ، تنحفظ لليوم.'}</P>
          <Notice tone="warn" title="أعراض تحتاج تقييماً عاجلاً" body="نزف، صداع شديد مع زغللة، ألم بطن شديد، نزول سائل، قلة حركة الجنين." />
        </Card>
      ) : null}

      <Pressable onPress={() => router.push('/records')} accessibilityRole="button" style={styles.share}>
        <Icon d={ICON.share} color="#7A5A38" />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.shareTitle}>ملفي الطبي</Text>
          <Text style={styles.small}>تحاليلكِ وتقاريركِ بمكان واحد · ما يُرسل شيء بدون موافقتكِ</Text>
        </View>
      </Pressable>
      <P size={11.5} center color="#7D7590">قواعد التنبيه مبنية على NICE NG133 وACOG وADA. التطبيق للتوعية ولا يغني عن طبيبتكِ.</P>
    </Page>
  );
}

function Reading({ when, val, tone }: { when: string; val: string; tone: string }) {
  const [bg, fg] = TONE_BG[tone] ?? TONE_BG.ok;
  return (
    <View style={styles.reading}>
      <Text style={styles.small}>{when}</Text>
      <Text style={[styles.val, { backgroundColor: bg, color: fg }]}>{val}</Text>
    </View>
  );
}

function BpChart({ data }: { data: Bp[] }) {
  const W = 320, H = 160;
  const y = (v: number) => Math.round(Math.max(8, Math.min(150, 150 - (v - 50) * 1.3)));
  const X = (i: number) => (data.length === 1 ? W / 2 : Math.round(20 + (i * (W - 40)) / (data.length - 1)));
  const pts = (k: 'sys' | 'dia') => data.map((r, i) => `${X(i)},${y(r[k])}`).join(' ');
  return (
    <View accessible accessibilityLabel={`رسم آخر ${data.length} قراءات ضغط: ${data.map(r => `${r.sys}/${r.dia}`).join('، ')}`}>
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        <Line x1={0} x2={W} y1={y(140)} y2={y(140)} stroke="#E3A0B1" strokeDasharray="4 4" />
        <SvgText x={W - 4} y={y(140) - 4} fontSize={10} fill="#A8475C" textAnchor="end">140</SvgText>
        <Line x1={0} x2={W} y1={y(90)} y2={y(90)} stroke="#E3A0B1" strokeDasharray="4 4" />
        <SvgText x={W - 4} y={y(90) - 4} fontSize={10} fill="#A8475C" textAnchor="end">90</SvgText>
        <Polyline points={pts('sys')} fill="none" stroke="#8D7CC4" strokeWidth={2.5} />
        <Polyline points={pts('dia')} fill="none" stroke="#7FB8A2" strokeWidth={2.5} />
        {data.map((r, i) => (
          <Circle key={`s${i}`} cx={X(i)} cy={y(r.sys)} r={4} fill="#8D7CC4" />
        ))}
        {data.map((r, i) => (
          <Circle key={`d${i}`} cx={X(i)} cy={y(r.dia)} r={4} fill="#7FB8A2" />
        ))}
      </Svg>
      <View style={styles.legend}>
        <Text style={[styles.small, { color: '#8D7CC4' }]}>● الانقباضي</Text>
        <Text style={[styles.small, { color: '#5E9682' }]}>● الانبساطي</Text>
        <Text style={[styles.small, { color: '#A8475C' }]}>- - حدّ التنبيه</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
  small: { fontFamily: F.body, fontSize: 12, lineHeight: 19, color: C.muted },
  reading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 40 },
  val: { fontFamily: F.bodySemi, fontSize: 14, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' },
  bigRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' },
  big: { fontFamily: F.title, fontSize: 40, lineHeight: 52, color: C.plum },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  share: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 20, backgroundColor: '#F3E6D8' },
  shareTitle: { fontFamily: F.bodySemi, fontSize: 14, color: '#5E4328' },
});
