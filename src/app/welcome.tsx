import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Avatar } from '../components/Avatar';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { TOUCH, useLayout } from '../lib/layout';
import { getItem, KEYS, setItem } from '../lib/storage';
import { C, F, shadow } from '../lib/theme';
import { currentLang, tr } from '../lib/i18n';

/** Wiam's greeting, recorded in each ready language with the same voice. A language without a clip stays silent. */
const CLIPS: Partial<Record<string, number>> = {
  ar: require('../../assets/audio/welcome.mp3'),
  en: require('../../assets/audio/welcome.en.mp3'),
};
/** the short «مرحباً» for later visits, cut from the same recording */
const HELLO: Partial<Record<string, number>> = {
  ar: require('../../assets/audio/hello.mp3'),
  en: require('../../assets/audio/hello.en.mp3'),
};

/** The avatar's greeting. First visit: the full greeting, then «أنا حامل / لستُ حاملاً». Later visits (?hi=1): «مرحباً» and her name, then straight to her own screen. */
export default function WelcomeScreen() {
  const L = useLayout();
  // avatar size follows the screen: smaller on short phones and in landscape, larger on tablets
  const avatarH = Math.round(Math.max(150, Math.min(L.isTablet ? 340 : 250, (L.landscape ? L.height * 0.62 : L.height * 0.3))));
  const hi = useLocalSearchParams<{ hi?: string }>().hi === '1';
  const clip = (hi ? HELLO : CLIPS)[currentLang()] ?? null;
  const player = useAudioPlayer(clip);
  const status = useAudioPlayerStatus(player);
  const [muted, setMuted] = useState(false);
  const [name, setName] = useState('');
  const [mode, setMode] = useState<string | null>(null);
  const [ready, setReady] = useState(false); // the hello has had time to be seen and heard
  const [want, setWant] = useState(false); // the greeting should start as soon as the clip is loaded
  const played = useRef(false);
  // iPhones stay silent when the ring switch is on silent unless the app asks to play anyway
  useEffect(() => {
    if (Platform.OS !== 'web') setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }).catch(() => {});
  }, []);
  useEffect(() => {
    if (!want || played.current || !status.isLoaded) return;
    played.current = true;
    (Platform.OS === 'web' ? Promise.resolve() : setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }).catch(() => {})).then(() => {
      try {
        player.seekTo(0);
        player.play();
      } catch {
        // autoplay can be blocked (web); the speaker button still works
      }
    });
  }, [want, status.isLoaded, player]);
  const halo = useRef(new Animated.Value(0)).current;
  // her lips follow the greeting while it plays
  const speech = useMemo(() => (status.playing ? { time: () => player.currentTime, lang: hi ? `${currentLang()}_hi` : currentLang() } : null), [status.playing, player, hi]);
  const rise = useRef(new Animated.Value(0)).current;

  // Load saved name and mute choice, then greet her (unless she muted the voice before).
  useEffect(() => {
    let alive = true;
    Promise.all([getItem(KEYS.muted), getItem(KEYS.name), getItem(KEYS.welcomed), getItem(KEYS.mode)]).then(([m, n, w, md]) => {
      if (!alive) return;
      if (n) setName(n);
      if (hi) setMode(md || 'cycle');
      else if (w === '1' && md) setMode(md); // a new language from «حسابي»: the full greeting, then back to her screen
      if (!hi) getItem(KEYS.greeted).then(g => { const l = currentLang(); const list = (g || '').split(',').filter(Boolean); if (!list.includes(l)) setItem(KEYS.greeted, [...list, l].join(',')); });
      const isMuted = m === '1';
      setMuted(isMuted);
      // greet her in the language she picked, once the clip has loaded
      if (!isMuted && clip) setWant(true);
    });
    Animated.timing(rise, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    return () => {
      alive = false;
    };
  }, [player, rise, clip]);

  // Soft glowing ring around her while she talks.
  useEffect(() => {
    if (!status.playing) {
      halo.stopAnimation();
      halo.setValue(0);
      return;
    }
    const loop = Animated.loop(Animated.timing(halo, { toValue: 1, duration: 1200, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [status.playing, halo]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setItem(KEYS.muted, next ? '1' : '0');
    if (next) player.pause();
    else if (clip) {
      player.seekTo(0);
      player.play();
    }
  };

  // later visits move on by themselves once her hello is done
  useEffect(() => {
    if (!hi) return;
    const t = setTimeout(() => setReady(true), 2600);
    return () => clearTimeout(t);
  }, [hi]);
  const left = useRef(false);
  // her hello has been heard: it played and stopped, or there is nothing to play (muted / no clip / it never started within 8 s)
  const spoke = useRef(false);
  if (status.playing) spoke.current = true;
  const [gaveUp, setGaveUp] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGaveUp(true), 8000); return () => clearTimeout(t); }, []);
  const heard = !want || spoke.current || gaveUp;
  useEffect(() => { if (hi && ready && mode && heard && !status.playing && !left.current) start(); });

  const start = async () => {
    if (left.current) return;
    left.current = true;
    player.pause();
    await setItem(KEYS.welcomed, '1');
    if (mode) router.replace(mode === 'pregnant' ? '/pregnancy' : mode === 'postpartum' ? '/postpartum' : '/cycle');
    else router.replace('/status');
  };

  const haloScale = halo.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });
  const haloOpacity = halo.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] });
  const riseY = rise.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={[{ flexGrow: 1 }, L.isTablet && { justifyContent: 'center' }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.top}>
          {hi ? <View style={{ width: TOUCH.min }} /> : <Pressable onPress={() => router.replace({ pathname: '/', params: { lang: '1' } })} accessibilityRole="button" accessibilityLabel={tr('رجوع', 'Back')} style={styles.round}>
            <Svg width={20} height={20} viewBox="0 0 24 24">
              <Path d="M9 6l6 6-6 6" stroke={C.plum} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          </Pressable>}
          <Pressable
            onPress={toggleMute}
            accessibilityRole="button"
            accessibilityLabel={muted ? tr('تشغيل الصوت', 'Turn sound on') : tr('كتم الصوت', 'Mute')}
            accessibilityState={{ selected: muted }}
            style={[styles.round, muted && { backgroundColor: '#F3EEFB' }]}
          >
            <Svg width={20} height={20} viewBox="0 0 24 24">
              <Path d="M5 10v4h4l5 4V6L9 10z" stroke={C.plum} strokeWidth={2.2} fill="none" strokeLinejoin="round" />
              {muted ? (
                <Path d="M17 9l5 6M22 9l-5 6" stroke={C.plum} strokeWidth={2.2} strokeLinecap="round" />
              ) : (
                <Path d="M17 9a4 4 0 0 1 0 6M19.5 6.5a7.5 7.5 0 0 1 0 11" stroke={C.plum} strokeWidth={2.2} fill="none" strokeLinecap="round" />
              )}
            </Svg>
          </Pressable>
        </View>

        <View style={L.landscape ? styles.sideBySide : undefined}>
        <Animated.View style={[styles.avatarWrap, { width: Math.round(avatarH * 0.78), height: avatarH, opacity: rise, transform: [{ translateY: riseY }] }]}>
          <Animated.View pointerEvents="none" style={[styles.halo, { opacity: status.playing ? haloOpacity : 0, transform: [{ scale: haloScale }] }]} />
          <View style={styles.arch}>
            <Avatar kind="friend" width={Math.round(avatarH * 0.78) - 10} height={avatarH - 10} fit={{ cover: 0.12 }} speech={speech} accessibilityLabel={tr('صديقتكِ في التطبيق', 'Your friend in the app')} />
          </View>
          <Text style={styles.heart} accessibilityElementsHidden>💜</Text>
        </Animated.View>


        <View style={L.landscape ? { flex: 1, minWidth: 0 } : undefined}>
        <Animated.View style={[styles.bubble, { opacity: rise }]}>
          <View style={styles.bubbleTip} />
          <Text style={styles.bubbleTitle}>{hi ? (name.trim() ? tr(`مرحباً يا ${name.trim()} 🌸`, `Hello, ${name.trim()} 🌸`) : tr('مرحباً يا عزيزتي 🌸', 'Hello, dear 🌸')) : tr('مرحباً يا عزيزتي 🌸', 'Hello, dear 🌸')}</Text>
          {hi ? <Text style={styles.bubbleText}>{tr('نوّرتي من جديد 💜', 'So lovely to see you again 💜')}</Text> : (
          <Text style={styles.bubbleText}>
            {tr('سأكونُ صديقتَكِ في رحلتِكِ، وسأكونُ معكِ في كلِّ خطوة. لا تتردّدي بسؤالي عن أيِّ شيء، وسأُجيبُكِ.', 'I\'ll be your friend on this journey, with you every step of the way. Don\'t hesitate to ask me anything, and I\'ll answer you.')}
          </Text>
          )}
        </Animated.View>

        </View>
        </View>

        <View style={L.isTablet ? { height: 28 } : { flex: 1 }} />
        <View style={styles.footer}>
          <PrimaryButton label={hi ? tr('يلا نكمل', 'Let\'s continue') : tr('هيّا نبدأ', 'Let\'s begin')} onPress={start} />
        </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 12 },
  round: { width: TOUCH.min, height: TOUCH.min, borderRadius: TOUCH.min / 2, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', ...shadow('#8B78CE', 0.12, 8, 2) },
  avatarWrap: { alignSelf: 'center', marginTop: 6 },
  sideBySide: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12 },
  halo: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderTopLeftRadius: 98, borderTopRightRadius: 98, borderBottomLeftRadius: 36, borderBottomRightRadius: 36, borderWidth: 10, borderColor: '#C9B9EC' },
  arch: { flex: 1, borderTopLeftRadius: 98, borderTopRightRadius: 98, borderBottomLeftRadius: 36, borderBottomRightRadius: 36, overflow: 'hidden', borderWidth: 5, borderColor: C.white, backgroundColor: C.lilacBg, ...shadow('#8B78CE', 0.25, 30, 14) },
  friend: { width: '100%', height: '100%' },
  heart: { position: 'absolute', top: 8, left: -10, fontSize: 20 },
  bubble: { marginTop: 18, marginHorizontal: 22, backgroundColor: 'rgba(255,255,255,0.86)', borderRadius: 24, paddingVertical: 14, paddingHorizontal: 18, ...shadow('#8B78CE', 0.14, 24, 10) },
  bubbleTip: { position: 'absolute', top: -8, alignSelf: 'center', width: 18, height: 18, backgroundColor: 'rgba(255,255,255,0.95)', transform: [{ rotate: '45deg' }], borderRadius: 4 },
  bubbleTitle: { fontFamily: F.title, fontSize: 19, color: C.plum, textAlign: 'left' },
  bubbleText: { marginTop: 4, fontFamily: F.body, fontSize: 13.5, lineHeight: 24, color: '#574A5C', textAlign: 'left' },
  nameBlock: { paddingTop: 18, paddingHorizontal: 22, gap: 8 },
  nameLabel: { fontFamily: F.title, fontSize: 18, color: C.plum, textAlign: 'center' },
  input: { minHeight: 50, borderRadius: 18, borderWidth: 1.5, borderColor: C.lilacLight, backgroundColor: C.white, paddingHorizontal: 16, fontFamily: F.body, fontSize: 16, color: C.ink, textAlign: 'center' },
  footer: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: 16 },
});
