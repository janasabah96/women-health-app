import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Bullets, Btn, Card, H2, Icon, ICON, P, Page, PREG_TABS } from '../components/ui';
import { NUTRITION_WEEKS } from '../content/nutritionWeeks';
import { getItem } from '../lib/storage';
import { DATA, useStored } from '../lib/store';
import { C, F } from '../lib/theme';

const IMG = {
  logo: require('../../assets/images/nutrition/logo.webp'),
  mealplan: require('../../assets/images/nutrition/mealplan.webp'),
  daily: require('../../assets/images/nutrition/daily.webp'),
  macros: require('../../assets/images/nutrition/macros.webp'),
  preg: require('../../assets/images/nutrition/preg.webp'),
  mother: require('../../assets/images/nutrition/mother.webp'),
};
const ASSISTANT = 'https://claude.ai/artifact/VaBEHvQFwZa4EHd8jJd4kr';
const clampWeek = (w: number) => Math.max(4, Math.min(40, w));

/** «غذائي»: a food fact for each pregnancy week, the full plan (paid), and what to avoid. */
export default function Nutrition() {
  const [week, setWeek] = useState(22);
  const [sub] = useStored<{ plan: string; since: string } | null>(DATA.sub, null);
  useEffect(() => {
    getItem('pregWeek').then(w => { if (Number(w)) setWeek(clampWeek(Number(w))); });
  }, []);
  const [icon, title, fact, tip] = NUTRITION_WEEKS[week - 4];

  return (
    <Page title="غذائي" tabs={PREG_TABS} active="food">
      <Card>
        <View style={styles.weekRow}>
          <Arrow label="الأسبوع السابق" d={ICON.chevR} disabled={week <= 4} onPress={() => setWeek(clampWeek(week - 1))} />
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={styles.small}>معلومة الأسبوع الغذائية</Text>
            <Text style={styles.week} accessibilityLiveRegion="polite">الأسبوع {week}</Text>
          </View>
          <Arrow label="الأسبوع التالي" d={ICON.chevL} disabled={week >= 40} onPress={() => setWeek(clampWeek(week + 1))} />
        </View>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
          <Text style={{ fontSize: 30 }}>{icon}</Text>
          <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
            <H2>{title}</H2>
            <P>{fact}</P>
          </View>
        </View>
        <View style={styles.tip}><P color="#2F5F50"><Text style={{ fontFamily: F.bodySemi }}>جرّبي هالأسبوع: </Text>{tip}</P></View>
      </Card>

      <Card tone="#F4EFFB">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Image source={IMG.logo} style={{ width: 64, height: 64 }} contentFit="contain" accessible={false} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <H2>خطتكِ الغذائية الكاملة</H2>
            <P color={C.muted}>لكِ ولطفلكِ، أثناء الحمل والرضاعة</P>
          </View>
        </View>
        {([
          [IMG.mealplan, 'خطة وجبات يومية بأكل عربي مألوف ومتنوّع، وبديل لكل وجبة'],
          [IMG.daily, 'معلومة غذائية جديدة حسب أسبوع حملكِ'],
          [IMG.macros, 'حساب البروتين والكربوهيدرات والدهون والسعرات حسب احتياجكِ وحالتكِ الصحية'],
          [IMG.preg, 'متابعة زيادة وزن صحية أثناء الحمل'],
          [IMG.mother, 'خطة للرضاعة وما بعد الولادة'],
        ] as const).map(([img, t]) => (
          <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Image source={img} style={{ width: 36, height: 36 }} contentFit="contain" accessible={false} />
            <View style={{ flex: 1, minWidth: 0 }}><P>{t}</P></View>
          </View>
        ))}
        {sub ? (
          <Btn label="افتحي خطتي الغذائية" onPress={() => router.push('/nutrition-plan')} />
        ) : (
          <>
            <Btn label="جرّبي أول أسبوع مجاناً · بعدها 10$" onPress={() => router.push('/subscribe')} />
            <Btn kind="ghost" label="شوفي الخطة (تجربة)" onPress={() => router.push('/nutrition-plan')} />
          </>
        )}
      </Card>

      <Pressable onPress={() => Linking.openURL(ASSISTANT)} accessibilityRole="link" style={styles.link}>
        <Text style={{ fontSize: 24 }}>🥗</Text>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.linkTitle}>مساعدة التغذية الذكية</Text>
          <P size={12.5} color={C.muted}>اكتبي أو صوّري وجبتكِ، وتقيّملكِ السعرات وتوقيت النشويات حسب حالتكِ</P>
        </View>
        <Icon d={ICON.chevL} size={18} />
      </Pressable>

      <Card>
        <H2>تجنّبي أثناء الحمل</H2>
        <Bullets items={[
          'الأجبان والحليب غير المبستر',
          'اللحوم والبيض النيء أو قليل الطهي',
          'الأسماك عالية الزئبق (القرش، أبو سيف)',
          'الإكثار من الكبدة',
          'الكافيين فوق 200 ملغ يومياً (تقريباً كوبين قهوة)',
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
