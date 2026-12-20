// Shared building blocks for every screen: page frame with header and tab bar, cards, buttons, inputs, notices.
// All follow the store-readiness rules: 48-point touch targets, text that wraps, safe areas via <Screen>.
import { Href, router } from 'expo-router';
import { ReactNode, useEffect, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { MAX_WIDTH, TOUCH, useLayout } from '../lib/layout';
import { C, F, shadow } from '../lib/theme';
import { currentLang, tr } from '../lib/i18n';
import { Screen } from './Screen';

export const ICON = {
  back: 'M9 6l6 6-6 6',
  chevR: 'M9 6l6 6-6 6',
  chevL: 'M15 6l-6 6 6 6',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  calendar: 'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1.5-4 4.5-6 8-6s6.5 2 8 6',
  chart: 'M3 12h4l2-5 4 10 2-5h6',
  chat: 'M4 5h16v11H9l-5 4zM9 10h6',
  food: 'M12 21c-5 0-8-4-8-9 0-3 2-5 4-5 1.5 0 3 1 4 1s2.5-1 4-1c2 0 4 2 4 5 0 5-3 9-8 9zM12 8c0-3 2-5 4-5',
  menu: 'M4 7h16M4 12h16M4 17h16',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12l5 5L20 7',
  warn: 'M12 4l9 16H3zM12 10v4M12 17v.5',
  doc: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6',
  star: 'M12 3l2.4 5.6L20 9.3l-4.4 3.9L17 19l-5-3-5 3 1.4-5.8L4 9.3l5.6-.7z',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7 7 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z',
  share: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
};

/** arrows that point "back" or "forward" are mirrored for left-to-right English */
const DIRECTIONAL = new Set<string>([ICON.back, ICON.chevL, ICON.chevR]);

export function Icon({ d, size = 22, color = C.plum, width = 2 }: { d: string; size?: number; color?: string; width?: number }) {
  const mirror = currentLang() === 'en' && DIRECTIONAL.has(d);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" style={mirror ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Path d={d} />
    </Svg>
  );
}

export type Tab = { href: Href; label: string; en: string; icon: string; key: string };

export const CYCLE_TABS: Tab[] = [
  { key: 'home', href: '/cycle', label: 'الرئيسية', en: 'Home', icon: ICON.home },
  { key: 'log', href: '/cycle-log', label: 'سجلّي', en: 'My log', icon: ICON.calendar },
  { key: 'tips', href: '/cycle-tips', label: 'نصائح', en: 'Tips', icon: ICON.heart },
  { key: 'me', href: '/settings', label: 'حسابي', en: 'Account', icon: ICON.user },
];

export const PREG_TABS: Tab[] = [
  { key: 'baby', href: '/pregnancy', label: 'طفلي', en: 'Baby', icon: ICON.heart },
  { key: 'measures', href: '/measures', label: 'قياساتي', en: 'Measures', icon: ICON.chart },
  { key: 'ask', href: '/ask', label: 'اسأليني', en: 'Ask me', icon: ICON.chat },
  { key: 'food', href: '/nutrition', label: 'غذائي', en: 'Food', icon: ICON.food },
  { key: 'more', href: '/menu', label: 'المزيد', en: 'More', icon: ICON.menu },
];

export function TabBar({ tabs, active }: { tabs: Tab[]; active: string }) {
  return (
    <View style={styles.tabBar} accessibilityRole="tablist">
      {tabs.map(t => {
        const on = t.key === active;
        return (
          <Pressable
            key={t.key}
            onPress={() => !on && router.push(t.href)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={tr(t.label, t.en)}
            style={styles.tab}>
            <Icon d={t.icon} color={on ? '#8D7CC4' : C.muted} />
            <Text style={[styles.tabLabel, on && { color: '#8D7CC4', fontFamily: F.bodySemi }]} numberOfLines={1}>{tr(t.label, t.en)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function goBack(fallback: Href) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

/**
 * A screen: header (optional back button, title, extra content on the left), scrolling body, optional tab bar.
 * The body is a centred column on tablets.
 */
export function Page({
  title, back, right, tabs, active, children, width = 'reading', scroll = true, overlay,
}: {
  title: string;
  back?: Href;
  right?: ReactNode;
  tabs?: Tab[];
  active?: string;
  children: ReactNode;
  width?: keyof typeof MAX_WIDTH;
  scroll?: boolean;
  overlay?: ReactNode;
}) {
  const L = useLayout();
  const body = { paddingHorizontal: L.gutter, paddingBottom: 24, gap: 12 } as const;
  // while the keyboard is open the page shrinks above it (so the box she types in stays in sight) and the tab bar steps aside
  const [kb, setKb] = useState(false);
  useEffect(() => {
    const a = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKb(true));
    const b = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKb(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  return (
    <Screen maxWidth="wide">
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'web' ? undefined : 'padding'}>
      <View style={[styles.header, { paddingHorizontal: L.gutter }]}>
        {back ? (
          <Pressable onPress={() => goBack(back)} accessibilityRole="button" accessibilityLabel={tr('رجوع', 'Back')} style={styles.round}>
            <Icon d={ICON.back} size={20} width={2.4} />
          </Pressable>
        ) : null}
        <Text style={styles.title} accessibilityRole="header" numberOfLines={2}>{title}</Text>
        {right}
      </View>
      <View style={{ flex: 1, width: '100%', maxWidth: MAX_WIDTH[width], alignSelf: 'center' }}>
        {scroll ? (
          <ScrollView contentContainerStyle={body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        ) : (
          <View style={[body, { flex: 1 }]}>{children}</View>
        )}
      </View>
      {tabs && active && !kb ? <TabBar tabs={tabs} active={active} /> : null}
      </KeyboardAvoidingView>
      {overlay}
    </Screen>
  );
}

export function Card({ children, style, tone }: { children: ReactNode; style?: StyleProp<ViewStyle>; tone?: string }) {
  return <View style={[styles.card, tone ? { backgroundColor: tone, borderColor: 'transparent' } : null, style]}>{children}</View>;
}

export function H2({ children, color }: { children: ReactNode; color?: string }) {
  return <Text style={[styles.h2, color ? { color } : null]} accessibilityRole="header">{children}</Text>;
}

export function P({ children, color, size = 13.5, center, bold }: { children: ReactNode; color?: string; size?: number; center?: boolean; bold?: boolean }) {
  return (
    <Text style={[styles.p, { fontSize: size, lineHeight: Math.round(size * 1.7) }, color ? { color } : null, center && { textAlign: 'center' }, bold && { fontFamily: F.bodySemi }]}>
      {children}
    </Text>
  );
}

export function Bullets({ items, color }: { items: string[]; color?: string }) {
  return (
    <View style={{ gap: 4 }}>
      {items.map((t, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
          <Text style={[styles.p, color ? { color } : null]}>•</Text>
          <Text style={[styles.p, { flex: 1 }, color ? { color } : null]}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

export function Btn({
  label, onPress, kind = 'primary', disabled, color, style,
}: { label: string; onPress: () => void; kind?: 'primary' | 'soft' | 'ghost' | 'danger'; disabled?: boolean; color?: string; style?: StyleProp<ViewStyle> }) {
  const bg = kind === 'primary' ? color ?? '#8D7CC4' : kind === 'danger' ? '#C2546A' : kind === 'soft' ? '#EEE8F8' : 'transparent';
  const fg = kind === 'primary' || kind === 'danger' ? C.white : color ?? C.plum;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [styles.btn, { backgroundColor: bg }, kind === 'ghost' && styles.ghost, disabled && { opacity: 0.45 }, pressed && { opacity: 0.85 }, style]}>
      <Text style={[styles.btnText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Chips<K extends string>({
  options, value, onChange, multi,
}: { options: [K, string][]; value: K | K[]; onChange: (k: K) => void; multi?: boolean }) {
  const isOn = (k: K) => (Array.isArray(value) ? value.includes(k) : value === k);
  return (
    <View style={styles.chips} accessibilityRole={multi ? undefined : 'radiogroup'}>
      {options.map(([k, l]) => {
        const on = isOn(k);
        return (
          <Pressable
            key={k}
            onPress={() => onChange(k)}
            accessibilityRole={multi ? 'checkbox' : 'radio'}
            accessibilityState={multi ? { checked: on } : { selected: on }}
            style={[styles.chip, on && styles.chipOn]}>
            <Text style={[styles.chipText, on && { color: C.white }]}>{l}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Field({ label, style, ...rest }: TextInputProps & { label: string }) {
  return (
    <View style={[{ gap: 4, flexGrow: 1, flexBasis: 120, minWidth: 0 }, style as StyleProp<ViewStyle>]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput placeholderTextColor="#B5ACBD" style={styles.input} accessibilityLabel={label} {...rest} />
    </View>
  );
}

const TONE = {
  ok: ['#DDEFE7', '#2F5F50'],
  warn: ['#F9DDD2', '#7A3414'],
  danger: ['#C2546A', '#FFFFFF'],
  info: ['#F4F1FA', '#5C4F86'],
  low: ['#E6E9F7', '#1F3F70'],
  note: ['#FFF7E6', '#8A5A12'],
} as const;
export type ToneKey = keyof typeof TONE;

export function Notice({ tone, title, body }: { tone: ToneKey; title: string; body?: string }) {
  const [bg, fg] = TONE[tone];
  return (
    <View style={[styles.notice, { backgroundColor: bg }]} accessibilityRole={tone === 'danger' || tone === 'warn' ? 'alert' : undefined}>
      <Icon d={tone === 'ok' || tone === 'info' ? ICON.check : ICON.warn} color={fg} size={20} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.noticeTitle, { color: fg }]}>{title}</Text>
        {body ? <Text style={[styles.p, { color: fg }]}>{body}</Text> : null}
      </View>
    </View>
  );
}

export function Row({ left, right, onPress, dot }: { left: string; right?: string; onPress?: () => void; dot?: string }) {
  const inner = (
    <>
      {dot ? <View style={[styles.dot, { backgroundColor: dot }]} /> : null}
      <Text style={[styles.p, { flex: 1 }]}>{left}</Text>
      {right ? <Text style={styles.rowRight}>{right}</Text> : null}
    </>
  );
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.row}>{inner}</Pressable>
  ) : (
    <View style={styles.row}>{inner}</View>
  );
}

export function Disclaimer({ text = tr('التطبيق للتوعية والمتابعة، ولا يغني عن طبيبتكِ.', 'This app is for awareness and tracking; it does not replace your doctor.') }: { text?: string }) {
  return <Text style={styles.disclaimer}>{text}</Text>;
}

/** A centred dialog over the page (date questions, baby details). */
export function Dialog({ children, onDismiss, background, tone }: { children: ReactNode; onDismiss?: () => void; background?: ReactNode; tone?: string }) {
  return (
    <View style={styles.backdrop} accessibilityViewIsModal>
      {onDismiss ? <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} accessibilityLabel={tr('إغلاق', 'Close')} /> : null}
      <View style={[styles.dialog, tone ? { backgroundColor: tone } : null, background ? { overflow: 'hidden' } : null]}>
        {background ? <View style={StyleSheet.absoluteFill} pointerEvents="none">{background}</View> : null}
        <ScrollView contentContainerStyle={{ gap: 12 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      </View>
    </View>
  );
}

export const ui = StyleSheet.create({
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' },
});

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 12, paddingBottom: 8, width: '100%', maxWidth: MAX_WIDTH.wide, alignSelf: 'center' },
  round: { width: TOUCH.min, height: TOUCH.min, borderRadius: TOUCH.min / 2, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', ...shadow('#8B78CE', 0.12, 8, 2) },
  title: { flex: 1, minWidth: 0, fontFamily: F.title, fontSize: 22, lineHeight: 32, color: '#5C4F86' },
  tabBar: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', backgroundColor: C.white, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingTop: 6, paddingBottom: 4, ...shadow('#8B78CE', 0.08, 18, -4) },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabLabel: { fontFamily: F.body, fontSize: 11, color: C.muted },
  card: { borderRadius: 24, padding: 14, gap: 10, backgroundColor: 'rgba(255,255,255,0.74)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.95)', ...shadow('#8B78CE', 0.07, 14, 4) },
  h2: { fontFamily: F.bodySemi, fontSize: 15.5, lineHeight: 24, color: '#5C4F86' },
  p: { fontFamily: F.body, fontSize: 13.5, lineHeight: 23, color: '#5A4E5E' },
  btn: { minHeight: TOUCH.min, borderRadius: 24, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center' },
  ghost: { borderWidth: 1.5, borderColor: '#D9CFF0' },
  btnText: { fontFamily: F.bodySemi, fontSize: 15, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: 20, backgroundColor: '#EAE3F7', alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: '#8D7CC4' },
  chipText: { fontFamily: F.bodyMedium, fontSize: 13, color: '#5C4F86' },
  label: { fontFamily: F.body, fontSize: 12.5, color: C.muted },
  input: { minHeight: TOUCH.min, borderRadius: 16, borderWidth: 1.5, borderColor: '#E2D9F4', backgroundColor: '#FFFFFF', paddingHorizontal: 14, fontFamily: F.body, fontSize: 16, color: C.ink },
  notice: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', borderRadius: 18, padding: 12 },
  noticeTitle: { fontFamily: F.bodySemi, fontSize: 14, lineHeight: 22 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: TOUCH.min, borderBottomWidth: 1, borderBottomColor: '#F2ECF7' },
  rowRight: { fontFamily: F.body, fontSize: 12, color: C.muted, flexShrink: 1, textAlign: 'left' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  disclaimer: { fontFamily: F.body, fontSize: 11.5, lineHeight: 19, color: '#7D7590', textAlign: 'center', marginTop: 4 },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(69,57,74,0.35)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  dialog: { width: '100%', maxWidth: 380, maxHeight: '90%', backgroundColor: C.white, borderRadius: 28, padding: 20, ...shadow('#5C4F86', 0.25, 30, 12) },
});
