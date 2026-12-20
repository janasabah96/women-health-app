import { Redirect, router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Screen } from '../../components/Screen';
import { Icon, ICON } from '../../components/ui';
import { useLayout } from '../../lib/layout';
import { useI18n } from '../../lib/i18n';
import { F } from '../../lib/theme';
import { useCoach } from '../../coach/store';
import { K } from '../../coach/theme';
import { CICON } from '../../coach/ui';

/** «مدربي اليومي» intro: the two palette colours split the screen, like the colour card. */
export default function CoachIntro() {
  const { t } = useI18n();
  const L = useLayout();
  const { profile, loaded } = useCoach();
  if (!loaded) return null;
  if (profile) return <Redirect href="/coach/plan" />;

  const features: [string, string, string][] = [
    [ICON.food, t('خطة أكل لشهر كامل', 'A full month of meals'), t('محسوبة السعرات والماكروز، وتختارلج كيتو أو لو كارب أو سعرات', 'Calories and macros worked out; keto, low carb or calorie plan picked for you')],
    [CICON.dumbbell, t('تمارين بالصور والشرح', 'Workouts with pictures'), t('جدول ٣٠ يوم يناسب جسمج وعملياتج', 'A 30-day schedule that suits your body and surgeries')],
    [CICON.people, t('رفيقة الرحلة', 'A journey buddy'), t('تتشاركون الخطوات، وتنفتحلكم ألعاب من توصلون', 'Share your steps and unlock games when you reach them')],
    [CICON.coach, t('مدربي', 'My coach'), t('دزيله صور أكلج، يحفزج ويتابعج حتى تلتزمين', 'Send it your meals; it cheers you on and keeps you on track')],
  ];

  return (
    <Screen maxWidth="wide" bg={[K.lilac, K.lilac]}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View style={[{ flexGrow: 1 }, L.landscape && { flexDirection: 'row' }]}>
          <View style={[styles.top, L.landscape && { flex: 1 }]}>
            <Text style={styles.kicker}>{t('رفيقتج الجديدة', 'Your new companion')}</Text>
            <Text style={styles.title} accessibilityRole="header">{t('مدربي اليومي', 'My Daily Coach')}</Text>
            <Text style={styles.sub}>{t('جسم أحلامج بانتظارج 💜', 'Your dream body is waiting 💜')}</Text>
          </View>
          <View style={[styles.bottom, L.landscape && { flex: 1, borderTopLeftRadius: 0, borderBottomLeftRadius: 36 }]}>
            <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center', gap: 14 }}>
              {features.map(([icon, h, s]) => (
                <View key={h} style={styles.feat}>
                  <View style={styles.featIcon}><Icon d={icon} color={K.indigo} /></View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.featH}>{h}</Text>
                    <Text style={styles.featS}>{s}</Text>
                  </View>
                </View>
              ))}
              <View style={{ height: 6 }} />
              <PrimaryButton label={t('يلا نبدي', 'Let’s start')} onPress={() => router.push('/coach/name')} />
              <Text style={styles.note}>{t('للتوعية والمتابعة، وما يغني عن طبيبج أو أخصائية التغذية.', 'For guidance and tracking; it doesn’t replace your doctor or dietitian.')}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: 'center', justifyContent: 'center', paddingVertical: 48, paddingHorizontal: 24, gap: 6 },
  kicker: { fontFamily: F.bodyMedium, fontSize: 14, color: K.ink, backgroundColor: K.vanilla, paddingHorizontal: 14, paddingVertical: 4, borderRadius: 16, overflow: 'hidden' },
  title: { fontFamily: F.title, fontSize: 46, lineHeight: 64, color: K.ink, textAlign: 'center' },
  sub: { fontFamily: F.bodyMedium, fontSize: 16, color: K.text, textAlign: 'center' },
  bottom: { flexGrow: 1, backgroundColor: K.vanilla, borderTopLeftRadius: 36, borderTopRightRadius: 36, padding: 24, paddingBottom: 28 },
  feat: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  featIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: K.lilac, alignItems: 'center', justifyContent: 'center' },
  featH: { fontFamily: F.bodySemi, fontSize: 16, lineHeight: 24, color: K.ink },
  featS: { fontFamily: F.body, fontSize: 13.5, lineHeight: 21, color: K.text },
  note: { fontFamily: F.body, fontSize: 11.5, lineHeight: 18, color: K.muted, textAlign: 'center' },
});
