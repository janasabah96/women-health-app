import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Bullets, Btn, Card, H2, Notice, P, Page } from '../components/ui';
import { useStored } from '../lib/store';
import { C, F } from '../lib/theme';

/**
 * The nutrition plan offer: first week free, then $10 once for pregnancy and breastfeeding.
 * No payment is taken in the app yet: the button says so plainly instead of pretending to charge.
 */
export default function Subscribe() {
  const [start, setStart] = useStored<number>('nutriStart', 0);
  const [askPay, setAskPay] = useState(false);
  const startTrial = () => { if (!start) setStart(Date.now()); router.replace('/nutrition-plan'); };

  return (
    <Page title="خطة غذائي" back="/nutrition">
      <Card tone="#F4EFFB">
        <H2>تغذية جيدة ومفيدة لكِ ولطفلكِ</H2>
        <P color={C.muted}>كل اللي تحتاجينه حتى تاكلين صح طول الحمل والرضاعة</P>
        <Bullets items={[
          'خطة وجبات يومية بأكل عربي مألوف ومتنوّع وبديل لكل وجبة',
          'حساب البروتين والكربوهيدرات والدهون والسعرات حسب احتياجكِ وحالتكِ الصحية',
          'متابعة زيادة وزن صحية أثناء الحمل',
          '«اسأليني» لأسئلتكِ أثناء الحمل وبعد الولادة',
          'خطة للرضاعة وما بعد الولادة',
        ]} />
      </Card>

      <Card>
        <View style={styles.price}>
          <View style={{ flex: 1 }}><Text style={styles.pTitle}>الأسبوع الأول</Text><Text style={styles.pSub}>من أول ما تفتحين الخطة</Text></View>
          <Text style={styles.pVal}>مجاناً</Text>
        </View>
        <View style={styles.price}>
          <View style={{ flex: 1 }}><Text style={styles.pTitle}>بعدها: الحمل + الرضاعة</Text><Text style={styles.pSub}>دفعة وحدة بدون تجديد</Text></View>
          <Text style={styles.pVal}>$10</Text>
        </View>
      </Card>

      <Btn label={start ? 'كمّلي أسبوعكِ المجاني' : 'ابدئي أسبوعكِ المجاني'} onPress={startTrial} />
      <Btn kind="ghost" label="اشتركي بـ 10$" onPress={() => setAskPay(true)} />
      {askPay ? (
        <Notice tone="info" title="الدفع داخل التطبيق راح يتفعّل قريباً" body="هسه تگدرين تستعملين الأسبوع المجاني كامل. أول ما يتفعّل الدفع (زين كاش، كي كارد وغيرها) نخبّركِ هنا." />
      ) : null}
      <P center size={12} color={C.muted}>التجربة المجانية ما تحتاج بطاقة، وما ينسحب منكِ أي مبلغ تلقائياً.</P>
    </Page>
  );
}

const styles = StyleSheet.create({
  price: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, borderBottomWidth: 1, borderBottomColor: '#F2ECF7' },
  pTitle: { fontFamily: F.bodySemi, fontSize: 14.5, color: C.ink },
  pSub: { fontFamily: F.body, fontSize: 12, color: C.muted },
  pVal: { fontFamily: F.titleBold, fontSize: 20, color: '#3E8C7A' },
});
