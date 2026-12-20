import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton';
import { Screen } from '../../components/Screen';
import { goBack, Icon, ICON } from '../../components/ui';
import { Pressable } from 'react-native';
import { TOUCH } from '../../lib/layout';
import { getItem, KEYS } from '../../lib/storage';
import { useI18n } from '../../lib/i18n';
import { F } from '../../lib/theme';
import { COACH_BG, K } from '../../coach/theme';

export default function CoachName() {
  const { t } = useI18n();
  const [name, setName] = useState('');
  useEffect(() => { getItem(KEYS.name).then(n => n && setName(n)); }, []);
  const go = () => router.push({ pathname: '/coach/info', params: { name: name.trim() } });

  return (
    <Screen bg={COACH_BG}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20, gap: 18 }} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => goBack('/coach')} accessibilityRole="button" accessibilityLabel={t('رجوع', 'Back')} style={styles.round}>
            <Icon d={ICON.back} size={20} width={2.4} color={K.ink} />
          </Pressable>
          <View style={{ flex: 1, justifyContent: 'center', gap: 14 }}>
            <Text style={styles.emoji} accessibilityElementsHidden>👋</Text>
            <Text style={styles.h} nativeID="coachNameLabel">{t('أهلاً بيج! شنو اسمج؟', 'Welcome! What’s your name?')}</Text>
            <Text style={styles.p}>{t('حتى أناديج بيه وأحفزج باسمج كل يوم', 'So I can call you by name and cheer you on every day')}</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={t('اكتبي اسمج', 'Type your name')}
              placeholderTextColor="#9A9CC0"
              accessibilityLabelledBy="coachNameLabel"
              accessibilityLabel={t('اسمج', 'Your name')}
              autoComplete="given-name"
              returnKeyType="next"
              onSubmitEditing={() => name.trim() && go()}
              style={styles.input}
            />
          </View>
          <View style={{ opacity: name.trim() ? 1 : 0.5 }} pointerEvents={name.trim() ? 'auto' : 'none'}>
            <PrimaryButton label={t('التالي', 'Next')} onPress={go} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  round: { width: TOUCH.min, height: TOUCH.min, borderRadius: TOUCH.min / 2, backgroundColor: K.white, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 44, textAlign: 'center' },
  h: { fontFamily: F.title, fontSize: 28, lineHeight: 40, color: K.ink, textAlign: 'center' },
  p: { fontFamily: F.body, fontSize: 14, lineHeight: 22, color: K.text, textAlign: 'center' },
  input: { minHeight: 54, borderRadius: 20, borderWidth: 2, borderColor: K.lilacDeep, backgroundColor: K.white, paddingHorizontal: 16, fontFamily: F.body, fontSize: 18, color: K.ink, textAlign: 'center' },
});
