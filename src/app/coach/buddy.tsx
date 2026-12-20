import { Redirect, router, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { Grid } from '../../components/Grid';
import { Btn, Field, Icon, Notice, ui } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { num, useStored } from '../../lib/store';
import { F } from '../../lib/theme';
import { buddySteps, makeBuddy, myCode, UNLOCK, validCode, type Buddy } from '../../coach/social';
import { useSteps } from '../../coach/steps';
import { CK, useCoach } from '../../coach/store';
import { K } from '../../coach/theme';
import { Bar, CICON, CoachPage, cs, Pill } from '../../coach/ui';

/** «رفيقة الرحلة»: her steps, her buddy's steps, a game that opens every 2,000 steps, and their chat. */
export default function CoachBuddy() {
  const { t, lang } = useI18n();
  const { profile, targets, loaded } = useCoach();
  const { steps, sensor, addManual, setManual } = useSteps();
  const [buddy, setBuddy] = useStored<Buddy | null>(CK.buddy, null);
  const [code, setCode] = useState('');
  const [mine, setMine] = useState('');
  const [typed, setTyped] = useState('');
  const [err, setErr] = useState('');
  const [now, setNow] = useState(new Date());
  useEffect(() => { myCode().then(setMine); }, []);
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(id); }, []);

  if (!loaded) return null;
  if (!profile || !targets) return <Redirect href="/coach" />;

  const goal = targets.steps;
  const theirs = buddy ? buddySteps(buddy, now) : 0;
  const n = (x: number) => x.toLocaleString(lang === 'ar' ? 'ar-IQ' : 'en-US');
  const connect = (c: string | null) => {
    if (c !== null && !validCode(c)) return setErr(t('المعرف يبدي بـ GC- وبعده ٥ حروف أو أرقام', 'The code starts with GC- followed by 5 letters or numbers'));
    if (c && c.trim().toUpperCase() === mine) return setErr(t('هذا معرفج انتِ 😄', 'That’s your own code 😄'));
    setErr('');
    setBuddy(makeBuddy(c, lang));
  };

  type GameKey = keyof typeof UNLOCK;
  const games: { key: GameKey; title: string; sub: string; emoji: string; href: Href }[] = [
    { key: 'xo', title: t('إكس أو', 'XO'), sub: t('تنفتح بـ ٢٠٠٠ خطوة', 'Opens at 2,000 steps'), emoji: '✖️', href: '/coach/game-xo' },
    { key: 'memory', title: t('ذاكرة الأكل الصحي', 'Healthy memory'), sub: t('لاكي الأزواج، تنفتح بـ ٤٠٠٠ خطوة', 'Find the pairs, opens at 4,000 steps'), emoji: '🥑', href: '/coach/game-memory' },
    { key: 'cards', title: t('لعبة الألوان', 'Colour cards'), sub: t('ورق ألوان وأرقام، تنفتح بـ ٥٠٠٠ خطوة', 'Colour and number cards, opens at 5,000 steps'), emoji: '🃏', href: '/coach/game-cards' },
    { key: 'four', title: t('أربعة بصف', 'Four in a row'), sub: t('تنفتح بـ ٦٠٠٠ خطوة', 'Opens at 6,000 steps'), emoji: '🟣', href: '/coach/game-four' },
    { key: 'quiz', title: t('تحدي الصحة', 'Health quiz'), sub: t('أسئلة أكل ورياضة، تنفتح بـ ٨٠٠٠ خطوة', 'Food and fitness questions, opens at 8,000 steps'), emoji: '🧠', href: '/coach/game-quiz' },
    { key: 'ladder', title: t('حية ودرج', 'Snakes and ladders'), sub: t('تنفتح بـ ١٠٠٠٠ خطوة', 'Opens at 10,000 steps'), emoji: '🐍', href: '/coach/game-ladder' },
  ];

  return (
    <CoachPage title={t('رفيقة الرحلة', 'Journey buddy')} active="buddy" width="wide">
      <Grid minItem={320} max={2} gap={12}>
        <View style={[cs.card, { backgroundColor: K.vanilla }]}>
          <View style={cs.row}>
            <Icon d={CICON.foot} color={K.indigo} />
            <Text style={[cs.h, { flex: 1 }]}>{t('خطواتي اليوم', 'My steps today')}</Text>
            <Pill text={sensor === 'on' ? t('عداد الموبايل', 'Phone counter') : t('إدخال يدوي', 'Manual')} bg={K.white} />
          </View>
          <Text style={styles.big}>{n(steps)}</Text>
          <Bar value={steps} max={goal} />
          <Text style={cs.small}>{steps >= goal ? t('وصلتي هدفج اليوم! 🎉', 'You hit today’s goal! 🎉') : t(`باقيلج ${n(goal - steps)} خطوة لهدفج (${n(goal)})`, `${n(goal - steps)} steps to your goal (${n(goal)})`)}</Text>
          {sensor !== 'on' ? (
            <Text style={cs.small}>
              {sensor === 'denied' ? t('سمحي للتطبيق يوصل للحركة من الإعدادات حتى يحسب خطواتج.', 'Allow motion access in Settings so the app can count your steps.') : Platform.OS === 'web' ? t('عداد الخطوات يشتغل بتطبيق الموبايل. هنا دخليها من سامسونك هيلث أو آبل هيلث.', 'The step counter works in the phone app. Here, enter them from Samsung Health or Apple Health.') : t('جهازج ما بيه عداد خطوات؛ دخليها من ساعتج أو تطبيق الصحة.', 'Your phone has no step counter; enter them from your watch or health app.')}
            </Text>
          ) : null}
          <View style={ui.rowWrap}>
            <Btn kind="soft" label="+500" onPress={() => addManual(500)} style={{ flex: 1, minWidth: 80 }} />
            <Btn kind="soft" label="+1000" onPress={() => addManual(1000)} style={{ flex: 1, minWidth: 80 }} />
          </View>
          <View style={ui.rowWrap}>
            <Field label={t('خطوات من سامسونك هيلث / آبل هيلث / ساعتج', 'Steps from Samsung Health / Apple Health / your watch')} value={typed} onChangeText={setTyped} keyboardType="number-pad" maxLength={6} />
            <Btn label={t('أضيف', 'Add')} color={K.indigo} onPress={() => { const v = num(typed); if (v > 0) { addManual(v); setTyped(''); } }} style={{ minWidth: 90 }} />
          </View>
          {steps > 0 ? <Pressable onPress={() => setManual(0)} accessibilityRole="button" style={{ minHeight: 40, justifyContent: 'center' }}><Text style={[cs.small, { textDecorationLine: 'underline' }]}>{t('صفّري الخطوات اللي دخلتها يدوياً', 'Clear the steps I entered by hand')}</Text></Pressable> : null}
        </View>

        <View style={cs.card}>
          {buddy ? (
            <>
              <View style={cs.row}>
                <View style={[styles.av, { backgroundColor: buddy.color }]}><Text style={styles.avText}>{buddy.name.slice(0, 1)}</Text></View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={cs.h}>{buddy.name}</Text>
                  <Text style={cs.small}>{buddy.code}</Text>
                </View>
                <Pill text={t('تجريبي', 'Demo')} bg={K.rose} />
              </View>
              <View style={{ gap: 4 }}>
                <View style={cs.row}><Text style={[cs.p, { flex: 1 }]}>{t('انتِ', 'You')}</Text><Text style={styles.num}>{n(steps)}</Text></View>
                <Bar value={steps} max={Math.max(steps, theirs, goal)} />
                <View style={cs.row}><Text style={[cs.p, { flex: 1 }]}>{buddy.name}</Text><Text style={styles.num}>{n(theirs)}</Text></View>
                <Bar value={theirs} max={Math.max(steps, theirs, goal)} color={K.butter} />
              </View>
              <Text style={cs.p}>{steps >= theirs ? t('انتِ متقدمة! خليها تلحكج 😎', 'You’re ahead! Let her catch up 😎') : t(`${buddy.name} متقدمة عليج بـ ${n(theirs - steps)} خطوة، يلا! 👟`, `${buddy.name} is ${n(theirs - steps)} steps ahead, go! 👟`)}</Text>
              <Btn label={t('محادثتنا 💬', 'Our chat 💬')} color={K.indigo} onPress={() => router.push('/coach/buddy-chat')} />
              <Btn kind="ghost" label={t('فك الربط', 'Disconnect')} onPress={() => setBuddy(null)} />
            </>
          ) : (
            <>
              <Text style={cs.h}>{t('التزمي ويا رفيقة', 'Commit with a buddy')}</Text>
              <Text style={cs.p}>{t('دخلي معرف صديقتج، أو خلي التطبيق يربطج ويا وحدة عشوائية تشاركين وياها الخطوات والوجبات.', 'Enter your friend’s code, or let the app match you with someone to share steps and meals.')}</Text>
              <View style={ui.rowWrap}>
                <Field label={t('معرف صديقتج', 'Your friend’s code')} value={code} onChangeText={setCode} autoCapitalize="characters" placeholder="GC-XXXXX" maxLength={8} />
                <Btn label={t('ربط', 'Connect')} color={K.indigo} onPress={() => connect(code)} style={{ minWidth: 90 }} />
              </View>
              <Btn kind="soft" label={t('ربطني بوحدة عشوائية 🎲', 'Match me with someone 🎲')} onPress={() => connect(null)} />
              {err ? <Notice tone="warn" title={err} /> : null}
            </>
          )}
          <View style={[cs.row, styles.code]}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={cs.small}>{t('معرفي', 'My code')}</Text>
              <Text style={styles.codeText} selectable>{mine}</Text>
            </View>
            <Btn kind="soft" label={t('شاركيه', 'Share')} onPress={() => Share.share({ message: t(`تعالي نلتزم سوا بمدربي اليومي! معرفي: ${mine}`, `Let’s commit together on My Daily Coach! My code: ${mine}`) })} />
          </View>
        </View>
      </Grid>

      <Notice tone="note" title={t('الربط حالياً تجريبي', 'Connecting is a demo for now')} body={t('الرفيقة وخطواتها وردودها تجريبية على جهازج لحد ما نربط التطبيق بسيرفر. عداد خطواتج انتِ حقيقي.', 'The buddy, her steps and replies are simulated on your phone until the app is connected to a server. Your own step count is real.')} />

      <Pressable onPress={() => router.push('/coach/compete')} accessibilityRole="button" style={[cs.card, cs.row, { backgroundColor: K.vanilla }]}>
        <Text style={{ fontSize: 30 }} accessibilityElementsHidden>🏆</Text>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={cs.h}>{t('مسابقة المجموعة', 'Group competition')}</Text>
          <Text style={cs.p}>{t('ادعي صديقاتج بمعرفاتهن، ٢٤ ساعة خطوات، وإشعار للكل كل ما وحدة تعبر ٥٠٠٠ خطوة', 'Invite friends by code: 24 hours of steps, and everyone is notified each time someone passes 5,000')}</Text>
        </View>
      </Pressable>

      <Text style={cs.h}>{t('ألعابنا', 'Our games')}</Text>
      <Grid minItem={260} max={3} gap={12}>
        {games.map(g => {
          const need = UNLOCK[g.key];
          const open = steps >= need;
          return (
            <Pressable key={g.key} disabled={!open} onPress={() => router.push(g.href)} accessibilityRole="button" accessibilityState={{ disabled: !open }} style={[cs.card, { flex: 1, backgroundColor: open ? K.white : 'rgba(255,255,255,0.6)' }]}>
              <View style={cs.row}>
                <View style={[styles.gIcon, { backgroundColor: open ? K.lilac : '#EFE6E4' }]}>{open ? <Text style={{ fontSize: 22 }}>{g.emoji}</Text> : <Icon d={CICON.lock} color={K.muted} />}</View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={cs.h}>{g.title}</Text>
                  <Text style={cs.small}>{g.sub}</Text>
                </View>
              </View>
              {open ? <Pill text={t('مفتوحة! العبي ويا رفيقتج 🎉', 'Unlocked! Play with your buddy 🎉')} bg={K.mint} /> : (
                <>
                  <Bar value={steps} max={need} color={K.butter} height={8} />
                  <Text style={cs.small}>{t(`باقي ${n(need - steps)} خطوة`, `${n(need - steps)} steps to go`)}</Text>
                </>
              )}
            </Pressable>
          );
        })}
      </Grid>
    </CoachPage>
  );
}

const styles = StyleSheet.create({
  big: { fontFamily: F.title, fontSize: 40, lineHeight: 54, color: K.ink },
  num: { fontFamily: F.bodySemi, fontSize: 14, color: K.ink },
  av: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  avText: { fontFamily: F.title, fontSize: 20, color: K.ink },
  code: { borderRadius: 16, backgroundColor: K.lilacSoft, padding: 10 },
  codeText: { fontFamily: F.title, fontSize: 20, lineHeight: 30, color: K.ink, letterSpacing: 1 },
  gIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
