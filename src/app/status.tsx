import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { getItem, KEYS } from '../lib/storage';
import { C, F, shadow } from '../lib/theme';

/** Placeholder for the next step (choosing cycle or pregnancy); built in the next session. */
export default function StatusScreen() {
  const [name, setName] = useState('');
  useEffect(() => {
    getItem(KEYS.name).then(n => n && setName(n));
  }, []);
  return (
    <Screen>
      <View style={styles.box}>
        <Text style={styles.title}>{name ? `أهلاً ${name} 💜` : 'أهلاً بكِ 💜'}</Text>
        <Text style={styles.text}>شاشة اختيار الحالة (متابعة الدورة أو الحمل) راح نبنيها بالخطوة الجاية.</Text>
        <Pressable onPress={() => router.back()} accessibilityRole="button" style={styles.btn}>
          <Text style={styles.btnText}>رجوع</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  box: { margin: 24, marginTop: 80, padding: 24, borderRadius: 24, backgroundColor: C.white, gap: 12, ...shadow() },
  title: { fontFamily: F.title, fontSize: 24, color: C.plum, textAlign: 'center' },
  text: { fontFamily: F.body, fontSize: 14, lineHeight: 24, color: C.soft, textAlign: 'center' },
  btn: { alignSelf: 'center', paddingHorizontal: 22, height: 44, borderRadius: 22, backgroundColor: C.lilacBg, justifyContent: 'center' },
  btnText: { fontFamily: F.bodySemi, color: C.plum },
});
