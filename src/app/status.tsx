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
import { currentLang, tr } from '../lib/i18n';

const FRIEND = require('../../assets/images/friend-cutout.webp');
const BLOSSOM = require('../../assets/images/blossom.webp');
const PREG_TEST = require('../../assets/images/preg-test.webp');

type Mode = 'cycle' | 'pregnant';

const OPTIONS: { mode: Mode; title: string; sub: string; img: number; tile: string; border: string; titleColor: string }[] = [
  { mode: 'cycle', title: tr('لستُ حاملاً', 'I\'m not pregnant'), sub: tr('تابعي دورتكِ، التبويض، ومزاجكِ يوماً بيوم', 'Track your cycle, ovulation and mood day by day'), img: BLOSSOM, tile: '#F6DDE2', border: '#FCE1E9', titleColor: C.plum },
  { mode: 'pregnant', title: tr('أنا حامل', 'I\'m pregnant'), sub: tr('أسبوعاً بأسبوع مع طفلكِ، فحوصاتكِ وصحتكِ', 'Week by week with your baby, your check-ups and your health'), img: PREG_TEST, tile: '#E7DFF6', border: '#E7DFF6', titleColor: '#6A5C99' },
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
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={tr('رجوع', 'Back')} style={styles.back}>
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
        <Image source={FRIEND} style={{ width: Math.round(friendH * 0.7), height: friendH }} contentFit="contain" accessibilityLabel={tr('صديقتكِ في التطبيق', 'Your friend in the app')} />
        <View style={styles.bubble}>
          <Text style={styles.bubbleTitle}>{name ? tr(`${name}، خبريني عن حالتكِ حتى أرافقكِ صح`, `${name}, tell me where you are so I can guide you right`) : tr('خبريني عن حالتكِ حتى أرافقكِ صح', 'Tell me where you are so I can guide you right')}</Text>
          <Text style={styles.bubbleSub}>{tr('يمكنكِ التبديل لاحقاً من الإعدادات', 'You can switch later in Settings')}</Text>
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

      <View style={styles.cards}>
        <Pressable
          onPress={() => router.push('/coach')}
          accessibilityRole="button"
          accessibilityLabel={tr('مدربي اليومي: أنزّل أو أزيد وزني', 'My daily coach: lose or gain weight')}
          style={({ pressed }) => [styles.card, { borderColor: '#E8D0D0', backgroundColor: '#F0E7E5' }, pressed && styles.pressed]}
        >
          <View style={[styles.tile, { backgroundColor: '#C6AFC6' }]}>
            <Text style={{ fontSize: 40 }} accessibilityElementsHidden>🏃‍♀️</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { color: '#3F3650' }]}>{tr('مدربي اليومي', 'My daily coach')}</Text>
            <Text style={styles.cardSub}>{tr('أنزّل أو أزيد وزني: أكل وتمارين لشهر كامل ورفيقة ألتزم وياها', 'Lose or gain weight: a month of meals and workouts, and a buddy to keep you going')}</Text>
          </View>
          <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#746A8F" strokeWidth={2.2} strokeLinecap="round">
            <Path d="M15 6l-6 6 6 6" />
          </Svg>
        </Pressable>
      </View>

      <View style={[styles.privacy, L.isTablet && { marginTop: 28 }]}>
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="#8D7CC4" strokeWidth={2} strokeLinecap="round">
          <Rect x={5} y={10} width={14} height={10} rx={3} />
          <Path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </Svg>
        <Text style={styles.privacyText}>{tr('بياناتكِ الصحية تبقى على جهازكِ، ولا تُشارك مع أحد بدون موافقتكِ الصريحة.', 'Your health data stays on your device and is never shared without your clear consent.')}</Text>
      </View>
      </ScrollView>
    </Screen>
  );
}

const START = currentLang() === 'en' ? 'left' : 'right';
const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12 },
  back: { width: TOUCH.min, height: TOUCH.min, borderRadius: TOUCH.min / 2, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', ...shadow('#8B78CE', 0.1, 8, 2) },
  dots: { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#F2D3D9' },
  dotOn: { width: 22, backgroundColor: '#9C88DA' },
  hero: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, paddingHorizontal: 16, paddingTop: 6 },
  bubble: { flex: 1, marginBottom: 60, backgroundColor: 'rgba(255,255,255,0.75)', borderRadius: 22, borderBottomLeftRadius: 6, padding: 14, ...shadow('#8B78CE', 0.12, 18, 6) },
  bubbleTitle: { fontFamily: F.titleBold, fontSize: 17, lineHeight: 26, color: C.plum, textAlign: START },
  bubbleSub: { fontFamily: F.body, fontSize: 12.5, color: C.soft, marginTop: 4, textAlign: START },
  cards: { paddingHorizontal: 20, paddingTop: 18 },
  card: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 20, paddingHorizontal: 18, borderRadius: 28, backgroundColor: C.white, borderWidth: 2, ...shadow('#8B78CE', 0.1, 22, 8) },
  pressed: { transform: [{ scale: 0.98 }] },
  tile: { width: 84, height: 84, borderRadius: 26, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  tileImg: { width: 74, height: 74 },
  cardTitle: { fontFamily: F.title, fontSize: 21, textAlign: START },
  cardSub: { fontFamily: F.body, fontSize: 13, lineHeight: 20, color: C.soft, textAlign: START },
  privacy: { marginTop: 'auto', marginHorizontal: 20, marginBottom: 24, paddingTop: 14, flexDirection: 'row', gap: 10, alignItems: 'flex-start', padding: 14, borderRadius: 18, backgroundColor: '#F7F1FC' },
  privacyText: { flex: 1, fontFamily: F.body, fontSize: 12.5, lineHeight: 20, color: '#5E5070', textAlign: START },
});
