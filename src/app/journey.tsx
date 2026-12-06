import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn, Bullets, Card, Chips, H2, P, Page } from '../components/ui';
import { TOUCH } from '../lib/layout';
import { DATA, useStored } from '../lib/store';
import { C, F } from '../lib/theme';

const BAG: [string, string][] = [
  ['الهوية وملف الحمل', 'لي'], ['ملابس مريحة وروب', 'لي'], ['ملابس داخلية مريحة', 'لي'], ['فوط نفاس', 'لي'],
  ['حمالة صدر للرضاعة', 'لي'], ['شفّاط الحليب', 'لي'], ['جوارب وشبشب', 'لي'], ['فرشاة ومعجون أسنان', 'لي'],
  ['مزيل تعرّق', 'لي'], ['مشط وربطة شعر', 'لي'], ['غسول بشرة وغسول يدين لطيف', 'لي'], ['منشفة ناعمة', 'لي'],
  ['قنينة ماء أو ترمس', 'لي'], ['شاحن الموبايل', 'لي'],
  ['مناديل مبللة ومناديل ورقية', 'للاثنين'],
  ['ملابس المولود (3 قطع)', 'للطفل'], ['فوط (حفاضات) للطفل', 'للطفل'], ['غطاء ناعم', 'للطفل'],
  ['مستلزمات الرضاعة الاصطناعية', 'للطفل'], ['مقعد السيارة', 'للطفل'],
];

export default function Journey() {
  const [tab, setTab] = useState<'bag' | 'edu'>('bag');
  const [done, setDone] = useStored<string[]>(DATA.bag, []);
  const toggle = (k: string) => setDone(d => (d.includes(k) ? d.filter(x => x !== k) : [...d, k]));
  return (
    <Page title="رحلة الولادة" back="/menu">
      <Chips options={[['bag', 'حقيبة المستشفى'], ['edu', 'طبيعية أو قيصرية']]} value={tab} onChange={setTab} />
      {tab === 'bag' ? (
        <Card>
          <H2 color="#9A4B26">جهّزتِ {done.length} من {BAG.length} 💜</H2>
          {BAG.map(([label, who]) => {
            const on = done.includes(label);
            return (
              <Pressable key={label} onPress={() => toggle(label)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} style={styles.item}>
                <View style={[styles.box, on && styles.boxOn]}>{on ? <Text style={styles.tick}>✓</Text> : null}</View>
                <Text style={[styles.label, on && styles.labelOn]}>{label}</Text>
                <Text style={styles.who}>{who}</Text>
              </Pressable>
            );
          })}
        </Card>
      ) : (
        <>
          <Card tone="#FFF4EC">
            <H2 color="#9A4B26">🌸 الولادة الطبيعية</H2>
            <P>يمر المخاض بمراحل: تقلصات تقوى وتتقارب، بعدها الدفع وولادة الطفل، وآخر شي خروج المشيمة.</P>
            <Bullets items={['روحي للمستشفى إذا صارت التقلصات منتظمة كل 5 دقائق لمدة ساعة، أو نزل ماء، أو صار نزيف، أو قلّت حركة الطفل.', 'بالمراحل الأولى تمشّي وغيّري وضعيتكِ، هذا يساعد الطفل ينزل.', 'تنفّسي ببطء: شهيق من الأنف وزفير طويل من الفم ويه كل تقلصة.', 'اشربي ماي بكميات صغيرة، وفرّغي المثانة كل شوية.', 'ناقشي ويه طبيبتكِ طرق تخفيف الألم من قبل حتى تكونين مرتاحة بقراركِ.', 'بعد الولادة: ضمي طفلكِ على صدركِ وابدي الرضاعة بأقرب وقت.']} />
          </Card>
          <Card tone="#F3EEFB">
            <H2>💜 الولادة القيصرية</H2>
            <P>عملية يولد بيها الطفل من فتحة صغيرة أسفل البطن، وتكون مخططة أو طارئة حسب حالتكِ وحالة الطفل.</P>
            <Bullets items={['التزمي بتعليمات الصيام قبل العملية اللي تحددها المستشفى.', 'بعد العملية قومي وتمشّي بهدوء أول ما يسمحولكِ، هذا يقلل الغازات ويساعد الدورة الدموية.', 'لمن تكحين أو تضحكين اسندي الجرح بمخدة.', 'خلي الجرح نظيف وجاف، وراجعي إذا صار احمرار أو حرارة أو إفرازات منه.', 'تجنبي شيل الأشياء الثقيلة لحد ما تسمحلكِ طبيبتكِ.', 'الرضاعة ممكنة من أول يوم؛ جربي وضعية تحت الإبط حتى ما يضغط الطفل على الجرح.']} />
          </Card>
          <P center color="#7C69B5">نوع الولادة الأنسب إلكِ تقرره طبيبتكِ ويّاكِ حسب حالتكِ 💜</P>
        </>
      )}
      <Btn label="وُلد طفلي! سجّلي تاريخ الولادة" color="#C9692E" onPress={() => router.push({ pathname: '/postpartum', params: { ask: '1' } })} />
    </Page>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: TOUCH.min },
  box: { width: 26, height: 26, borderRadius: 9, borderWidth: 2, borderColor: '#E8CDBE', alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: '#C9692E', borderColor: '#C9692E' },
  tick: { color: C.white, fontSize: 15, fontFamily: F.bodySemi },
  label: { flex: 1, fontFamily: F.body, fontSize: 14, color: C.ink },
  labelOn: { textDecorationLine: 'line-through', color: C.muted },
  who: { fontFamily: F.body, fontSize: 11.5, color: '#9A4B26' },
});
