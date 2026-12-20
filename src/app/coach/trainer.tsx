import { Redirect } from 'expo-router';
import { say } from '../../lib/gender';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { useI18n } from '../../lib/i18n';
import { useStored } from '../../lib/store';
import { analyseMeal, mealTotals, type MealGuess } from '../../coach/api';
import { Chat, type Bubble, type Photo } from '../../coach/Chat';
import { CK, useCoach } from '../../coach/store';
import { HUNGRY, mealFeedback, NUDGE, OTHER, pickOne, PRAISE, replyTo, tagsOf, TIRED, type FoodTag, type MealFeedback } from '../../coach/talk';
import { K } from '../../coach/theme';
import { CoachPage, cs } from '../../coach/ui';

interface Msg { id: string; from: 'me' | 'coach'; text?: string; photo?: string; feedback?: MealFeedback; meal?: MealGuess; retry?: boolean; t: number }

/** «مدربي»: send food photos for feedback, tell it whether you trained, get cheered on (or told off). */
export default function Trainer() {
  const { t, lang } = useI18n();
  const { profile, targets, day, loaded } = useCoach();
  const [msgs, setMsgs, msgsLoaded] = useStored<Msg[]>(CK.chat, []);
  const [done, setDone] = useStored<Record<string, boolean>>(CK.done, {});
  const [typing, setTyping] = useState(false);

  // first visit: a hello
  useEffect(() => {
    if (!msgsLoaded || !profile || msgs.length) return;
    setMsgs([{ id: 'hi', from: 'coach', t: Date.now(), text: t(`هلا ${profile.name}! أني مدربج 💜 دزيلي صورة أي أكلة وأكلج شنو بيها غلط وشنو تزيدين وتنقصين. وكوليلي كل يوم سويتي تمارينج لو لا… وانتبهي، إذا ما سويتي راح أرزلج 😤`, `Hi ${profile.name}! I’m your coach 💜 Send me a photo of any meal and I’ll tell you what’s wrong and what to add or cut. Tell me every day whether you trained… and if you didn’t, I’ll tell you off 😤`) }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [msgsLoaded, profile]);

  if (!loaded || !msgsLoaded) return null;
  if (!profile || !targets) return <Redirect href="/coach" />;

  const id = () => String(Date.now()) + Math.random().toString(36).slice(2, 6);
  const push = (mine: Omit<Msg, 'id' | 't'> | null, coach: Omit<Msg, 'id' | 't'>) => {
    if (mine) setMsgs(old => [...old, { ...mine, id: id(), t: Date.now() }].slice(-150));
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs(old => [...old, { ...coach, id: id(), t: Date.now() }].slice(-150));
    }, 900);
  };

  const trained = () => {
    if (day) setDone({ ...done, [`w${day}`]: true });
    push({ from: 'me', text: t('سويت تماريني ✅', 'I did my workout ✅') }, { from: 'coach', text: say(pickOne(PRAISE), lang) });
  };
  const skipped = () => push({ from: 'me', text: t('ما سويت اليوم 😔', 'I didn’t train today 😔') }, { from: 'coach', text: say(pickOne(NUDGE), lang) });

  const onSend = (text: string) => {
    const kind = replyTo(text);
    if (kind === 'done') return void (day && setDone({ ...done, [`w${day}`]: true }), push({ from: 'me', text }, { from: 'coach', text: say(pickOne(PRAISE), lang) }));
    if (kind === 'missed') return push({ from: 'me', text }, { from: 'coach', text: say(pickOne(NUDGE), lang) });
    if (kind === 'hungry') return push({ from: 'me', text }, { from: 'coach', text: say(pickOne(HUNGRY), lang) });
    if (kind === 'tired') return push({ from: 'me', text }, { from: 'coach', text: say(pickOne(TIRED), lang) });
    if (kind === 'food') return push({ from: 'me', text }, { from: 'coach', feedback: mealFeedback(tagsOf(text), targets.diet) });
    push({ from: 'me', text }, { from: 'coach', text: say(pickOne(OTHER), lang) });
  };

  // the photo goes to the meal reader; it names each food with grams and macros, and I judge it by her diet
  const onPhoto = async ({ uri, base64 }: Photo) => {
    setMsgs(old => [...old, { id: id(), from: 'me' as const, photo: uri, t: Date.now() }].slice(-150));
    const say2 = (m: Omit<Msg, 'id' | 't'>) => setMsgs(old => [...old, { ...m, id: id(), t: Date.now() }].slice(-150));
    if (!base64) return say2({ from: 'coach', retry: true, text: t('ما كدرت أفتح الصورة 😕 جربي صورة ثانية، أو اكتبيلي شنو أكلتي وأحلله.', 'I couldn’t open that photo 😕 try another, or type what you ate and I’ll check it.') });
    setTyping(true);
    try {
      const meal = await analyseMeal(base64);
      if (meal.not_food || !meal.foods.length) return say2({ from: 'coach', text: t('ما شفت أكل بالصورة 🤔 صوري الصحن من فوك وبضوء زين.', 'I can’t see food in that photo 🤔 shoot the plate from above in good light.') });
      // her diet's advice, from what was found on the plate
      const names = meal.foods.map(f => `${f.ar} ${f.en}`).join(' ');
      const tot = mealTotals(meal);
      const tags = new Set<FoodTag>(tagsOf(names));
      if (meal.foods.some(f => f.fried)) tags.add('fried');
      if (meal.foods.some(f => f.sugary)) tags.add('sugar');
      if (tot.p >= 15) tags.add('protein');
      if (tot.c >= 30) tags.add('carb');
      say2({ from: 'coach', meal, feedback: mealFeedback([...tags], targets.diet) });
    } catch {
      say2({ from: 'coach', retry: true, text: t('ما كدرت أحلل الصورة هسه (تأكدي من النت). اكتبيلي شنو بالصحن وأحلله فوراً.', 'I couldn’t analyse the photo right now (check your connection). Type what’s on the plate and I’ll check it straight away.') });
    } finally {
      setTyping(false);
    }
  };

  const perMeal = Math.round(targets.kcal / targets.meals);
  const mealCard = (m: MealGuess) => {
    const tot = mealTotals(m);
    const share = Math.round((tot.kcal / targets.kcal) * 100);
    return (
      <View style={{ gap: 6 }}>
        <Text style={cs.h}>🍽️ {lang === 'ar' ? m.dish_ar || m.dish_en : m.dish_en || m.dish_ar}</Text>
        {m.foods.map((f, i) => (
          <View key={i} style={[cs.row, { alignItems: 'flex-start' }]}>
            <Text style={[cs.p, { flex: 1 }]}>• {lang === 'ar' ? f.ar : f.en} <Text style={cs.small}>({f.grams}{t('غ', 'g')})</Text></Text>
            <Text style={[cs.small, { flexShrink: 0 }]}>{f.kcal} {t('سعرة', 'kcal')}</Text>
          </View>
        ))}
        <View style={{ padding: 8, borderRadius: 12, backgroundColor: 'rgba(240,231,229,0.8)', gap: 2 }}>
          <Text style={cs.h}>{t(`المجموع ≈ ${tot.kcal} سعرة`, `Total ≈ ${tot.kcal} kcal`)}</Text>
          <Text style={cs.small}>{t(`بروتين ${tot.p}غ · كارب ${tot.c}غ · دهون ${tot.f}غ`, `Protein ${tot.p}g · Carbs ${tot.c}g · Fat ${tot.f}g`)}</Text>
          <Text style={cs.small}>{t(`يعني ${share}% من سعرات يومج (وجبتج المثالية حوالي ${perMeal})`, `That’s ${share}% of your day (an ideal meal for you is about ${perMeal})`)}</Text>
        </View>
        {tot.kcal > perMeal * 1.35 ? <Text style={cs.p}>⚠️ {t('الوجبة أكبر من حصتج، صغري الكمية أو خففي باقي اليوم.', 'This meal is bigger than your share: cut the portion or eat lighter for the rest of the day.')}</Text> : null}
        {m.confidence === 'low' ? <Text style={cs.small}>{t('الصورة مو واضحة هواية، فالأرقام تقريبية أكثر.', 'The photo isn’t very clear, so the numbers are rougher.')}</Text> : null}
      </View>
    );
  };

  const fb = (f: MealFeedback) => (
    <View style={{ gap: 6 }}>
      <Text style={cs.h}>{say(f.summary, lang)}</Text>
      {f.good.map((x, i) => <Text key={'g' + i} style={cs.p}>✅ {say(x, lang)}</Text>)}
      {f.wrong.map((x, i) => <Text key={'w' + i} style={cs.p}>⚠️ {say(x, lang)}</Text>)}
      {f.add.map((x, i) => <Text key={'a' + i} style={cs.p}>➕ {say(x, lang)}</Text>)}
      {f.less.map((x, i) => <Text key={'l' + i} style={cs.p}>➖ {say(x, lang)}</Text>)}
    </View>
  );

  const last = msgs[msgs.length - 1];
  const bubbles: Bubble[] = msgs.map(m => ({
    id: m.id,
    me: m.from === 'me',
    text: m.text,
    photo: m.photo,
    extra: m.meal || m.feedback ? (
      <View style={{ gap: 10 }}>
        {m.meal ? mealCard(m.meal) : null}
        {m.feedback ? fb(m.feedback) : null}
      </View>
    ) : m.retry && m === last ? <Text style={cs.small}>{t('📷 اضغطي زر الكاميرا تحت حتى تدزين صورة ثانية', '📷 Tap the camera button below to send another photo')}</Text> : undefined,
  }));

  return (
    <CoachPage title={t('مدربي', 'My coach')} active="trainer" scroll={false}>
      <Chat
        avatar="🏋️‍♀️"
        typing={typing}
        bubbles={bubbles}
        onSend={onSend}
        onPhoto={onPhoto}
        quick={[
          [t('سويت تماريني ✅', 'I trained ✅'), trained],
          [t('ما سويت اليوم 😔', 'Didn’t train 😔'), skipped],
          [t('جوعانة 😩', 'I’m hungry 😩'), () => onSend(t('جوعانة', 'I’m hungry'))],
          [t('تعبانة', 'I’m tired'), () => onSend(t('تعبانة', 'I’m tired'))],
        ]}
      />
    </CoachPage>
  );
}
