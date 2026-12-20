import { Href, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Grid } from '../components/Grid';
import { Btn, Bullets, Card, Dialog, H2, ICON, Icon, P, Page, PREG_TABS, Row } from '../components/ui';
import { getItem } from '../lib/storage';
import { DATA, readJSON } from '../lib/store';
import { C, F } from '../lib/theme';
import { tr } from '../lib/i18n';

const TILES: { label: string; href: Href; bg: string; ink: string; icon: string; pro?: boolean }[] = [
  { label: tr('طفلي هذا الأسبوع', 'My baby this week'), href: '/pregnancy', bg: '#E7DFF6', ink: '#6A5C99', icon: ICON.heart },
  { label: tr('قياساتي', 'My measures'), href: '/measures', bg: '#F6DDE2', ink: '#7C69B5', icon: ICON.chart },
  { label: tr('غذائي', 'My food'), href: '/nutrition', bg: '#DDEFE7', ink: '#5E9682', icon: ICON.food, pro: true },
  { label: tr('اسأليني', 'Ask me'), href: '/ask', bg: '#FAE3DA', ink: '#9A4B26', icon: ICON.chat },
  { label: tr('ملفي الطبي', 'My medical file'), href: '/records', bg: '#F3E6D8', ink: '#7A5A38', icon: ICON.doc },
  { label: tr('رحلة الولادة', 'Birth journey'), href: '/journey', bg: '#F9DDD2', ink: '#9A4B26', icon: ICON.star },
  { label: tr('مدربي اليومي', 'My daily coach'), href: '/coach', bg: '#C6AFC6', ink: '#3F3650', icon: ICON.chart },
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
      title={tr('القائمة', 'Menu')}
      tabs={PREG_TABS}
      active="more"
      width="content"
      overlay={sheet ? (
        <Dialog onDismiss={() => setSheet(false)}>
          <H2 color="#A8475C">{tr('توجّهي للطوارئ فوراً إذا لاحظتِ:', 'Go to the emergency department right away if you notice:')}</H2>
          <Bullets items={[tr('نزف مهبلي', 'Vaginal bleeding'), tr('صداع شديد مع زغللة بالنظر أو تورّم مفاجئ بالوجه واليدين', 'Severe headache with blurred vision, or sudden swelling of the face and hands'), tr('ألم شديد ومستمر في البطن', 'Severe, constant tummy pain'), tr('نزول سائل (ماء الرأس) قبل موعده', 'Fluid leaking (waters breaking) before your due time'), tr('قلّة أو تغيّر واضح في حركة الجنين', 'Fewer or clearly changed baby movements'), tr('حرارة 38° فأكثر، أو ضيق نفس شديد', 'A temperature of 38° or more, or severe shortness of breath'), tr('أفكار بإيذاء نفسكِ', 'Thoughts of harming yourself')]} />
          <Btn kind="danger" label={tr('اتصلي بالطوارئ (122)', 'Call emergency (122)')} onPress={() => Linking.openURL('tel:122')} />
          <Btn kind="soft" label={tr('غير متأكدة؟ قيّمي الأعراض مع «اسأليني»', 'Not sure? Check your symptoms with “Ask me”')} onPress={() => { setSheet(false); router.push('/ask'); }} />
          <Btn kind="ghost" label={tr('إغلاق', 'Close')} onPress={() => setSheet(false)} />
          <P size={11.5} center color="#7D7590">{tr('رقم الطوارئ بالعراق 122 · المصادر: NICE، ACOG، NHS', 'Emergency number in Iraq: 122 · Sources: NICE, ACOG, NHS')}</P>
        </Dialog>
      ) : null}>
      <Pressable onPress={() => setSheet(true)} accessibilityRole="button" style={styles.urgent}>
        <Icon d={ICON.warn} color={C.white} size={28} width={2.2} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.urgentTitle}>{tr('عندي أعراض مقلقة', 'I have worrying symptoms')}</Text>
          <Text style={styles.urgentSub}>{tr('اعرفي متى تحتاجين تقييماً طبياً عاجلاً', 'Know when you need urgent medical care')}</Text>
        </View>
      </Pressable>
      <Grid minItem={150} max={3} gap={10}>
        {TILES.map(t => (
          <Pressable key={t.label} onPress={() => router.push(t.href)} accessibilityRole="button" style={[styles.tile, { backgroundColor: t.bg }]}>
            <View style={styles.tileIcon}><Icon d={t.icon} color={t.ink} /></View>
            <Text style={styles.tileLabel}>{t.label}</Text>
            {t.pro ? <Text style={styles.pro}>{tr('مدفوع', 'Paid')}</Text> : null}
          </Pressable>
        ))}
      </Grid>
      <H2>{tr('المزيد لراحتكِ', 'More for your comfort')}</H2>
      <Card>
        <Row dot="#C2B4E8" left={tr('عدّاد حركة الجنين', 'Baby kick counter')} right={kicks ? tr(`${kicks} خلال 24 ساعة`, `${kicks} in 24 hours`) : tr('اضغطي وابدئي العد', 'Tap to start counting')} onPress={() => router.push('/kicks')} />
        <Row dot="#E3A0B1" left={tr('التقرير الأسبوعي للحمل', 'Weekly pregnancy report')} right={week ? tr(`الأسبوع ${week}`, `Week ${week}`) : undefined} onPress={() => router.push('/measures')} />
        <Row dot="#EDB0BE" left={tr('حسابي', 'My account')} right={tr('الاسم، الصوت، بياناتي', 'Name, voice, my data')} onPress={() => router.push('/settings')} />
        <Row dot="#6BA35A" left={tr('ولد طفلي 🎉', 'My baby is born 🎉')} right={tr('سمّيه وسجّلي تاريخ الولادة', 'Name your baby and log the birth date')} onPress={() => router.push({ pathname: '/postpartum', params: { ask: '1' } })} />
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
