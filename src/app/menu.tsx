import { Href, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Grid } from '../components/Grid';
import { Btn, Bullets, Card, Dialog, H2, ICON, Icon, P, Page, PREG_TABS, Row } from '../components/ui';
import { getItem } from '../lib/storage';
import { DATA, readJSON } from '../lib/store';
import { C, F } from '../lib/theme';

const TILES: { label: string; href: Href; bg: string; ink: string; icon: string; pro?: boolean }[] = [
  { label: 'طفلي هذا الأسبوع', href: '/pregnancy', bg: '#E7DFF6', ink: '#6A5C99', icon: ICON.heart },
  { label: 'قياساتي', href: '/measures', bg: '#F6DDE2', ink: '#7C69B5', icon: ICON.chart },
  { label: 'غذائي', href: '/nutrition', bg: '#DDEFE7', ink: '#5E9682', icon: ICON.food, pro: true },
  { label: 'اسأليني', href: '/ask', bg: '#FAE3DA', ink: '#9A4B26', icon: ICON.chat },
  { label: 'ملفي الطبي', href: '/records', bg: '#F3E6D8', ink: '#7A5A38', icon: ICON.doc },
  { label: 'رحلة الولادة', href: '/journey', bg: '#F9DDD2', ink: '#9A4B26', icon: ICON.star },
];

export default function Menu() {
  const [sheet, setSheet] = useState(false);
  const [week, setWeek] = useState(0);
  const [kicks, setKicks] = useState(0);
  useEffect(() => {
    getItem('pregWeek').then(w => setWeek(Number(w) || 0));
    readJSON<number[]>(DATA.kicks, []).then(l => setKicks(l.filter(t => Date.now() - t < 864e5).length));
  }, []);

  return (
    <Page
      title="القائمة"
      tabs={PREG_TABS}
      active="more"
      width="content"
      overlay={sheet ? (
        <Dialog onDismiss={() => setSheet(false)}>
          <H2 color="#A8475C">توجّهي للطوارئ فوراً إذا لاحظتِ:</H2>
          <Bullets items={['نزف مهبلي', 'صداع شديد مع زغللة بالنظر أو تورّم مفاجئ بالوجه واليدين', 'ألم شديد ومستمر في البطن', 'نزول سائل (ماء الرأس) قبل موعده', 'قلّة أو تغيّر واضح في حركة الجنين', 'حرارة 38° فأكثر، أو ضيق نفس شديد', 'أفكار بإيذاء نفسكِ']} />
          <Btn kind="danger" label="اتصلي بالطوارئ (122)" onPress={() => Linking.openURL('tel:122')} />
          <Btn kind="soft" label="غير متأكدة؟ قيّمي الأعراض مع «اسأليني»" onPress={() => { setSheet(false); router.push('/ask'); }} />
          <Btn kind="ghost" label="إغلاق" onPress={() => setSheet(false)} />
          <P size={11.5} center color="#7D7590">رقم الطوارئ بالعراق 122 · المصادر: NICE، ACOG، NHS</P>
        </Dialog>
      ) : null}>
      <Pressable onPress={() => setSheet(true)} accessibilityRole="button" style={styles.urgent}>
        <Icon d={ICON.warn} color={C.white} size={28} width={2.2} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.urgentTitle}>عندي أعراض مقلقة</Text>
          <Text style={styles.urgentSub}>اعرفي متى تحتاجين تقييماً طبياً عاجلاً</Text>
        </View>
      </Pressable>
      <Grid minItem={150} max={3} gap={10}>
        {TILES.map(t => (
          <Pressable key={t.label} onPress={() => router.push(t.href)} accessibilityRole="button" style={[styles.tile, { backgroundColor: t.bg }]}>
            <View style={styles.tileIcon}><Icon d={t.icon} color={t.ink} /></View>
            <Text style={styles.tileLabel}>{t.label}</Text>
            {t.pro ? <Text style={styles.pro}>مدفوع</Text> : null}
          </Pressable>
        ))}
      </Grid>
      <H2>المزيد لراحتكِ</H2>
      <Card>
        <Row dot="#C2B4E8" left="عدّاد حركة الجنين" right={kicks ? `${kicks} خلال 24 ساعة` : 'اضغطي وابدئي العد'} onPress={() => router.push('/kicks')} />
        <Row dot="#E3A0B1" left="التقرير الأسبوعي للحمل" right={week ? `الأسبوع ${week}` : undefined} onPress={() => router.push('/measures')} />
        <Row dot="#EDB0BE" left="حسابي" right="الاسم، الصوت، بياناتي" onPress={() => router.push('/settings')} />
        <Row dot="#6BA35A" left="ولد طفلي 🎉" right="سمّيه وسجّلي تاريخ الولادة" onPress={() => router.push({ pathname: '/postpartum', params: { ask: '1' } })} />
      </Card>
    </Page>
  );
}

const styles = StyleSheet.create({
  urgent: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 22, backgroundColor: '#C2546A' },
  urgentTitle: { fontFamily: F.bodySemi, fontSize: 16, color: C.white },
  urgentSub: { fontFamily: F.body, fontSize: 12.5, color: C.white, opacity: 0.92 },
  tile: { minHeight: 104, borderRadius: 22, padding: 14, gap: 8, flex: 1 },
  tileIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center' },
  tileLabel: { fontFamily: F.bodySemi, fontSize: 14, lineHeight: 21, color: C.ink },
  pro: { position: 'absolute', top: 12, left: 12, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, backgroundColor: '#5C4F86', color: C.white, fontFamily: F.bodyMedium, fontSize: 10.5, overflow: 'hidden' },
});
