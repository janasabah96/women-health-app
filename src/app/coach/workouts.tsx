import { Redirect } from 'expo-router';
import { say as voice } from '../../lib/gender';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Grid } from '../../components/Grid';
import { Btn, Dialog, Notice, P } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { useLayout } from '../../lib/layout';
import { useStored } from '../../lib/store';
import { F } from '../../lib/theme';
import { byId, type Move } from '../../coach/exercises';
import { DAY_TYPE } from '../../coach/labels';
import { CK, useCoach } from '../../coach/store';
import { NUDGE, pickOne, PRAISE } from '../../coach/talk';
import { K } from '../../coach/theme';
import { CoachPage, cs, ExerciseFigure, Pill } from '../../coach/ui';

/** «تماريني»: the day's workout, each move with its picture, sets and a short how-to. */
export default function CoachWorkouts() {
  const { t, lang } = useI18n();
  const L = useLayout();
  const { profile, workouts, day, limits, loaded } = useCoach();
  const [sel, setSel] = useState<number | null>(null);
  const [done, setDone] = useStored<Record<string, boolean>>(CK.done, {});
  const [open, setOpen] = useState<string | null>(null);
  const [say, setSay] = useState<{ text: string; good: boolean } | null>(null);
  if (!loaded) return null;
  if (!profile || !workouts || !day || !limits) return <Redirect href="/coach" />;

  const d = sel ?? day;
  const w = workouts[d - 1];
  const finished = !!done[`w${d}`];
  const dt = DAY_TYPE();
  const male = profile.sex === 'm';
  // Arabic speaks to her or to him
  const g = (f: string, m: string, en: string) => t(male ? m : f, en);
  const loadText = (load?: 'light' | 'heavy') => load === 'heavy'
    ? g('وزن ثقيل تكدرين ترفعيه ٦-١٠ مرات بحركة صحيحة، وزيديه شوية كل أسبوع', 'وزن ثقيل تكدر ترفعه ٦-١٠ مرات بحركة صحيحة، وزيده شوية كل أسبوع', 'A heavy weight you can lift 6–10 times with good form; add a little each week')
    : load === 'light'
      ? g('دمبلز خفيفة ٢-٥ كغ (أو قناني مي)، آخر عدتين لازم يتعبن', 'دمبلز ٥-١٠ كغ، آخر عدتين لازم يتعبن', 'Light dumbbells (2–5 kg, or water bottles); the last two reps should feel hard')
      : '';
  const amountText = (m: Move) => m.unit === 'reps'
    ? t(`${m.sets} × ${m.amount} عدة`, `${m.sets} × ${m.amount} reps`)
    : m.amount >= 120 ? t(`${Math.round(m.amount / 60)} دقيقة`, `${Math.round(m.amount / 60)} min`) : t(`${m.sets} × ${m.amount} ثانية`, `${m.sets} × ${m.amount} s`);

  const section = (title: string, moves: Move[]) => moves.length ? (
    <View style={{ gap: 10 }}>
      <Text style={cs.h}>{title}</Text>
      <Grid minItem={320} max={3} gap={10}>
        {moves.map((m, i) => {
          const ex = byId(m.id);
          const key = `${title}-${i}`;
          const isOpen = open === key;
          return (
            <Pressable key={key} onPress={() => setOpen(isOpen ? null : key)} accessibilityRole="button" accessibilityState={{ expanded: isOpen }} style={[cs.card, { flex: 1 }]}>
              <View style={[cs.row, { alignItems: 'flex-start' }]}>
                <ExerciseFigure ex={ex} size={L.isTablet ? 120 : 96} still={!isOpen && !L.isTablet} sex={profile.sex ?? 'f'} label={ex.name[lang]} />
                <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                  <Text style={cs.h}>{ex.name[lang]}</Text>
                  <Pill text={amountText(m)} bg={K.vanilla} />
                  <Text style={cs.small}>{ex.muscles[lang]}</Text>
                  {ex.load ? <Pill text={ex.load === 'heavy' ? t('🏋️ أثقال قوية', '🏋️ Heavy') : t('💪 دمبلز خفيفة', '💪 Light dumbbells')} bg={K.lilacSoft} /> : null}
                </View>
              </View>
              {isOpen ? (
                <View style={{ gap: 4 }}>
                  {ex.how.map((h, j) => <Text key={j} style={cs.p}>{j + 1}. {voice(h, lang)}</Text>)}
                  {ex.load ? <Text style={cs.small}>{loadText(ex.load)}</Text> : null}
                  <Text style={cs.small}>{ex.load === 'heavy'
                    ? g('ارتاحي ٢-٣ دقايق بين الجولات', 'ارتاح ٢-٣ دقايق بين الجولات', 'Rest 2–3 minutes between sets')
                    : g('ارتاحي ٣٠-٤٥ ثانية بين الجولات', 'ارتاح ٣٠-٤٥ ثانية بين الجولات', 'Rest 30–45 seconds between sets')}</Text>
                </View>
              ) : <Text style={cs.small}>{g('اضغطي حتى تشوفين الحركة والشرح', 'اضغط حتى تشوف الحركة والشرح', 'Tap to see the move and how to do it')}</Text>}
            </Pressable>
          );
        })}
      </Grid>
    </View>
  ) : null;

  return (
    <CoachPage title={t('تماريني', 'My workouts')} active="workouts" width="wide"
      overlay={say ? (
        <Dialog onDismiss={() => setSay(null)}>
          <Text style={{ fontSize: 44, textAlign: 'center' }} accessibilityElementsHidden>{say.good ? '🏆' : '😤'}</Text>
          <P bold center>{say.text}</P>
          <Btn label={say.good ? t('شكراً 💜', 'Thanks 💜') : t('تمام، راح أسويه', 'OK, I’ll do it')} color={K.indigo} onPress={() => setSay(null)} />
        </Dialog>
      ) : null}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 2 }}>
        {workouts.map(x => {
          const on = x.day === d;
          return (
            <Pressable key={x.day} onPress={() => setSel(x.day)} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={t(`اليوم ${x.day}`, `Day ${x.day}`)}
              style={[styles.dayChip, on && { backgroundColor: K.indigo }, x.day === day && !on && { borderColor: K.indigo }]}>
              <Text style={[styles.dayN, on && { color: K.white }]}>{x.day}</Text>
              <Text style={[styles.dayL, on && { color: K.white }]}>{done[`w${x.day}`] ? '✓' : x.type === 'rest' ? t('راحة', 'rest') : x.day === day ? t('اليوم', 'today') : ''}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={[cs.card, { backgroundColor: K.vanilla }]}>
        <Text style={cs.small}>{t(`اليوم ${d} · حوالي ${w.minutes} دقيقة`, `Day ${d} · about ${w.minutes} minutes`)}</Text>
        <Text style={styles.title}>{dt[w.type]}</Text>
        {w.type === 'rest' ? <Text style={cs.p}>{t('اليوم راحة لعضلاتج: امشي بهدوء وسوي إطالة، وهذا يساعد جسمج يتعافى.', 'Rest day for your muscles: an easy walk and stretches help your body recover.')}</Text> : null}
      </View>
      {limits.gentleOnly ? <Notice tone="note" title={t('بعد العملية: حركة لطيفة بس', 'After surgery: gentle movement only')} body={t('أول ٣ أشهر نكتفي بالمشي والحركات الخفيفة. من يسمحلج طبيبج عدلي معلوماتج وراح تتغير التمارين.', 'For the first 3 months we stick to walking and light moves. When your doctor clears you, update your info and the workouts will change.')} /> : null}
      {limits.avoid.length && !limits.gentleOnly ? <Notice tone="info" title={t('شلت التمارين اللي ما تناسب حالتج أو عملياتج', 'I removed moves that don’t suit your health or surgeries')} /> : null}

      {section(t('تحمية', 'Warm-up'), w.warm)}
      {section(t('التمرين', 'Workout'), w.main)}
      {section(t('تبريد وإطالة', 'Cool-down'), w.cool)}

      {finished ? (
        <Notice tone="ok" title={t('خلصتي تمرين هاليوم 💪', 'Workout done for this day 💪')} />
      ) : (
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          <Btn label={t('خلصت تمريني ✅', 'I finished ✅')} color={K.indigo} style={{ flex: 2, minWidth: 180 }}
            onPress={() => { setDone({ ...done, [`w${d}`]: true }); setSay({ good: true, text: voice(pickOne(PRAISE), lang) }); }} />
          {d === day ? <Btn kind="ghost" label={t('ما كدرت اليوم', 'Couldn’t today')} style={{ flex: 1, minWidth: 140 }} onPress={() => setSay({ good: false, text: voice(pickOne(NUDGE), lang) })} /> : null}
        </View>
      )}
      <Text style={[cs.small, { textAlign: 'center' }]}>{t('وكفي إذا حسيتي ألم حاد، دوخة أو ضيق نفس، وراجعي طبيبج.', 'Stop if you feel sharp pain, dizziness or shortness of breath, and see your doctor.')}</Text>
    </CoachPage>
  );
}

const styles = StyleSheet.create({
  dayChip: { width: 48, minHeight: 56, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  dayN: { fontFamily: F.title, fontSize: 18, lineHeight: 24, color: K.ink },
  dayL: { fontFamily: F.body, fontSize: 10, color: K.muted },
  title: { fontFamily: F.title, fontSize: 24, lineHeight: 34, color: K.ink },
});
