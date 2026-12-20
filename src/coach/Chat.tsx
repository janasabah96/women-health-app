// Chat list and composer shared by «مدربي» and the buddy chat: text, food photos (camera or gallery), quick replies.
import { Image } from 'expo-image';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { ReactNode, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Icon } from '../components/ui';
import { TOUCH } from '../lib/layout';
import { useI18n } from '../lib/i18n';
import { F } from '../lib/theme';
import { K } from './theme';
import { CICON } from './ui';

export interface Bubble { id: string; me: boolean; text?: string; photo?: string; extra?: ReactNode }

export interface Photo { uri: string; base64: string | null }

/** a photo from the camera or the gallery, plus a small JPEG copy (768 px wide) to send for analysis */
export async function pickPhoto(from: 'camera' | 'library'): Promise<Photo | null> {
  try {
    let uri: string | null = null;
    if (from === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return null;
      const r = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7 });
      uri = r.canceled ? null : r.assets[0]?.uri ?? null;
    } else {
      const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
      uri = r.canceled ? null : r.assets[0]?.uri ?? null;
    }
    if (!uri) return null;
    try {
      const img = await ImageManipulator.manipulate(uri).resize({ width: 768 }).renderAsync();
      const out = await img.saveAsync({ compress: 0.6, format: SaveFormat.JPEG, base64: true });
      return { uri, base64: out.base64 ?? null };
    } catch {
      return { uri, base64: null };
    }
  } catch {
    return null;
  }
}

export function Chat({ bubbles, onSend, onPhoto, quick, typing, header, avatar }: {
  bubbles: Bubble[];
  onSend: (text: string) => void;
  onPhoto: (photo: Photo) => void;
  quick?: [string, () => void][];
  typing?: boolean;
  header?: ReactNode;
  avatar: string;
}) {
  const { t } = useI18n();
  const [text, setText] = useState('');
  const scroll = useRef<any>(null);
  useEffect(() => {
    const id = setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(id);
  }, [bubbles.length, typing]);

  const send = () => {
    const v = text.trim();
    if (!v) return;
    setText('');
    onSend(v);
  };
  const photo = async (from: 'camera' | 'library') => {
    const photo = await pickPhoto(from);
    if (photo) onPhoto(photo);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingVertical: 8 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {header}
        {bubbles.map(b => (
          <View key={b.id} style={[styles.line, b.me && { flexDirection: 'row-reverse' }]}>
            {!b.me ? <View style={styles.avatar}><Text style={{ fontSize: 18 }}>{avatar}</Text></View> : null}
            <View style={[styles.bubble, b.me ? styles.mine : styles.theirs]}>
              {b.photo ? <Image source={{ uri: b.photo }} style={styles.photo} contentFit="cover" accessibilityLabel={t('صورة أكلة', 'Meal photo')} /> : null}
              {b.text ? <Text style={[styles.text, b.me && { color: K.white }]}>{b.text}</Text> : null}
              {b.extra}
            </View>
          </View>
        ))}
        {typing ? <View style={styles.line}><View style={styles.avatar}><Text style={{ fontSize: 18 }}>{avatar}</Text></View><View style={[styles.bubble, styles.theirs]}><Text style={styles.text}>…</Text></View></View> : null}
      </ScrollView>
      {quick?.length ? (
        <ScrollView horizontal style={{ flexGrow: 0 }} showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 6, alignItems: 'center' }} keyboardShouldPersistTaps="handled">
          {quick.map(([label, fn]) => (
            <Pressable key={label} onPress={fn} accessibilityRole="button" style={styles.quick}><Text style={styles.quickText}>{label}</Text></Pressable>
          ))}
        </ScrollView>
      ) : null}
      <View style={styles.composer}>
        {Platform.OS !== 'web' ? (
          <Pressable onPress={() => photo('camera')} accessibilityRole="button" accessibilityLabel={t('صوري أكلتج', 'Take a photo')} style={styles.iconBtn}>
            <Icon d={CICON.camera} color={K.indigo} />
          </Pressable>
        ) : null}
        <Pressable onPress={() => photo('library')} accessibilityRole="button" accessibilityLabel={t('اختاري صورة', 'Choose a photo')} style={styles.iconBtn}>
          <Icon d={CICON.image} color={K.indigo} />
        </Pressable>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={t('اكتبي…', 'Type…')}
          placeholderTextColor="#A3929F"
          onSubmitEditing={send}
          returnKeyType="send"
          accessibilityLabel={t('رسالتج', 'Your message')}
          style={styles.input}
          multiline={false}
        />
        <Pressable onPress={send} accessibilityRole="button" accessibilityLabel={t('إرسال', 'Send')} style={[styles.iconBtn, { backgroundColor: K.indigo }]}>
          <Icon d={CICON.send} color={K.white} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: K.vanilla, alignItems: 'center', justifyContent: 'center' },
  bubble: { maxWidth: '82%', borderRadius: 20, padding: 12, gap: 8 },
  mine: { backgroundColor: K.indigo, borderBottomRightRadius: 6 },
  theirs: { backgroundColor: 'rgba(255,255,255,0.92)', borderBottomLeftRadius: 6 },
  text: { fontFamily: F.body, fontSize: 14.5, lineHeight: 23, color: K.ink },
  photo: { width: 200, height: 160, borderRadius: 14 },
  quick: { minHeight: 40, paddingHorizontal: 14, borderRadius: 20, backgroundColor: K.vanilla, justifyContent: 'center', borderWidth: 1, borderColor: K.vanillaDeep },
  quickText: { fontFamily: F.bodyMedium, fontSize: 13, color: K.ink },
  composer: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 6, paddingBottom: 4 },
  iconBtn: { width: TOUCH.min, height: TOUCH.min, borderRadius: TOUCH.min / 2, backgroundColor: K.white, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, minWidth: 0, minHeight: TOUCH.min, borderRadius: 24, backgroundColor: K.white, paddingHorizontal: 16, fontFamily: F.body, fontSize: 15, color: K.ink },
});
