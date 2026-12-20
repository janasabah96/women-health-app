// Her ID («معرفي»): shown, shared, and changeable. The server makes sure no two people have the same one.
import { useEffect, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import { Btn, Field, Notice, ui } from '../components/ui';
import { useI18n } from '../lib/i18n';
import { F } from '../lib/theme';
import { renameCode } from './api';
import { myCode, normCode, setMyCode, validCode } from './social';
import { K } from './theme';
import { cs } from './ui';

export function MyCode({ onChange }: { onChange?: (code: string) => void }) {
  const { t } = useI18n();
  const [mine, setMine] = useState('');
  const [edit, setEdit] = useState(false);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'warn' | 'ok'; text: string } | null>(null);
  useEffect(() => { myCode().then(setMine); }, []);

  const save = async () => {
    const to = normCode(draft);
    if (!validCode(to)) return setMsg({ tone: 'warn', text: t('من ٣ لـ ١٥ حرف إنكليزي أو رقم، ويصير بيه _ أو . أو -', '3 to 15 English letters or digits; _ . - allowed') });
    if (to === mine) return setEdit(false);
    setBusy(true);
    setMsg(null);
    try {
      await renameCode(mine, to);
      await setMyCode(to);
      setMine(to);
      setEdit(false);
      onChange?.(to);
      setMsg({ tone: 'ok', text: t(`صار معرفج ${to} ✨`, `Your ID is now ${to} ✨`) });
    } catch (e) {
      const m = String((e as Error).message);
      setMsg({ tone: 'warn', text: m === 'taken' ? t('هذا المعرف مأخوذ، جربي غيره', 'That ID is taken, try another') : t('لازم إنترنت حتى أتأكد ماكو أحد عنده نفس المعرف', 'You need internet so I can check nobody else has it') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.box, { gap: 8 }]}>
      {edit ? (
        <View style={ui.rowWrap}>
          <Field label={t('معرفج الجديد', 'Your new ID')} value={draft} onChangeText={x => setDraft(x.toUpperCase())} autoCapitalize="characters" autoCorrect={false} maxLength={15} placeholder="JANA_96" />
          <Btn label={busy ? '…' : t('حفظ', 'Save')} color={K.indigo} disabled={busy} onPress={save} style={{ minWidth: 90 }} />
          <Btn kind="ghost" label={t('إلغاء', 'Cancel')} onPress={() => { setEdit(false); setMsg(null); }} />
        </View>
      ) : (
        <View style={[cs.row, { flexWrap: 'wrap' }]}>
          <View style={{ flex: 1, minWidth: 120 }}>
            <Text style={cs.small}>{t('معرفي', 'My ID')}</Text>
            <Text style={styles.code} selectable>{mine}</Text>
          </View>
          <Btn kind="soft" label={t('تغيير', 'Change')} onPress={() => { setDraft(mine); setEdit(true); setMsg(null); }} />
          <Btn kind="soft" label={t('شاركيه', 'Share')} onPress={() => Share.share({ message: t(`تعالي نلتزم سوا بمدربي اليومي! معرفي: ${mine}`, `Let’s commit together on My Daily Coach! My ID: ${mine}`) })} />
        </View>
      )}
      {msg ? <Notice tone={msg.tone} title={msg.text} /> : null}
      {edit ? <Text style={cs.small}>{t('صديقاتج يحتاجن معرفج الجديد حتى يدعونج. مسابقاتج ونتائجج تبقى وياج.', 'Friends need your new ID to invite you. Your competitions and results stay with you.')}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 18, padding: 12, backgroundColor: 'rgba(255,255,255,0.7)' },
  code: { fontFamily: F.title, fontSize: 20, lineHeight: 30, color: K.ink, letterSpacing: 1 },
});
