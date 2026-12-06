import { StyleSheet, Text, View } from 'react-native';
import { Bullets, Card, CYCLE_TABS, H2, P, Page } from '../components/ui';
import { Grid } from '../components/Grid';
import { C } from '../lib/theme';
import { tr } from '../lib/i18n';

// Short, calm tips; nothing here replaces a doctor and no medicine is suggested.
const GROUPS: { icon: string; title: string; bg: string; ink: string; items: string[] }[] = [
  { icon: '🌷', title: tr('لتخفيف ألم الدورة', 'To ease period pain'), bg: '#FBDDE5', ink: '#A8475C', items: [tr('قربة ماي دافي على بطنكِ أو ظهركِ.', 'A hot water bottle on your tummy or back.'), tr('مشي خفيف أو تمطّط هادئ يرخّي العضلات.', 'A light walk or gentle stretching relaxes the muscles.'), tr('مساج ناعم لأسفل البطن بحركات دائرية.', 'A soft circular massage on your lower tummy.'), tr('نامي على جنبكِ ورجليكِ ملمومة، وارتاحي.', 'Lie on your side with your knees drawn up, and rest.')] },
  { icon: '🩸', title: tr('حتى ما يصير عندكِ فقر دم', 'To avoid anaemia'), bg: '#F8D9CF', ink: '#9A4B26', items: [tr('كلي أكلات بيها حديد: لحم، عدس، سبانخ، بيض.', 'Eat iron-rich foods: meat, lentils, spinach, eggs.'), tr('ويّاها برتقالة أو ليمون، تساعد جسمكِ ياخذ الحديد.', 'Add an orange or lemon; it helps your body take in the iron.'), tr('خلي الشاي والقهوة بعيد عن الأكل شوية.', 'Keep tea and coffee a little away from meals.'), tr('إذا تحسين بدوخة أو تعب ما يروح، راجعي طبيبتكِ.', 'If you feel dizzy or tired all the time, see your doctor.')] },
  { icon: '☕', title: tr('اشربي شي دافي', 'Have something warm'), bg: '#F3E6D8', ink: '#7A5A38', items: [tr('ماي دافي على طول اليوم.', 'Warm water through the day.'), tr('شاي زنجبيل أو بابونج، يدفّي ويهدّي.', 'Ginger or chamomile tea warms and soothes.'), tr('كوب حليب دافي قبل النوم.', 'A cup of warm milk before bed.')] },
  { icon: '🍃', title: tr('خففي هالأكلات هالأيام', 'Go easy on these foods now'), bg: '#DDEFE7', ink: '#3F7D5C', items: [tr('الأكل المالح، يزيد النفخة.', 'Salty food, which adds to bloating.'), tr('المشروبات الغازية.', 'Fizzy drinks.'), tr('المقليات والأكل الدسم.', 'Fried and fatty food.'), tr('الكافيين والحلويات الكثيرة.', 'Caffeine and lots of sweets.')] },
];

export default function CycleTips() {
  return (
    <Page title={tr('نصائح لراحتكِ 🌸', 'Tips for your comfort 🌸')} tabs={CYCLE_TABS} active="tips" width="content">
      <P color={C.muted}>{tr('خطوات صغيرة تخلي أيامكِ أهدى', 'Small steps for calmer days')}</P>
      <Grid minItem={300} max={2} gap={12}>
        {GROUPS.map(g => (
          <Card key={g.title} style={{ flex: 1 }}>
            <View style={styles.head}>
              <View style={[styles.icon, { backgroundColor: g.bg }]}><Text style={{ fontSize: 20 }}>{g.icon}</Text></View>
              <H2 color={g.ink}>{g.title}</H2>
            </View>
            <Bullets items={g.items} />
          </Card>
        ))}
      </Grid>
      <P center color="#7C69B5" size={12.5}>{tr('إذا الألم قوي لدرجة يوقف يومكِ، لا تتحمليه وحدكِ.. احچي ويا طبيبتكِ 💜', 'If the pain is strong enough to stop your day, don\'t bear it alone.. talk to your doctor 💜')}</P>
    </Page>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
