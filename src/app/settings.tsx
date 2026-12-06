import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, Switch, Text, View } from 'react-native';
import { Btn, Card, CYCLE_TABS, Dialog, Disclaimer, Field, H2, P, Page } from '../components/ui';
import { findLang } from '../lib/languages';
import { allItems, clearAll, getItem, KEYS, setItem } from '../lib/storage';
import { C, F } from '../lib/theme';
import { tr } from '../lib/i18n';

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
      a.download = 'girlycare-data.json';
      a.click();
      setNote(tr('نزّلنا ملف بياناتكِ 💜', 'Your data file is downloaded 💜'));
    } else {
      await Share.share({ message: text, title: tr('بياناتي', 'My data') });
    }
  };
  const wipe = async () => { await clearAll(); setConfirm(false); router.replace('/'); };

  return (
    <Page title={tr('حسابي', 'My account')} back="/cycle" tabs={CYCLE_TABS} active="me"
      overlay={confirm ? (
        <Dialog onDismiss={() => setConfirm(false)}>
          <H2>{tr('حذف كل بياناتي؟', 'Delete all my data?')}</H2>
          <P>{tr('راح ينمسح كل شي محفوظ بهذا الجهاز: الدورات، الحمل، القياسات، الطفل والملاحظات. ما نگدر نرجّعها بعدين.', 'Everything saved on this device will be erased: periods, pregnancy, measurements, baby and notes. It can\'t be brought back.')}</P>
          <Btn kind="danger" label={tr('نعم، احذفي كل شي', 'Yes, delete everything')} onPress={wipe} />
          <Btn kind="ghost" label={tr('رجوع', 'Back')} onPress={() => setConfirm(false)} />
        </Dialog>
      ) : undefined}>
      <Card>
        <H2>{tr('اسمكِ', 'Your name')}</H2>
        <Field label={tr('الاسم اللي نناديكِ بيه', 'The name we call you')} value={name} onChangeText={setName} maxLength={24} />
        <Btn kind="soft" label={saved === name.trim() ? tr('محفوظ ✓', 'Saved ✓') : tr('حفظ الاسم', 'Save name')} disabled={saved === name.trim()} onPress={saveName} />
      </Card>

      <Card>
        <H2>{tr('وضع المتابعة', 'Tracking mode')}</H2>
        <View style={styles.modes}>
          {([['/cycle', tr('الدورة', 'Cycle')], ['/pregnancy', tr('الحمل', 'Pregnancy')], ['/postpartum', tr('بعد الولادة', 'After birth')]] as const).map(([href, l]) => (
            <Pressable key={href} onPress={() => router.replace(href)} accessibilityRole="button" style={styles.mode}><Text style={styles.modeText}>{l}</Text></Pressable>
          ))}
        </View>
      </Card>

      <Card>
        <Pressable onPress={() => router.push('/')} accessibilityRole="button" style={styles.row}>
          <Text style={styles.rowText}>{tr('اللغة', 'Language')}</Text>
          <Text style={styles.rowSub}>{findLang(lang).name}</Text>
        </Pressable>
        <View style={styles.row}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.rowText}>{tr('صوت الترحيب', 'Welcome voice')}</Text>
            <Text style={styles.rowSub}>{tr('الأفاتار يحچي أول ما تفتحين الترحيب', 'The avatar speaks when the welcome opens')}</Text>
          </View>
          <Switch value={!muted} onValueChange={v => { setMuted(!v); setItem(KEYS.muted, v ? '0' : '1'); }} accessibilityLabel={tr('صوت الترحيب', 'Welcome voice')} trackColor={{ true: '#8D7CC4', false: '#D9D2E3' }} />
        </View>
      </Card>

      <Card>
        <H2>{tr('بياناتي', 'My data')}</H2>
        <P color={C.muted}>{tr('كل معلوماتكِ محفوظة على جهازكِ بس، وما نرسلها لأي مكان.', 'All your information is kept on your device only, and we never send it anywhere.')}</P>
        <Btn kind="soft" label={tr('تصدير كل بياناتي', 'Export all my data')} onPress={exportData} />
        {note ? <P center color="#2F5F50">{note}</P> : null}
        <Btn kind="ghost" color="#C2546A" label={tr('حذف كل بياناتي من هذا الجهاز', 'Delete all my data from this device')} onPress={() => setConfirm(true)} />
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
