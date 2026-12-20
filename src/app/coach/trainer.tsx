import { Redirect } from 'expo-router';
import { say } from '../../lib/gender';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Btn, Chips } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { useStored } from '../../lib/store';
import { Chat, type Bubble } from '../../coach/Chat';
import { CK, useCoach } from '../../coach/store';
import { HUNGRY, mealFeedback, NUDGE, OTHER, pickOne, PRAISE, replyTo, tagsOf, TIRED, type FoodTag, type MealFeedback } from '../../coach/talk';
import { K } from '../../coach/theme';
import { CoachPage, cs } from '../../coach/ui';

interface Msg { id: string; from: 'me' | 'coach'; text?: string; photo?: string; feedback?: MealFeedback; askTags?: boolean; t: number }

const PLATE = (t: (a: string, e: string) => string): [FoodTag | string, string][] => [
  ['carb:rice', t('تمن / رز', 'Rice')], ['carb:bread', t('خبز / صمون', 'Bread')], ['carb:potato', t('بطاطا / معكرونة', 'Potato / pasta')],
  ['protein:chicken', t('دجاج', 'Chicken')], ['protein:meat', t('لحم / كباب', 'Meat / kebab')], ['protein:fish', t('سمك', 'Fish')], ['protein:egg', t('بيض', 'Eggs')],
  ['veg', t('سلطة / خضار', 'Salad / veg')], ['fruit', t('فواكه', 'Fruit')], ['dairy', t('لبن / جبن', 'Yogurt / cheese')],
  ['fried', t('مقلي', 'Fried')], ['sugar', t('حلويات', 'Sweets')], ['drink', t('غازي / عصير', 'Soda / juice')], ['fat', t('زيت / مكسرات', 'Oil / nuts')],
];

/** «مدربي»: send food photos for feedback, tell it whether you trained, get cheered on (or told off). */
export default function Trainer() {
  const { t, lang } = useI18n();
  const { profile, targets, day, loaded } = useCoach();
  const [msgs, setMsgs, msgsLoaded] = useStored<Msg[]>(CK.chat, []);
  const [done, setDone] = useStored<Record<string, boolean>>(CK.done, {});
  const [picked, setPicked] = useState<string[]>([]);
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
      setMsgs(old => [...old.map(m => ({ ...m, askTags: false })), { ...coach, id: id(), t: Date.now() }].slice(-150));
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

  const onPhoto = (photo: string) => {
    setPicked([]);
    push({ from: 'me', photo }, { from: 'coach', askTags: true, text: t('شكلها تشهي 😋 كوليلي شنو بالصحن حتى أحللها:', 'Looks tasty 😋 tell me what’s on the plate so I can check it:') });
  };

  const analyse = () => {
    const tags = [...new Set(picked.map(p => p.split(':')[0] as FoodTag))];
    if (!tags.length) return;
    const names = PLATE(t).filter(([k]) => picked.includes(k as string)).map(([, l]) => l).join(t('، ', ', '));
    setPicked([]);
    push({ from: 'me', text: names }, { from: 'coach', feedback: mealFeedback(tags, targets.diet) });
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
    extra: m.feedback ? fb(m.feedback) : m.askTags && m === last ? (
      <View style={{ gap: 8 }}>
        <Chips multi options={PLATE(t) as [string, string][]} value={picked} onChange={k => setPicked(p => (p.includes(k) ? p.filter(x => x !== k) : [...p, k]))} />
        <Btn label={t('حلليها 🔍', 'Check it 🔍')} color={K.indigo} disabled={!picked.length} onPress={analyse} />
      </View>
    ) : undefined,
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
