import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Bullets, Btn, Card, H2, Icon, ICON, P, Page, PREG_TABS } from '../components/ui';
import { NUTRITION_WEEKS as WEEKS_AR } from '../content/nutritionWeeks';
import { NUTRITION_WEEKS as WEEKS_EN } from '../content/nutritionWeeks.en';
import { getItem } from '../lib/storage';
import { DATA, useStored } from '../lib/store';
import { C, F } from '../lib/theme';
import { currentLang, tr } from '../lib/i18n';

const IMG = {
  logo: require('../../assets/images/nutrition/logo.webp'),
  mealplan: require('../../assets/images/nutrition/mealplan.webp'),
  daily: require('../../assets/images/nutrition/daily.webp'),
  macros: require('../../assets/images/nutrition/macros.webp'),
  preg: require('../../assets/images/nutrition/preg.webp'),
  mother: require('../../assets/images/nutrition/mother.webp'),
};
const NUTRITION_WEEKS = currentLang() === 'en' ? WEEKS_EN : WEEKS_AR;
const clampWeek = (w: number) => Math.max(4, Math.min(40, w));

/** «غذائي»: a food fact for each pregnancy week, the full plan (paid), and what to avoid. */
export default function Nutrition() {
  const [week, setWeek] = useState(22);
  const [sub] = useStored<{ plan: string; since: string } | null>(DATA.sub, null);
  // «غذائي» is paid: one free day (shared with the plan and «اسأليني»), then the yearly subscription
  const [start, setStart, startLoaded] = useStored<number>('nutriStart', 0);
  useEffect(() => { if (startLoaded && !start) setStart(Date.now()); }, [startLoaded, start, setStart]);
  const locked = !sub && startLoaded && !!start && Date.now() - start >= 864e5;
  useEffect(() => {
    getItem('pregWeek').then(w => { if (Number(w)) setWeek(clampWeek(Number(w))); });
  }, []);
  const [icon, title, fact, tip] = NUTRITION_WEEKS[week - 4];

  return (
    <Page title={tr('غذائي', 'My food')} tabs={PREG_TABS} active="food">
      {locked ? (
        <Card tone="#F4EFFB">
          <H2>{tr('🔒 خلص يومكِ المجاني', '🔒 Your free day is over')}</H2>
          <P>{tr('معلومة الأسبوع والخطة الغذائية و«اسأليني» تنفتح ويّا الاشتراك السنوي.', 'The weekly fact, the nutrition plan and “Ask me” open with the yearly subscription.')}</P>
        </Card>
      ) : (
        <Card>
          <View style={styles.weekRow}>
            <Arrow label={tr('الأسبوع السابق', 'Previous week')} d={ICON.chevR} disabled={week <= 4} onPress={() => setWeek(clampWeek(week - 1))} />
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={styles.small}>{tr('معلومة الأسبوع الغذائية', 'Food fact of the week')}</Text>
              <Text style={styles.week} accessibilityLiveRegion="polite">{tr('الأسبوع', 'Week')} {week}</Text>
            </View>
            <Arrow label={tr('الأسبوع التالي', 'Next week')} d={ICON.chevL} disabled={week >= 40} onPress={() => setWeek(clampWeek(week + 1))} />
          </View>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
            <Text style={{ fontSize: 30 }}>{icon}</Text>
            <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
              <H2>{title}</H2>
              <P>{fact}</P>
            </View>
          </View>
          <View style={styles.tip}><P color="#2F5F50"><Text style={{ fontFamily: F.bodySemi }}>{tr('جرّبي هالأسبوع:', 'Try this week:')} </Text>{tip}</P></View>
        </Card>
      )}

      <Card tone="#F4EFFB">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Image source={IMG.logo} style={{ width: 64, height: 64 }} contentFit="contain" accessible={false} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <H2>{tr('خطتكِ الغذائية الكاملة', 'Your full nutrition plan')}</H2>
            <P color={C.muted}>{tr('لكِ ولطفلكِ، أثناء الحمل والرضاعة', 'For you and your baby, in pregnancy and breastfeeding')}</P>
          </View>
        </View>
        {([
          [IMG.mealplan, tr('خطة وجبات يومية بأكل عربي مألوف ومتنوّع، وبديل لكل وجبة', 'A daily meal plan with familiar, varied dishes, and a swap for every meal')],
          [IMG.daily, tr('معلومة غذائية جديدة حسب أسبوع حملكِ', 'A new food fact for each week of your pregnancy')],
          [IMG.macros, tr('حساب البروتين والكربوهيدرات والدهون والسعرات حسب احتياجكِ وحالتكِ الصحية', 'Protein, carbs, fat and calories worked out for your needs and health')],
          [IMG.preg, tr('متابعة زيادة وزن صحية أثناء الحمل', 'Tracking healthy weight gain in pregnancy')],
          [IMG.mother, tr('خطة للرضاعة وما بعد الولادة', 'A plan for breastfeeding and after birth')],
        ] as const).map(([img, t]) => (
          <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Image source={img} style={{ width: 36, height: 36 }} contentFit="contain" accessible={false} />
            <View style={{ flex: 1, minWidth: 0 }}><P>{t}</P></View>
          </View>
        ))}
        <P size={12.5} color="#5C4F86">{tr('الـ 10 دولار اشتراك سنوي يشمل «غذائي» و«اسأليني» سوا.', 'The $10 is a yearly subscription covering both “My food” and “Ask me”.')}</P>
        {sub ? (
          <Btn label={tr('افتحي خطتي الغذائية', 'Open my nutrition plan')} onPress={() => router.push('/nutrition-plan')} />
        ) : (
          <>
            <Btn label={locked ? tr('اشتركي بـ 10 دولار للسنة', 'Subscribe for $10 a year') : tr('جرّبي يوم مجاني · بعدها 10 دولار للسنة', 'Try one free day · then $10 a year')} onPress={() => router.push('/subscribe')} />
            {locked ? null : <Btn kind="ghost" label={tr('شوفي خطتكِ كمثال (يوم مجاني)', 'See your plan as an example (free day)')} onPress={() => router.push('/nutrition-plan')} />}
          </>
        )}
      </Card>

      <Card>
        <H2>{tr('تجنّبي أثناء الحمل', 'Avoid in pregnancy')}</H2>
        <Bullets items={[
          tr('الأجبان والحليب غير المبستر', 'Unpasteurised cheese and milk'),
          tr('اللحوم والبيض النيء أو قليل الطهي', 'Raw or undercooked meat and eggs'),
          tr('الأسماك عالية الزئبق (القرش، أبو سيف)', 'High-mercury fish (shark, swordfish)'),
          tr('الإكثار من الكبدة', 'Lots of liver'),
          tr('الكافيين فوق 200 ملغ يومياً (تقريباً كوبين قهوة)', 'More than 200 mg caffeine a day (about two cups of coffee)'),
        ]} />
      </Card>
    </Page>
  );
}

function Arrow({ label, d, onPress, disabled }: { label: string; d: string; onPress: () => void; disabled: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} style={[styles.arrow, disabled && { opacity: 0.35 }]}>
      <Icon d={d} size={20} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  weekRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  small: { fontFamily: F.body, fontSize: 12, color: C.muted },
  week: { fontFamily: F.titleBold, fontSize: 18, color: C.plum },
  arrow: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#F4F1FA', alignItems: 'center', justifyContent: 'center' },
  tip: { backgroundColor: '#E8F5EE', borderRadius: 14, padding: 12 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.white, borderRadius: 18, padding: 14, minHeight: 64, borderWidth: 1, borderColor: '#EEE8F8' },
  linkTitle: { fontFamily: F.bodySemi, fontSize: 15, color: C.plum },
});
