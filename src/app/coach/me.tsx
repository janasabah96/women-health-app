import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Switch, Text, View } from 'react-native';
import { Btn, Dialog, Field, Notice, P, ui } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { getItem, KEYS } from '../../lib/storage';
import { num, useStored } from '../../lib/store';
import { scheduleReminders, stopReminders } from '../../coach/notify';
import { ResultView } from '../../coach/ResultView';
import { CK, today, useCoach } from '../../coach/store';
import { K } from '../../coach/theme';
import { CoachPage, cs } from '../../coach/ui';

/** «ملفي»: her numbers, weight log, reminders, edit, start the month again. */
export default function CoachMe() {
  const { t, lang } = useI18n();
  const { profile, setProfile, targets, loaded } = useCoach();
  const [weights, setWeights] = useStored<{ day: string; kg: number }[]>(CK.weights, []);
  const [reminders, setReminders] = useStored<boolean>(CK.reminders, true);
  const [kg, setKg] = useState('');
  const [note, setNote] = useState('');
  const [restart, setRestart] = useState(false);
  const [mode, setMode] = useState<string | null>(null);
  useEffect(() => { getItem(KEYS.mode).then(setMode); }, []);

  if (!loaded) return null;
  if (!profile || !targets) return <Redirect href="/coach" />;

  const logWeight = () => {
    const w = num(kg);
    if (!(w >= 30 && w <= 300)) return setNote(t('اكتبي وزن صحيح بالكيلو', 'Enter a valid weight in kg'));
    const first = weights[0]?.kg ?? profile.weightKg;
    setWeights([...weights.filter(x => x.day !== today()), { day: today(), kg: w }]);
    setProfile({ ...profile, weightKg: w });
    setKg('');
    const diff = Math.round((w - first) * 10) / 10;
    const good = profile.goal === 'gain' ? diff > 0 : diff < 0;
    setNote(diff === 0 ? t('ثابتة، كملي وراح يتحرك 💜', 'Steady; keep going and it will move 💜') : good ? t(`عاشت ايدج! ${Math.abs(diff)} كغ من البداية 🎉 حدثت سعراتج`, `Well done! ${Math.abs(diff)} kg since the start 🎉 Your calories are updated`) : t('لا تزعلين، الوزن يتذبذب بالمي والدورة. التزمي أسبوع وشوفي', 'Don’t worry, weight swings with water and your cycle. Commit for a week and see'));
  };

  const toggleReminders = async (v: boolean) => {
    setReminders(v);
    if (!v) return stopReminders();
    const r = await scheduleReminders(lang);
    if (r === 'denied') setNote(t('الإشعارات مسكرة من إعدادات الجهاز', 'Notifications are off in your phone settings'));
    if (r === 'unsupported') setNote(t('الإشعارات تشتغل بتطبيق الموبايل بس', 'Reminders work in the phone app only'));
  };

  return (
    <CoachPage title={t('ملفي', 'My profile')} active="me" width="content"
      overlay={restart ? (
        <Dialog onDismiss={() => setRestart(false)}>
          <P bold>{t('نبدي الشهر من جديد من اليوم؟', 'Start the month again from today?')}</P>
          <P>{t('راح تنمسح علامات اليوم المخلص وتنعمل خطة أكل جديدة.', 'Ticks are cleared and you get a fresh meal plan.')}</P>
          <Btn label={t('إي، من جديد', 'Yes, start again')} color={K.indigo} onPress={() => { setProfile({ ...profile, start: today(), seed: Math.floor(Math.random() * 1e9) }); setRestart(false); }} />
          <Btn kind="ghost" label={t('لا', 'No')} onPress={() => setRestart(false)} />
        </Dialog>
      ) : null}>
      <View style={cs.card}>
        <Text style={cs.h}>{t('سجلي وزنج (مرة بالأسبوع، الصبح على الريق)', 'Log your weight (weekly, in the morning before eating)')}</Text>
        <View style={ui.rowWrap}>
          <Field label={t('وزنج اليوم (كغ)', 'Today’s weight (kg)')} value={kg} onChangeText={setKg} keyboardType="decimal-pad" maxLength={5} />
          <Btn label={t('حفظ', 'Save')} color={K.indigo} onPress={logWeight} style={{ minWidth: 100 }} />
        </View>
        {weights.length ? <Text style={cs.small}>{weights.slice(-6).map(w => `${w.day.slice(5)}: ${w.kg}`).join('  ·  ')}</Text> : null}
        {note ? <Notice tone="info" title={note} /> : null}
      </View>

      <View style={[cs.card, cs.row]}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={cs.h}>{t('تذكيرات مدربي اليومية', 'Daily reminders from my coach')}</Text>
          <Text style={cs.small}>{t('الفطور ٩، المي ١٢:٣٠، الرياضة ٥:٣٠، وسؤال آخر الليل', 'Breakfast 9, water 12:30, workout 5:30, and an evening check-in')}{Platform.OS === 'web' ? t(' (بالموبايل بس)', ' (phone app only)') : ''}</Text>
        </View>
        <Switch value={reminders} onValueChange={toggleReminders} trackColor={{ true: K.indigo, false: '#E3D6DA' }} accessibilityLabel={t('تذكيرات مدربي اليومية', 'Daily reminders from my coach')} />
      </View>

      <ResultView profile={profile} targets={targets} onDiet={d => setProfile({ ...profile, diet: d, seed: profile.seed + 1 })} />

      <Btn kind="soft" label={t('تعديل معلوماتي وقياساتي', 'Edit my information and measurements')} onPress={() => router.push({ pathname: '/coach/info', params: { name: profile.name } })} />
      <Btn kind="ghost" label={t('أبدي الشهر من جديد', 'Start the month again')} onPress={() => setRestart(true)} />
      <Btn kind="ghost" label={t('رجوع لـ Girly Care', 'Back to Girly Care')} onPress={() => router.replace(mode === 'pregnant' ? '/menu' : mode === 'cycle' ? '/cycle' : '/status')} />
    </CoachPage>
  );
}
