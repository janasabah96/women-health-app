import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { Grid } from '../../components/Grid';
import { Btn, Field, Notice } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { createComp, declineComp, joinComp, type Comp } from '../../coach/api';
import { feedText, rank, useCompetitions } from '../../coach/compete';
import { myCode } from '../../coach/social';
import { useSteps } from '../../coach/steps';
import { useCoach } from '../../coach/store';
import { K } from '../../coach/theme';
import { Bar, CoachPage, cs, Pill } from '../../coach/ui';

const CODE_RE = /GC-[A-Z0-9]{5}/g;
const MEDAL = ['🥇', '🥈', '🥉'];

/** «مسابقة المجموعة»: 24 hours of steps between friends invited by their codes, with a live board and news. */
export default function Compete() {
  const { t } = useI18n();
  const { profile, loaded } = useCoach();
  const { steps: walked, source, trusted } = useSteps();
  // what counts in a competition: walked steps only
  const steps = trusted ? walked : 0;
  const [mine, setMine] = useState('');
  useEffect(() => { myCode().then(setMine); }, []);
  const { comps, now, error, refresh, banner, clearBanner } = useCompetitions(mine, profile?.name ?? '', steps, source);
  const [title, setTitle] = useState('');
  const [invites, setInvites] = useState('');
  const [joinId, setJoinId] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'warn'; text: string } | null>(null);

  if (!loaded) return null;
  if (!profile) return <Redirect href="/coach" />;

  const codes = [...new Set((invites.toUpperCase().match(CODE_RE) ?? []).filter(c => c !== mine))];
  const run = async (f: () => Promise<unknown>, ok: string) => {
    setBusy(true); setMsg(null);
    try { await f(); setMsg({ tone: 'ok', text: ok }); await refresh(); } catch (e) {
      setMsg({ tone: 'warn', text: /ended|not found/.test(String(e)) ? t('ما لكيت المسابقة أو خلصت', 'Competition not found or already over') : t('ما كدرت أوصل للسيرفر، تأكدي من النت', 'Couldn’t reach the server; check your connection') });
    } finally { setBusy(false); }
  };
  const create = () => run(async () => {
    const r = await createComp(mine, title.trim() || t(`تحدي ${profile.name}`, `${profile.name}’s challenge`), codes, steps, 24);
    setTitle(''); setInvites('');
    Share.share({ message: t(`دعيتك لمسابقة خطوات ٢٤ ساعة بمدربي اليومي 🏆 افتح «رفيق الرحلة ← المسابقة» واكتب الرقم: ${r.id}`, `I invited you to a 24-hour step competition on My Daily Coach 🏆 Open «Buddy → Competition» and enter: ${r.id}`) }).catch(() => {});
  }, t('بدت المسابقة! ٢٤ ساعة من هسه 🏁', 'Started! 24 hours from now 🏁'));

  const left = (c: Comp) => {
    const ms = Math.max(0, c.ends - now);
    const h = Math.floor(ms / 3600_000), m = Math.floor((ms % 3600_000) / 60_000);
    return ms ? t(`باقي ${h} ساعة و${m} دقيقة`, `${h} h ${m} min left`) : t('خلصت', 'Finished');
  };
  const invited = (comps ?? []).filter(c => c.my === 'invited' && c.ends > now);
  const joined = (comps ?? []).filter(c => c.my === 'joined');

  return (
    <CoachPage title={t('مسابقة المجموعة 🏆', 'Group competition 🏆')} back="/coach/buddy" width="wide">
      {banner ? (
        <Pressable onPress={clearBanner} accessibilityRole="alert" style={[cs.card, { backgroundColor: '#FFF6E5' }]}>
          <Text style={cs.h}>{banner}</Text>
          <Text style={cs.small}>{t('اضغطي حتى تخفيها', 'Tap to dismiss')}</Text>
        </Pressable>
      ) : null}
      {!trusted ? <Notice tone="note" title={t('بالمتصفح خطواتج ما تنحسب', 'In the browser your steps don’t count')} body={t('المسابقة تحسب الخطوات اللي تمشيها بس، من تطبيق الموبايل. تكدرين تشوفين وتسوين مسابقة من هنا.', 'Competitions count only steps you walk, from the phone app. You can still view and create competitions here.')} /> : null}
      {error ? <Notice tone="warn" title={t('ما كدرت أوصل للسيرفر', 'Can’t reach the server')} body={t('المسابقة تحتاج نت. راح أحاول مرة ثانية كل ٣٠ ثانية.', 'Competitions need the internet. I’ll try again every 30 seconds.')} /> : null}

      {invited.map(c => (
        <View key={c.id} style={[cs.card, { borderColor: K.butter, borderWidth: 2 }]}>
          <Text style={cs.h}>📩 {t(`${c.ownerName} دعاج لـ «${c.name}»`, `${c.ownerName} invited you to «${c.name}»`)}</Text>
          <Text style={cs.small}>{t(`${rank(c).length} مشتركين · ${left(c)}`, `${rank(c).length} in · ${left(c)}`)}</Text>
          <View style={[cs.row, { flexWrap: 'wrap' }]}>
            <Btn label={t('أدخل المسابقة', 'Join')} color={K.indigo} disabled={busy} onPress={() => run(() => joinComp(c.id, mine, steps), t('دخلتي! يلا نمشي 👟', 'You’re in! Let’s walk 👟'))} style={{ flex: 2, minWidth: 150 }} />
            <Btn kind="ghost" label={t('لا شكراً', 'No thanks')} disabled={busy} onPress={() => run(() => declineComp(c.id, mine), t('تمام', 'OK'))} style={{ flex: 1, minWidth: 110 }} />
          </View>
        </View>
      ))}

      <Grid minItem={340} max={2} gap={12}>
        {joined.map(c => {
          const list = rank(c);
          const top = list[0]?.steps || 1;
          const over = c.ends <= now;
          return (
            <View key={c.id} style={cs.card}>
              <View style={[cs.row, { flexWrap: 'wrap' }]}>
                <Text style={[cs.h, { flex: 1, minWidth: 140 }]}>{c.name}</Text>
                <Pill text={left(c)} bg={over ? K.lilacSoft : K.vanilla} />
              </View>
              {over && list[0] ? <Text style={cs.p}>🏆 {t(`الفايز: ${list[0].code === mine ? 'انتِ!' : list[0].name}`, `Winner: ${list[0].code === mine ? 'you!' : list[0].name}`)}</Text> : null}
              {list.map((m, i) => (
                <View key={m.code} style={{ gap: 3 }}>
                  <View style={cs.row}>
                    <Text style={[cs.p, { flex: 1 }, m.code === mine && { fontWeight: '700' }]}>{MEDAL[i] ?? `${i + 1}.`} {m.code === mine ? t('انتِ', 'You') : m.name}</Text>
                    <Text style={cs.h}>{m.steps.toLocaleString()}</Text>
                  </View>
                  <Bar value={m.steps} max={top} color={m.code === mine ? K.indigo : K.lilac} height={8} />
                </View>
              ))}
              {c.members.some(m => m.status === 'invited') ? <Text style={cs.small}>{t(`بانتظار: ${c.members.filter(m => m.status === 'invited').map(m => m.name).join('، ')}`, `Waiting for: ${c.members.filter(m => m.status === 'invited').map(m => m.name).join(', ')}`)}</Text> : null}
              <View style={styles.feed}>
                {c.feed.slice(0, 6).map(f => <Text key={f.id} style={cs.small}>{feedText(f, mine)}</Text>)}
              </View>
              <Text style={cs.small} selectable>{t(`رقم المسابقة: ${c.id}`, `Competition number: ${c.id}`)}</Text>
            </View>
          );
        })}
      </Grid>

      <Grid minItem={320} max={2} gap={12}>
        <View style={cs.card}>
          <Text style={cs.h}>{t('سوي مسابقة جديدة (٢٤ ساعة)', 'Start a new one (24 hours)')}</Text>
          <Field label={t('اسم المسابقة (اختياري)', 'Name (optional)')} value={title} onChangeText={setTitle} maxLength={40} />
          <Field label={t('معرفات الأصدقاء (مثلاً GC-7KQ2M، GC-AB12C)', 'Friends’ codes (e.g. GC-7KQ2M, GC-AB12C)')} value={invites} onChangeText={setInvites} autoCapitalize="characters" multiline />
          {codes.length ? <View style={cs.wrap}>{codes.map(c => <Pill key={c} text={c} bg={K.lilacSoft} />)}</View> : null}
          <Btn label={t(codes.length ? `ابدي وادعي ${codes.length}` : 'ابدي المسابقة', codes.length ? `Start and invite ${codes.length}` : 'Start')} color={K.indigo} disabled={busy || !mine} onPress={create} />
          <Text style={cs.small}>{t(`معرفج: ${mine}. كل ما واحد يعبر ٥٠٠٠ خطوة يوصل إشعار للمجموعة باسمه.`, `Your code: ${mine}. Each time someone passes 5,000 steps the group gets a notification with their name.`)}</Text>
        </View>
        <View style={cs.card}>
          <Text style={cs.h}>{t('عندج رقم مسابقة؟', 'Got a competition number?')}</Text>
          <Field label={t('رقم المسابقة', 'Competition number')} value={joinId} onChangeText={v => setJoinId(v.toUpperCase())} autoCapitalize="characters" maxLength={6} />
          <Btn kind="soft" label={t('ادخلي', 'Join')} disabled={busy || joinId.length !== 6} onPress={() => run(() => joinComp(joinId, mine, steps), t('دخلتي! يلا نمشي 👟', 'You’re in! Let’s walk 👟'))} />
        </View>
      </Grid>
      {msg ? <Notice tone={msg.tone} title={msg.text} /> : null}
      <Text style={[cs.small, { textAlign: 'center' }]}>{t('تنحسب خطوات اليوم اللي تمشيها بس (تطبيق الصحة أو حساس الموبايل)، والسيرفر يرفض الأرقام المستحيلة. الإشعارات توصل والتطبيق مفتوح أو بالخلفية القريبة.', 'Only today’s walked steps count (health app or phone sensor), and the server rejects impossible jumps. Notifications arrive while the app is open or recently in the background.')}</Text>
    </CoachPage>
  );
}

const styles = StyleSheet.create({
  feed: { gap: 4, padding: 10, borderRadius: 14, backgroundColor: 'rgba(240,231,229,0.7)' },
});
