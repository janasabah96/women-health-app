import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn, Bullets, Card, Chips, H2, P, Page } from '../components/ui';
import { TOUCH } from '../lib/layout';
import { DATA, useStored } from '../lib/store';
import { C, F } from '../lib/theme';
import { tr } from '../lib/i18n';

const BAG: [string, string][] = [
  [tr('الهوية وملف الحمل', 'ID and pregnancy notes'), tr('لي', 'For me')], [tr('ملابس مريحة وروب', 'Comfy clothes and a robe'), tr('لي', 'For me')], [tr('ملابس داخلية مريحة', 'Comfortable underwear'), tr('لي', 'For me')], [tr('فوط نفاس', 'Maternity pads'), tr('لي', 'For me')],
  [tr('حمالة صدر للرضاعة', 'Nursing bra'), tr('لي', 'For me')], [tr('شفّاط الحليب', 'Breast pump'), tr('لي', 'For me')], [tr('جوارب وشبشب', 'Socks and slippers'), tr('لي', 'For me')], [tr('فرشاة ومعجون أسنان', 'Toothbrush and toothpaste'), tr('لي', 'For me')],
  [tr('مزيل تعرّق', 'Deodorant'), tr('لي', 'For me')], [tr('مشط وربطة شعر', 'Comb and hair tie'), tr('لي', 'For me')], [tr('غسول بشرة وغسول يدين لطيف', 'Gentle face and hand wash'), tr('لي', 'For me')], [tr('منشفة ناعمة', 'Soft towel'), tr('لي', 'For me')],
  [tr('قنينة ماء أو ترمس', 'Water bottle or flask'), tr('لي', 'For me')], [tr('شاحن الموبايل', 'Phone charger'), tr('لي', 'For me')],
  [tr('مناديل مبللة ومناديل ورقية', 'Wet wipes and tissues'), tr('للاثنين', 'For both')],
  [tr('ملابس المولود (3 قطع)', 'Baby clothes (3 outfits)'), tr('للطفل', 'For baby')], [tr('فوط (حفاضات) للطفل', 'Nappies (diapers)'), tr('للطفل', 'For baby')], [tr('غطاء ناعم', 'Soft blanket'), tr('للطفل', 'For baby')],
  [tr('مستلزمات الرضاعة الاصطناعية', 'Formula-feeding supplies'), tr('للطفل', 'For baby')], [tr('مقعد السيارة', 'Car seat'), tr('للطفل', 'For baby')],
];

export default function Journey() {
  const [tab, setTab] = useState<'bag' | 'edu'>('bag');
  const [done, setDone] = useStored<string[]>(DATA.bag, []);
  const toggle = (k: string) => setDone(d => (d.includes(k) ? d.filter(x => x !== k) : [...d, k]));
  return (
    <Page title={tr('رحلة الولادة', 'Birth journey')} back="/menu">
      <Chips options={[['bag', tr('حقيبة المستشفى', 'Hospital bag')], ['edu', tr('طبيعية أو قيصرية', 'Vaginal or caesarean')]]} value={tab} onChange={setTab} />
      {tab === 'bag' ? (
        <Card>
          <H2 color="#9A4B26">{tr('جهّزتِ', 'Packed')} {done.length} {tr('من', 'of')} {BAG.length} 💜</H2>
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
            <H2 color="#9A4B26">{tr('🌸 الولادة الطبيعية', '🌸 Vaginal birth')}</H2>
            <P>{tr('يمر المخاض بمراحل: تقلصات تقوى وتتقارب، بعدها الدفع وولادة الطفل، وآخر شي خروج المشيمة.', 'Labour goes in stages: contractions get stronger and closer, then pushing and the birth of your baby, and finally the placenta comes out.')}</P>
            <Bullets items={[tr('روحي للمستشفى إذا صارت التقلصات منتظمة كل 5 دقائق لمدة ساعة، أو نزل ماء، أو صار نزيف، أو قلّت حركة الطفل.', 'Go to hospital if contractions come regularly every 5 minutes for an hour, your waters break, you bleed, or your baby moves less.'), tr('بالمراحل الأولى تمشّي وغيّري وضعيتكِ، هذا يساعد الطفل ينزل.', 'In early labour, walk and change position; it helps your baby move down.'), tr('تنفّسي ببطء: شهيق من الأنف وزفير طويل من الفم ويه كل تقلصة.', 'Breathe slowly: in through your nose and a long breath out through your mouth with each contraction.'), tr('اشربي ماي بكميات صغيرة، وفرّغي المثانة كل شوية.', 'Sip water in small amounts, and empty your bladder often.'), tr('ناقشي ويه طبيبتكِ طرق تخفيف الألم من قبل حتى تكونين مرتاحة بقراركِ.', 'Talk through pain relief options with your doctor beforehand so you feel at ease with your choice.'), tr('بعد الولادة: ضمي طفلكِ على صدركِ وابدي الرضاعة بأقرب وقت.', 'After the birth: hold your baby skin to skin and start breastfeeding as soon as you can.')]} />
          </Card>
          <Card tone="#F3EEFB">
            <H2>{tr('💜 الولادة القيصرية', '💜 Caesarean birth')}</H2>
            <P>{tr('عملية يولد بيها الطفل من فتحة صغيرة أسفل البطن، وتكون مخططة أو طارئة حسب حالتكِ وحالة الطفل.', 'An operation where your baby is born through a small cut in the lower tummy; it can be planned or urgent depending on you and your baby.')}</P>
            <Bullets items={[tr('التزمي بتعليمات الصيام قبل العملية اللي تحددها المستشفى.', 'Follow the hospital\'s fasting instructions before the operation.'), tr('بعد العملية قومي وتمشّي بهدوء أول ما يسمحولكِ، هذا يقلل الغازات ويساعد الدورة الدموية.', 'After the operation, get up and walk gently as soon as you\'re allowed; it eases wind and helps circulation.'), tr('لمن تكحين أو تضحكين اسندي الجرح بمخدة.', 'When you cough or laugh, support the wound with a pillow.'), tr('خلي الجرح نظيف وجاف، وراجعي إذا صار احمرار أو حرارة أو إفرازات منه.', 'Keep the wound clean and dry, and get it checked if it becomes red, hot or leaks.'), tr('تجنبي شيل الأشياء الثقيلة لحد ما تسمحلكِ طبيبتكِ.', 'Avoid lifting heavy things until your doctor says it\'s okay.'), tr('الرضاعة ممكنة من أول يوم؛ جربي وضعية تحت الإبط حتى ما يضغط الطفل على الجرح.', 'You can breastfeed from day one; try the rugby-ball hold so your baby doesn\'t press on the wound.')]} />
          </Card>
          <P center color="#7C69B5">{tr('نوع الولادة الأنسب إلكِ تقرره طبيبتكِ ويّاكِ حسب حالتكِ 💜', 'The right type of birth for you is decided by you and your doctor together 💜')}</P>
        </>
      )}
      <Btn label={tr('وُلد طفلي! سجّلي تاريخ الولادة', 'My baby is born! Log the birth date')} color="#C9692E" onPress={() => router.push({ pathname: '/postpartum', params: { ask: '1' } })} />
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
