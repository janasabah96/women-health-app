import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { Btn, Card, Chips, Field, H2, ICON, Icon, Notice, P, Page, PREG_TABS, ToneKey, ui } from '../components/ui';
import { setItem } from '../lib/storage';
import { DATA, num, shortWhen, useStored } from '../lib/store';
import { currentLang, plural, tr } from '../lib/i18n';
import { C, F } from '../lib/theme';

// Alert thresholds: blood pressure NICE NG133; sugar targets in pregnancy ADA / ACOG (under 70 = low, ADA).
type Tab = 'bp' | 'sugar' | 'weight' | 'pulse' | 'sym';
type SugarKind = 'fast' | 'h1' | 'h2' | 'bed' | 'rand';
const KIND: Record<SugarKind, [string, number | null]> = { fast: [tr('صائم', 'fasting'), 95], h1: [tr('بعد الأكل بساعة', '1 hour after eating'), 140], h2: [tr('بعد الأكل بساعتين', '2 hours after eating'), 120], bed: [tr('قبل النوم', 'before bed'), null], rand: [tr('وقت ثاني', 'other time'), null] };
const NAME: Record<string, string> = { gdm: tr('سكري الحمل', 'Gestational diabetes'), t1dm: tr('سكري نوع 1', 'Type 1 diabetes'), t2dm: tr('سكري نوع 2', 'Type 2 diabetes'), dm: tr('سكري', 'Diabetes'), htn: tr('ضغط الدم', 'High blood pressure'), ckd: tr('أمراض الكلى', 'Kidney disease'), cvd: tr('أمراض القلب', 'Heart disease') };
const SYMPTOMS = [tr('غثيان', 'Nausea'), tr('حموضة', 'Heartburn'), tr('ألم ظهر', 'Back pain'), tr('تعب', 'Tiredness'), tr('صداع', 'Headache'), tr('إمساك', 'Constipation'), tr('تورم القدمين', 'Swollen feet'), tr('تشنج الساق', 'Leg cramps'), tr('أرق', 'Poor sleep'), tr('دوخة', 'Dizziness')];

interface Bp { t: string; sys: number; dia: number }
interface Sugar { t: string; v: number; kind: SugarKind }
interface W { day: string; kg: number }
interface NutriProfile { conditions?: string[]; prePregnancyKg?: number; currentKg?: number; phase?: string; [k: string]: unknown }

const bpTone = (s: number, d: number): ToneKey => (s >= 160 || d >= 110 ? 'danger' : s >= 140 || d >= 90 ? 'warn' : s < 90 || d < 60 ? 'low' : 'ok');
const sugarLevel = (r: Sugar) => (r.v < 70 ? 'low' : KIND[r.kind][1] != null && r.v >= (KIND[r.kind][1] as number) ? 'high' : 'ok');
const TONE_BG: Record<string, [string, string]> = { danger: ['#C2546A', '#FFFFFF'], warn: ['#F9DDD2', '#7A3414'], low: ['#E6E9F7', '#1F3F70'], ok: ['#DDEFE7', '#2F5F50'], high: ['#F9DDD2', '#7A3414'] };
const cnt = (n: number) => (currentLang() === 'en' ? plural(n, 'reading', 'readings') : n === 2 ? 'قراءتين' : `${n} قراءات`);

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
  if (!s && !d) alert = { tone: 'info', title: tr('اكتبي القراءة واحفظيها', 'Type the reading and save it'), body: tr('قيسي وانتِ قاعدة ومرتاحة 5 دقايق، والذراع بمستوى القلب.', 'Measure after sitting calmly for 5 minutes, with your arm at heart level.') };
  else if (s >= 160 || d >= 110) alert = { tone: 'danger', title: tr('قراءة مرتفعة جداً — تحتاج تقييماً عاجلاً', 'Very high reading — needs urgent assessment'), body: tr('توجّهي للطوارئ أو اتصلي بطبيبتكِ الآن، خصوصاً مع صداع أو زغللة أو ألم أعلى البطن.', 'Go to the emergency department or call your doctor now, especially with a headache, blurred vision or pain at the top of your tummy.') };
  else if (s >= 140 || d >= 90) alert = { tone: 'warn', title: tr('قراءة مرتفعة', 'High reading'), body: tr('ارتاحي 15 دقيقة وأعيدي القياس. إذا بقيت مرتفعة تواصلي مع طبيبتكِ اليوم.', 'Rest for 15 minutes and measure again. If it stays high, contact your doctor today.') };
  else if (s && (s < 90 || d < 60)) alert = { tone: 'low', title: tr('قراءة منخفضة', 'Low reading'), body: tr('اشربي ماءً واجلسي. إذا شعرتِ بدوخة شديدة أو إغماء اطلبي المساعدة.', 'Drink some water and sit down. If you feel very dizzy or faint, get help.') };
  else alert = { tone: 'ok', title: tr('ضمن المعدل الطبيعي', 'Within the normal range'), body: tr('أحسنتِ! استمري بالقياس حسب توصية طبيبتكِ.', 'Well done! Keep measuring as your doctor advised.') };
  const saveBp = () => {
    if (!(s >= 60 && s <= 260 && d >= 30 && d <= 160)) { setErr(tr('اكتبي قراءة صحيحة (مثلاً 118 / 76).', 'Enter a valid reading (e.g. 118 / 76).')); return; }
    setErr('');
    setBpLog(l => [...l, { t: new Date().toISOString(), sys: s, dia: d }].slice(-120));
  };
  const B = bpLog.slice(-7);
  const bpHigh = bpLog.filter(r => new Date(r.t).getTime() > weekAgo && (r.sys >= 140 || r.dia >= 90)).length;
  const bpTrend = B.length < 2 ? '' : B[B.length - 1].sys - B[0].sys >= 5 ? tr('الاتجاه: يرتفع', 'Trend: rising') : B[0].sys - B[B.length - 1].sys >= 5 ? tr('الاتجاه: ينزل', 'Trend: falling') : tr('الاتجاه: مستقر', 'Trend: steady');

  // ----- sugar
  const lastS = sugarLog[sugarLog.length - 1];
  const sHigh = sugarLog.filter(r => new Date(r.t).getTime() > weekAgo && sugarLevel(r) === 'high').length;
  let sAlert: { tone: ToneKey; title: string; body: string };
  if (!lastS) sAlert = { tone: 'info', title: tr('اختاري وقت القراءة واكتبي الرقم', 'Pick when you measured and type the number'), body: tr('الوقت مهم لأن الهدف يختلف بين الصيام وبعد الأكل.', 'Timing matters because the target differs between fasting and after meals.') };
  else if (sugarLevel(lastS) === 'low') sAlert = { tone: 'low', title: tr(`آخر قراءة ${lastS.v}: واطية`, `Last reading ${lastS.v}: low`), body: tr('كلي 15 غ سكر سريع (نص كوب عصير) وأعيدي القياس بعد 15 دقيقة. إذا ما ارتفعت أو تكررت، كلمي طبيبتكِ.', 'Have 15 g of fast sugar (half a cup of juice) and measure again after 15 minutes. If it doesn\'t rise or keeps happening, talk to your doctor.') };
  else if (sugarLevel(lastS) === 'high') sAlert = { tone: 'warn', title: tr(`آخر قراءة ${lastS.v}: أعلى من الهدف (${KIND[lastS.kind][0]})`, `Last reading ${lastS.v}: above target (${KIND[lastS.kind][0]})`), body: tr('شوفي شنو أكلتي قبلها. إذا تكررت، راجعي طبيبتكِ.', 'Look at what you ate before it. If it keeps happening, see your doctor.') };
  else sAlert = { tone: 'ok', title: tr(`آخر قراءة ${lastS.v}: ضمن الهدف`, `Last reading ${lastS.v}: on target`), body: KIND[lastS.kind][1] ? tr(`الهدف ${KIND[lastS.kind][0]}: أقل من ${KIND[lastS.kind][1]}.`, `Target ${KIND[lastS.kind][0]}: below ${KIND[lastS.kind][1]}.`) : tr('ما عدنا هدف ثابت لهالوقت؛ طبيبتكِ تحدده.', 'There\'s no fixed target for this time; your doctor sets it.') };
  const saveSugar = () => {
    const v = parseInt(sDraft);
    if (!(v >= 20 && v <= 600)) { setErr(tr('اكتبي رقم بين 20 و600.', 'Enter a number between 20 and 600.')); return; }
    setErr('');
    setSugarLog(l => [...l, { t: new Date().toISOString(), v, kind: sKind }].slice(-200));
    setSDraft('');
  };

  // ----- weight (the latest weight is the app's current weight; the nutrition plan reads it)
  const saveWeight = () => {
    const kg = Math.round(num(wDraft) * 10) / 10;
    if (!(kg >= 35 && kg <= 200)) { setErr(tr('اكتبي وزن بين 35 و200 كغ.', 'Enter a weight between 35 and 200 kg.')); return; }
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
    if (!(v >= 30 && v <= 220)) { setErr(tr('اكتبي رقم بين 30 و220.', 'Enter a number between 30 and 220.')); return; }
    setErr('');
    setPulse(l => [...l, { t: new Date().toISOString(), v }].slice(-120));
    setPDraft('');
  };
  const lastP = pulse[pulse.length - 1];

  // ----- banner: her conditions + what the readings show
  let banner: { title: string; text: string } | null = null;
  if (tab === 'sugar') {
    if (diab.length) banner = { title: tr(`حالتكِ: ${diab.map(c => NAME[c]).join(tr('، ', ', '))}`, `Your condition: ${diab.map(c => NAME[c]).join(tr('، ', ', '))}`), text: tr('سجّلي القراءات بالأوقات اللي حددتها طبيبتكِ. آخر قراءة تطلع بـ«خطتي الغذائية» جنب خطتكِ.', 'Log readings at the times your doctor set. Your latest reading shows in “My nutrition plan” next to your plan.') + (sHigh >= 2 ? tr(` عندكِ ${cnt(sHigh)} أعلى من الهدف هالأسبوع؛ راجعي طبيبتكِ.`, ` You have ${cnt(sHigh)} above target this week; see your doctor.`) : '') };
    else if (sHigh >= 2) banner = { title: tr(`${cnt(sHigh)} أعلى من الهدف هالأسبوع`, `${cnt(sHigh)} above target this week`), text: tr('كلمي طبيبتكِ. إذا شخّصتكِ بسكري، ضيفيه بـ«حالتي الصحية» حتى تتعدّل خطتكِ الغذائية.', 'Talk to your doctor. If you\'re diagnosed with diabetes, add it under “My health conditions” so your nutrition plan adjusts.') };
  } else if (tab === 'bp') {
    if (bpC.length) banner = { title: tr(`حالتكِ: ${bpC.map(c => NAME[c]).join(tr('، ', ', '))}`, `Your condition: ${bpC.map(c => NAME[c]).join(tr('، ', ', '))}`), text: tr('سجّلي الضغط بالأوقات اللي حددتها طبيبتكِ. آخر قراءة تطلع بـ«خطتي الغذائية».', 'Log your blood pressure at the times your doctor set. Your latest reading shows in “My nutrition plan”.') + (bpHigh >= 2 ? tr(` عندكِ ${cnt(bpHigh)} مرتفعة هالأسبوع؛ كلمي طبيبتكِ.`, ` You have ${cnt(bpHigh)} high this week; talk to your doctor.`) : '') };
    else if (bpHigh >= 2) banner = { title: tr(`${cnt(bpHigh)} مرتفعة هالأسبوع`, `${cnt(bpHigh)} high this week`), text: tr('كلمي طبيبتكِ اليوم. إذا شخّصتكِ بضغط، ضيفيه بـ«حالتي الصحية» حتى تتعدّل خطتكِ الغذائية.', 'Talk to your doctor today. If you\'re diagnosed with high blood pressure, add it under “My health conditions” so your nutrition plan adjusts.') };
  }

  const todaySym = sym[today] ?? [];
  const toggleSym = (k: string) => setSym(o => ({ ...o, [today]: todaySym.includes(k) ? todaySym.filter(x => x !== k) : [...todaySym, k] }));

  return (
    <Page title={tr('قياساتي', 'My measures')} tabs={PREG_TABS} active="measures">
      <Chips
        options={[['bp', tr('الضغط', 'Blood pressure') + (bpC.length ? ' •' : '')], ['sugar', tr('السكر', 'Sugar') + (diab.length ? ' •' : '')], ['weight', tr('الوزن', 'Weight')], ['pulse', tr('النبض', 'Pulse')], ['sym', tr('الأعراض', 'Symptoms')]]}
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
            <H2>{tr('قراءة جديدة لضغط الدم', 'New blood pressure reading')}</H2>
            <View style={ui.rowWrap}>
              <Field label={tr('الانقباضي', 'Systolic')} value={sys} onChangeText={setSys} keyboardType="number-pad" placeholder="118" />
              <Field label={tr('الانبساطي', 'Diastolic')} value={dia} onChangeText={setDia} keyboardType="number-pad" placeholder="76" />
            </View>
            <P size={12} color={C.muted}>{tr('ملم زئبق', 'mmHg')}</P>
            <Btn label={tr('حفظ القراءة', 'Save reading')} onPress={saveBp} />
            <Notice tone={alert.tone} title={alert.title} body={alert.body} />
          </Card>
          <Card>
            <View style={styles.between}><H2>{tr('آخر قراءاتكِ', 'Your latest readings')}</H2><Text style={styles.small}>{bpTrend}</Text></View>
            {!B.length ? <P>{tr('ما سجّلتي قراءة بعد. كل قراءة تحفظيها تطلع هنا بالرسم.', 'No readings yet. Every reading you save shows here on the chart.')}</P> : <BpChart data={B} />}
            {B.slice().reverse().slice(0, 5).map(r => <Reading key={r.t} when={shortWhen(r.t)} val={`${r.sys}/${r.dia}`} tone={bpTone(r.sys, r.dia)} />)}
          </Card>
        </>
      ) : null}

      {tab === 'sugar' ? (
        <>
          <Card>
            <H2>{tr('قراءة سكر جديدة', 'New sugar reading')}</H2>
            <Chips options={(Object.keys(KIND) as SugarKind[]).map(k => [k, KIND[k][0]])} value={sKind} onChange={setSKind} />
            <View style={ui.rowWrap}>
              <Field label={tr('السكر (ملغ/دل)', 'Sugar (mg/dL)')} value={sDraft} onChangeText={setSDraft} keyboardType="number-pad" placeholder={tr('مثلاً 92', 'e.g. 92')} />
            </View>
            <Btn label={tr('حفظ', 'Save')} onPress={saveSugar} />
            <Notice tone={sAlert.tone} title={sAlert.title} body={sAlert.body} />
          </Card>
          <Card>
            <H2>{tr('آخر قراءاتكِ', 'Your latest readings')}</H2>
            {!sugarLog.length ? <P>{tr('ما سجّلتي قراءة بعد.', 'No readings yet.')}</P> : null}
            {sugarLog.slice(-6).reverse().map(r => <Reading key={r.t} when={`${shortWhen(r.t)} · ${KIND[r.kind][0]}`} val={String(r.v)} tone={sugarLevel(r)} />)}
            <P size={12} color={C.muted}>{tr('الأهداف الشائعة بالحمل (ADA / ACOG):\nصائم: أقل من 95 · بعد ساعة من الأكل: أقل من 140 · بعد ساعتين: أقل من 120\nطبيبتكِ ممكن تحدد أهداف غير هاي.', 'Common targets in pregnancy (ADA / ACOG):\\nFasting: below 95 · 1 hour after eating: below 140 · 2 hours after: below 120\\nYour doctor may set different targets.')}</P>
          </Card>
        </>
      ) : null}

      {tab === 'weight' ? (
        <>
          <Card>
            <H2>{tr('سجّلي وزنكِ اليوم', 'Log your weight today')}</H2>
            <View style={ui.rowWrap}><Field label={tr('الوزن (كغ)', 'Weight (kg)')} value={wDraft} onChangeText={setWDraft} keyboardType="decimal-pad" placeholder={tr('مثلاً 66.5', 'e.g. 66.5')} /></View>
            <Btn label={tr('حفظ', 'Save')} onPress={saveWeight} />
            {!pre ? (
              <>
                <View style={ui.rowWrap}><Field label={tr('وزنكِ قبل الحمل (كغ) حتى نحسب الزيادة', 'Your pre-pregnancy weight (kg) to work out the gain')} value={preDraft} onChangeText={setPreDraft} keyboardType="decimal-pad" /></View>
                <Btn kind="soft" label={tr('حفظ وزن ما قبل الحمل', 'Save pre-pregnancy weight')} onPress={savePre} />
              </>
            ) : null}
          </Card>
          <Card>
            <View style={styles.bigRow}>
              <Text style={styles.big}>{!lastW ? '—' : gain == null ? String(lastW.kg) : `${gain >= 0 ? '+' : ''}${gain}`}</Text>
              <Text style={styles.small}>{!lastW ? tr('ما سجّلتي وزن بعد', 'No weight logged yet') : gain == null ? tr('كغ آخر وزن', 'kg last weight') : tr('كغ من بداية الحمل', 'kg since the start of pregnancy')}</Text>
            </View>
            <P>{!lastW ? tr('سجّلي وزنكِ مرة بالأسبوع بنفس الوقت (الصبح قبل الأكل)، وخطتكِ تتحدّث لحالها.', 'Log your weight once a week at the same time (morning before eating), and your plan updates itself.') : tr(`آخر وزن ${lastW.kg} كغ بتاريخ ${fmtDay(lastW.day)}`, `Last weight ${lastW.kg} kg on ${fmtDay(lastW.day)}`) + (pre ? tr(`، ووزنكِ قبل الحمل ${pre} كغ.`, `, and your pre-pregnancy weight is ${pre} kg.`) : tr('. اكتبي وزنكِ قبل الحمل حتى نحسب الزيادة.', '. Enter your pre-pregnancy weight so we can work out the gain.'))}</P>
            {wLog.slice(-5).reverse().map(r => <Reading key={r.day} when={fmtDay(r.day)} val={tr(`${r.kg} كغ`, `${r.kg} kg`)} tone="ok" />)}
            <Btn kind="ghost" label={tr('هل الزيادة ضمن المتوقع؟ شوفيها بخطتي الغذائية', 'Is the gain as expected? See it in my nutrition plan')} onPress={() => router.push('/nutrition-plan')} />
          </Card>
        </>
      ) : null}

      {tab === 'pulse' ? (
        <Card>
          <H2>{tr('النبض', 'Pulse')}</H2>
          <View style={ui.rowWrap}><Field label={tr('نبضة/دقيقة', 'beats/min')} value={pDraft} onChangeText={setPDraft} keyboardType="number-pad" placeholder={tr('مثلاً 84', 'e.g. 84')} /></View>
          <Btn label={tr('حفظ', 'Save')} onPress={savePulse} />
          {lastP ? <Notice tone={lastP.v > 120 ? 'warn' : 'ok'} title={tr(`آخر قراءة ${lastP.v}`, `Last reading ${lastP.v}`)} body={lastP.v > 120 ? tr('النبض عالي وانتِ مرتاحة؛ تواصلي مع طبيبتكِ، خصوصاً ويا ألم صدر أو ضيق نفس.', 'Your pulse is high at rest; contact your doctor, especially with chest pain or shortness of breath.') : tr('يرتفع النبض قليلاً أثناء الحمل وهذا طبيعي غالباً.', 'Pulse rises a little in pregnancy, and this is usually normal.')} /> : null}
          {pulse.slice(-5).reverse().map(r => <Reading key={r.t} when={shortWhen(r.t)} val={String(r.v)} tone={r.v > 120 ? 'warn' : 'ok'} />)}
          <P size={12} color={C.muted}>{tr('تواصلي مع الطبيبة إذا تجاوز النبض 120 أثناء الراحة، أو صاحبه ألم صدر أو ضيق نفس.', 'Contact your doctor if your resting pulse is over 120, or comes with chest pain or shortness of breath.')}</P>
        </Card>
      ) : null}

      {tab === 'sym' ? (
        <Card>
          <H2>{tr('شنو تحسين اليوم؟', 'How do you feel today?')}</H2>
          <Chips multi options={SYMPTOMS.map(x => [x, x] as [string, string])} value={todaySym} onChange={toggleSym} />
          <P size={12.5} color={C.muted}>{todaySym.length ? tr(`سجّلتِ ${todaySym.length} من الأعراض اليوم.`, `You logged ${todaySym.length} symptoms today.`) : tr('اختاري الأعراض اللي عندكِ، تنحفظ لليوم.', 'Pick the symptoms you have; they\'re saved for today.')}</P>
          <Notice tone="warn" title={tr('أعراض تحتاج تقييماً عاجلاً', 'Symptoms that need urgent care')} body={tr('نزف، صداع شديد مع زغللة، ألم بطن شديد، نزول سائل، قلة حركة الجنين.', 'Bleeding, severe headache with blurred vision, severe tummy pain, leaking fluid, fewer baby movements.')} />
        </Card>
      ) : null}

      <Pressable onPress={() => router.push('/records')} accessibilityRole="button" style={styles.share}>
        <Icon d={ICON.share} color="#7A5A38" />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.shareTitle}>{tr('ملفي الطبي', 'My medical file')}</Text>
          <Text style={styles.small}>{tr('تحاليلكِ وتقاريركِ بمكان واحد · ما يُرسل شيء بدون موافقتكِ', 'Your tests and reports in one place · nothing is sent without your consent')}</Text>
        </View>
      </Pressable>
      <P size={11.5} center color="#7D7590">{tr('قواعد التنبيه مبنية على NICE NG133 وACOG وADA. التطبيق للتوعية ولا يغني عن طبيبتكِ.', 'Alert rules are based on NICE NG133, ACOG and ADA. This app is for awareness and doesn\'t replace your doctor.')}</P>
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
    <View accessible accessibilityLabel={tr(`رسم آخر ${data.length} قراءات ضغط: `, `Chart of the last ${data.length} blood pressure readings: `) + data.map(r => `${r.sys}/${r.dia}`).join(tr('، ', ', '))}>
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
        <Text style={[styles.small, { color: '#8D7CC4' }]}>{tr('● الانقباضي', '● Systolic')}</Text>
        <Text style={[styles.small, { color: '#5E9682' }]}>{tr('● الانبساطي', '● Diastolic')}</Text>
        <Text style={[styles.small, { color: '#A8475C' }]}>{tr('- - حدّ التنبيه', '- - Alert line')}</Text>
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
