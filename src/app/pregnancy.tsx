import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { TOUCH } from '../lib/layout';
import { C, F, shadow } from '../lib/theme';

/** Placeholder: the full pregnancy home is the next step. */
export default function Home() {
  return (
    <Screen>
      <View style={styles.box}>
        <Text style={styles.title}>متابعة الحمل 💜</Text>
        <Text style={styles.text}>هاي الصفحة الرئيسية، راح نبنيها بالخطوة الجاية.</Text>
        <Pressable onPress={() => router.replace('/status')} accessibilityRole="button" style={styles.btn}>
          <Text style={styles.btnText}>تغيير الحالة</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  box: { margin: 24, marginTop: 80, padding: 24, borderRadius: 24, backgroundColor: C.white, gap: 12, ...shadow() },
  title: { fontFamily: F.title, fontSize: 24, color: C.plum, textAlign: 'center' },
  text: { fontFamily: F.body, fontSize: 14, lineHeight: 24, color: C.soft, textAlign: 'center' },
  btn: { alignSelf: 'center', paddingHorizontal: 22, minHeight: TOUCH.min, borderRadius: 22, backgroundColor: C.lilacBg, justifyContent: 'center' },
  btnText: { fontFamily: F.bodySemi, color: C.plum },
});
