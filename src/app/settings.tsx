import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, Switch, Text, View } from 'react-native';
import { Btn, Card, CYCLE_TABS, Dialog, Disclaimer, Field, H2, P, Page } from '../components/ui';
import { findLang } from '../lib/languages';
import { allItems, clearAll, getItem, KEYS, setItem } from '../lib/storage';
import { C, F } from '../lib/theme';

/** «حسابي»: name, what to follow, language, voice, and the user's data (export or delete). Everything stays on the device. */
export default function Settings() {
  const [name, setName] = useState('');
  const [saved, setSaved] = useState('');
  const [lang, setLang] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    Promise.all([getItem(KEYS.name), getItem(KEYS.lang), getItem(KEYS.muted)]).then(([n, l, m]) => {
      setName(n || ''); setSaved(n || ''); setLang(l); setMuted(m === '1');
    });
  }, []);

  const saveName = async () => { await setItem(KEYS.name, name.trim()); setSaved(name.trim()); };
  const exportData = async () => {
    const text = JSON.stringify(await allItems(), null, 2);
    if (Platform.OS === 'web') {
      const blob = new Blob([text], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'cyclecare-data.json';
      a.click();
      setNote('نزّلنا ملف بياناتكِ 💜');
    } else {
      await Share.share({ message: text, title: 'بياناتي' });
    }
  };
  const wipe = async () => { await clearAll(); setConfirm(false); router.replace('/'); };

  return (
    <Page title="حسابي" back="/cycle" tabs={CYCLE_TABS} active="me"
      overlay={confirm ? (
        <Dialog onDismiss={() => setConfirm(false)}>
          <H2>حذف كل بياناتي؟</H2>
          <P>راح ينمسح كل شي محفوظ بهذا الجهاز: الدورات، الحمل، القياسات، الطفل والملاحظات. ما نگدر نرجّعها بعدين.</P>
          <Btn kind="danger" label="نعم، احذفي كل شي" onPress={wipe} />
          <Btn kind="ghost" label="رجوع" onPress={() => setConfirm(false)} />
        </Dialog>
      ) : undefined}>
      <Card>
        <H2>اسمكِ</H2>
        <Field label="الاسم اللي نناديكِ بيه" value={name} onChangeText={setName} maxLength={24} />
        <Btn kind="soft" label={saved === name.trim() ? 'محفوظ ✓' : 'حفظ الاسم'} disabled={saved === name.trim()} onPress={saveName} />
      </Card>

      <Card>
        <H2>وضع المتابعة</H2>
        <View style={styles.modes}>
          {([['/cycle', 'الدورة'], ['/pregnancy', 'الحمل'], ['/postpartum', 'بعد الولادة']] as const).map(([href, l]) => (
            <Pressable key={href} onPress={() => router.replace(href)} accessibilityRole="button" style={styles.mode}><Text style={styles.modeText}>{l}</Text></Pressable>
          ))}
        </View>
      </Card>

      <Card>
        <Pressable onPress={() => router.push('/')} accessibilityRole="button" style={styles.row}>
          <Text style={styles.rowText}>اللغة</Text>
          <Text style={styles.rowSub}>{findLang(lang).name}</Text>
        </Pressable>
        <View style={styles.row}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.rowText}>صوت الترحيب</Text>
            <Text style={styles.rowSub}>الأفاتار يحچي أول ما تفتحين الترحيب</Text>
          </View>
          <Switch value={!muted} onValueChange={v => { setMuted(!v); setItem(KEYS.muted, v ? '0' : '1'); }} accessibilityLabel="صوت الترحيب" trackColor={{ true: '#8D7CC4', false: '#D9D2E3' }} />
        </View>
      </Card>

      <Card>
        <H2>بياناتي</H2>
        <P color={C.muted}>كل معلوماتكِ محفوظة على جهازكِ بس، وما نرسلها لأي مكان.</P>
        <Btn kind="soft" label="تصدير كل بياناتي" onPress={exportData} />
        {note ? <P center color="#2F5F50">{note}</P> : null}
        <Btn kind="ghost" color="#C2546A" label="حذف كل بياناتي من هذا الجهاز" onPress={() => setConfirm(true)} />
      </Card>
      <Disclaimer />
    </Page>
  );
}

const styles = StyleSheet.create({
  modes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mode: { flexGrow: 1, minHeight: 48, borderRadius: 24, backgroundColor: '#EEE8F8', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  modeText: { fontFamily: F.bodySemi, fontSize: 14, color: C.plum },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, borderBottomWidth: 1, borderBottomColor: '#F2ECF7' },
  rowText: { flex: 1, fontFamily: F.bodyMedium, fontSize: 14.5, color: C.ink },
  rowSub: { fontFamily: F.body, fontSize: 12, color: C.muted },
});
