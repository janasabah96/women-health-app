import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { Grid } from '../components/Grid';
import { Screen } from '../components/Screen';
import { TOUCH, useLayout } from '../lib/layout';
import { getItem, KEYS, setItem } from '../lib/storage';
import { C, F, shadow } from '../lib/theme';

const FRIEND = require('../../assets/images/friend-cutout.webp');
const BLOSSOM = require('../../assets/images/blossom.webp');
const PREG_TEST = require('../../assets/images/preg-test.webp');

type Mode = 'cycle' | 'pregnant';

const OPTIONS: { mode: Mode; title: string; sub: string; img: number; tile: string; border: string; titleColor: string }[] = [
  { mode: 'cycle', title: 'لستُ حاملاً', sub: 'تابعي دورتكِ، التبويض، ومزاجكِ يوماً بيوم', img: BLOSSOM, tile: '#F6DDE2', border: '#FCE1E9', titleColor: C.plum },
  { mode: 'pregnant', title: 'أنا حامل', sub: 'أسبوعاً بأسبوع مع طفلكِ، فحوصاتكِ وصحتكِ', img: PREG_TEST, tile: '#E7DFF6', border: '#E7DFF6', titleColor: '#6A5C99' },
];

export default function StatusScreen() {
  const [name, setName] = useState('');
  const L = useLayout();
  const friendH = Math.round(Math.max(130, Math.min(L.isTablet ? 280 : 200, L.height * (L.landscape ? 0.45 : 0.25))));
  useEffect(() => {
    getItem(KEYS.name).then(n => n && setName(n));
  }, []);

  const choose = async (mode: Mode) => {
    await setItem(KEYS.mode, mode);
    router.replace(mode === 'cycle' ? '/cycle' : { pathname: '/pregnancy', params: { ask: '1' } });
  };

  return (
    <Screen maxWidth="content">
      <ScrollView contentContainerStyle={[{ flexGrow: 1 }, L.isTablet && { justifyContent: 'center' }]} showsVerticalScrollIndicator={false}>
      <View style={styles.top}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="رجوع" style={styles.back}>
          <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={C.plum} strokeWidth={2.2} strokeLinecap="round">
            <Path d="M9 6l6 6-6 6" />
          </Svg>
        </Pressable>
        <View style={styles.dots}>
          <View style={styles.dot} />
          <View style={styles.dot} />
          <View style={[styles.dot, styles.dotOn]} />
        </View>
        <View style={{ width: TOUCH.min }} />
      </View>

      <View style={styles.hero}>
        <Image source={FRIEND} style={{ width: Math.round(friendH * 0.7), height: friendH }} contentFit="contain" accessibilityLabel="صديقتكِ في التطبيق" />
        <View style={styles.bubble}>
          <Text style={styles.bubbleTitle}>{name ? `${name}، خبريني عن حالتكِ حتى أرافقكِ صح` : 'خبريني عن حالتكِ حتى أرافقكِ صح'}</Text>
          <Text style={styles.bubbleSub}>يمكنكِ التبديل لاحقاً من الإعدادات</Text>
        </View>
      </View>

      <View style={styles.cards}>
        <Grid minItem={300} max={2} gap={16}>
        {OPTIONS.map(o => (
          <Pressable
            key={o.mode}
            onPress={() => choose(o.mode)}
            accessibilityRole="button"
            accessibilityLabel={o.title}
            style={({ pressed }) => [styles.card, { borderColor: o.border }, pressed && styles.pressed]}
          >
            <View style={[styles.tile, { backgroundColor: o.tile }]}>
              <Image source={o.img} style={styles.tileImg} contentFit="contain" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: o.titleColor }]}>{o.title}</Text>
              <Text style={styles.cardSub}>{o.sub}</Text>
            </View>
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#9884D2" strokeWidth={2.2} strokeLinecap="round">
              <Path d="M15 6l-6 6 6 6" />
            </Svg>
          </Pressable>
        ))}
        </Grid>
      </View>

      <View style={[styles.privacy, L.isTablet && { marginTop: 28 }]}>
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#8D7CC4" strokeWidth={2} strokeLinecap="round">
          <Rect x={5} y={10} width={14} height={10} rx={3} />
          <Path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </Svg>
        <Text style={styles.privacyText}>بياناتكِ الصحية تبقى على جهازكِ، ولا تُشارك مع أحد بدون موافقتكِ الصريحة.</Text>
      </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12 },
  back: { width: TOUCH.min, height: TOUCH.min, borderRadius: TOUCH.min / 2, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', ...shadow('#8B78CE', 0.1, 8, 2) },
  dots: { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#F2D3D9' },
  dotOn: { width: 22, backgroundColor: '#9C88DA' },
  hero: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, paddingHorizontal: 16, paddingTop: 6 },
  bubble: { flex: 1, marginBottom: 60, backgroundColor: 'rgba(255,255,255,0.75)', borderRadius: 22, borderBottomLeftRadius: 6, padding: 14, ...shadow('#8B78CE', 0.12, 18, 6) },
  bubbleTitle: { fontFamily: F.titleBold, fontSize: 17, lineHeight: 26, color: C.plum, textAlign: 'right' },
  bubbleSub: { fontFamily: F.body, fontSize: 12.5, color: C.soft, marginTop: 4, textAlign: 'right' },
  cards: { paddingHorizontal: 20, paddingTop: 18 },
  card: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 20, paddingHorizontal: 18, borderRadius: 28, backgroundColor: C.white, borderWidth: 2, ...shadow('#8B78CE', 0.1, 22, 8) },
  pressed: { transform: [{ scale: 0.98 }] },
  tile: { width: 84, height: 84, borderRadius: 26, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  tileImg: { width: 74, height: 74 },
  cardTitle: { fontFamily: F.title, fontSize: 21, textAlign: 'right' },
  cardSub: { fontFamily: F.body, fontSize: 13, lineHeight: 20, color: C.soft, textAlign: 'right' },
  privacy: { marginTop: 'auto', marginHorizontal: 20, marginBottom: 24, paddingTop: 14, flexDirection: 'row', gap: 10, alignItems: 'flex-start', padding: 14, borderRadius: 18, backgroundColor: '#F7F1FC' },
  privacyText: { flex: 1, fontFamily: F.body, fontSize: 12.5, lineHeight: 20, color: '#5E5070', textAlign: 'right' },
});
