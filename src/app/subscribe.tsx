import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Bullets, Btn, Card, H2, Notice, P, Page } from '../components/ui';
import { useStored } from '../lib/store';
import { C, F } from '../lib/theme';
import { tr } from '../lib/i18n';

/**
 * The «غذائي» offer: one free day to see the plan as an example, then $10 a year for the nutrition plan and «اسأليني» together.
 * No payment is taken in the app yet: the button says so plainly instead of pretending to charge.
 */
export default function Subscribe() {
  const [start, setStart] = useStored<number>('nutriStart', 0);
  const [askPay, setAskPay] = useState(false);
  const startTrial = () => { if (!start) setStart(Date.now()); router.replace('/nutrition-plan'); };

  return (
    <Page title={tr('خطة غذائي', 'My nutrition plan')} back="/nutrition">
      <Card tone="#F4EFFB">
        <H2>{tr('تغذية جيدة ومفيدة لكِ ولطفلكِ', 'Good, nourishing food for you and your baby')}</H2>
        <P color={C.muted}>{tr('كل اللي تحتاجينه حتى تاكلين صح طول الحمل والرضاعة', 'Everything you need to eat well through pregnancy and breastfeeding')}</P>
        <Bullets items={[
          tr('خطة وجبات يومية بأكل عربي مألوف ومتنوّع وبديل لكل وجبة', 'A daily meal plan with familiar, varied dishes and a swap for every meal'),
          tr('حساب البروتين والكربوهيدرات والدهون والسعرات حسب احتياجكِ وحالتكِ الصحية', 'Protein, carbs, fat and calories worked out for your needs and health'),
          tr('متابعة زيادة وزن صحية أثناء الحمل', 'Tracking healthy weight gain in pregnancy'),
          tr('«اسأليني» لأسئلتكِ أثناء الحمل وبعد الولادة', '“Ask me” for your questions in pregnancy and after birth'),
          tr('خطة للرضاعة وما بعد الولادة', 'A plan for breastfeeding and after birth'),
        ]} />
      </Card>

      <Card>
        <View style={styles.price}>
          <View style={{ flex: 1 }}><Text style={styles.pTitle}>{tr('يوم تجربة', 'Trial day')}</Text><Text style={styles.pSub}>{tr('تشوفين خطتكِ كمثال', 'see your plan as an example')}</Text></View>
          <Text style={styles.pVal}>{tr('مجاناً', 'Free')}</Text>
        </View>
        <View style={styles.price}>
          <View style={{ flex: 1 }}><Text style={styles.pTitle}>{tr('اشتراك سنوي', 'Yearly subscription')}</Text><Text style={styles.pSub}>{tr('غذائي + اسأليني', 'My food + Ask me')}</Text></View>
          <Text style={styles.pVal}>{tr('10 دولار بالسنة', '$10 / year')}</Text>
        </View>
      </Card>

      <Notice tone="note" title={tr('ملاحظة: الـ 10 دولار تشمل اشتراك سنة كاملة بـ«غذائي» (الخطة الغذائية) و«اسأليني» سوا.', 'Note: the $10 covers a full year of both “My food” (the nutrition plan) and “Ask me”.')} />

      <Btn label={start ? tr('كمّلي يومكِ المجاني', 'Continue your free day') : tr('جرّبي يوم مجاني', 'Try one free day')} onPress={startTrial} />
      <Btn kind="ghost" label={tr('اشتركي بـ 10 دولار للسنة', 'Subscribe for $10 a year')} onPress={() => setAskPay(true)} />
      {askPay ? (
        <Notice tone="info" title={tr('الدفع داخل التطبيق راح يتفعّل قريباً', 'In-app payment is coming soon')} body={tr('هسه تگدرين تستعملين اليوم المجاني. أول ما يتفعّل الدفع (زين كاش، كي كارد وغيرها) نخبّركِ هنا.', 'For now you can use the free day. We\'ll let you know here as soon as payment is ready.')} />
      ) : null}
      <P center size={12} color={C.muted}>{tr('اليوم المجاني ما يحتاج بطاقة، وما ينسحب منكِ أي مبلغ تلقائياً.', 'The free day needs no card, and nothing is ever charged automatically.')}</P>
    </Page>
  );
}

const styles = StyleSheet.create({
  price: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, borderBottomWidth: 1, borderBottomColor: '#F2ECF7' },
  pTitle: { fontFamily: F.bodySemi, fontSize: 14.5, color: C.ink },
  pSub: { fontFamily: F.body, fontSize: 12, color: C.muted },
  pVal: { fontFamily: F.titleBold, fontSize: 20, color: '#3E8C7A' },
});
