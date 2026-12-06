import { StyleSheet, Text, View } from 'react-native';
import { Bullets, Card, CYCLE_TABS, H2, P, Page } from '../components/ui';
import { Grid } from '../components/Grid';
import { C } from '../lib/theme';

// Short, calm tips; nothing here replaces a doctor and no medicine is suggested.
const GROUPS: { icon: string; title: string; bg: string; ink: string; items: string[] }[] = [
  { icon: '🌷', title: 'لتخفيف ألم الدورة', bg: '#FBDDE5', ink: '#A8475C', items: ['قربة ماي دافي على بطنكِ أو ظهركِ.', 'مشي خفيف أو تمطّط هادئ يرخّي العضلات.', 'مساج ناعم لأسفل البطن بحركات دائرية.', 'نامي على جنبكِ ورجليكِ ملمومة، وارتاحي.'] },
  { icon: '🩸', title: 'حتى ما يصير عندكِ فقر دم', bg: '#F8D9CF', ink: '#9A4B26', items: ['كلي أكلات بيها حديد: لحم، عدس، سبانخ، بيض.', 'ويّاها برتقالة أو ليمون، تساعد جسمكِ ياخذ الحديد.', 'خلي الشاي والقهوة بعيد عن الأكل شوية.', 'إذا تحسين بدوخة أو تعب ما يروح، راجعي طبيبتكِ.'] },
  { icon: '☕', title: 'اشربي شي دافي', bg: '#F3E6D8', ink: '#7A5A38', items: ['ماي دافي على طول اليوم.', 'شاي زنجبيل أو بابونج، يدفّي ويهدّي.', 'كوب حليب دافي قبل النوم.'] },
  { icon: '🍃', title: 'خففي هالأكلات هالأيام', bg: '#DDEFE7', ink: '#3F7D5C', items: ['الأكل المالح، يزيد النفخة.', 'المشروبات الغازية.', 'المقليات والأكل الدسم.', 'الكافيين والحلويات الكثيرة.'] },
];

export default function CycleTips() {
  return (
    <Page title="نصائح لراحتكِ 🌸" tabs={CYCLE_TABS} active="tips" width="content">
      <P color={C.muted}>خطوات صغيرة تخلي أيامكِ أهدى</P>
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
      <P center color="#7C69B5" size={12.5}>إذا الألم قوي لدرجة يوقف يومكِ، لا تتحمليه وحدكِ.. احچي ويا طبيبتكِ 💜</P>
    </Page>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
