import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn, Card, Chips, Field, H2, P, Page, ui } from '../components/ui';
import { monthName } from '../lib/cycle';
import { TOUCH } from '../lib/layout';
import { useStored } from '../lib/store';
import { C, F } from '../lib/theme';
import { tr } from '../lib/i18n';

type Kind = 'lab' | 'us' | 'rep' | 'rx';
interface Rec { id: number; kind: Kind; name: string; place: string; date: string }
const KINDS: [Kind, string][] = [['lab', tr('تحاليل', 'Lab tests')], ['us', tr('سونار', 'Scans')], ['rep', tr('تقارير', 'Reports')], ['rx', tr('وصفات', 'Prescriptions')]];
const TINT: Record<Kind, string> = { lab: '#F6DDE2', us: '#E7DFF6', rep: '#E6E9F7', rx: '#DDEFE7' };

/** Her medical records list, kept on this phone only. */
export default function Records() {
  const [list, setList] = useStored<Rec[]>('medRecords', []);
  const [filter, setFilter] = useState<Kind | 'all'>('all');
  const [draft, setDraft] = useState<{ kind: Kind; name: string; place: string } | null>(null);
  const shown = list.filter(r => filter === 'all' || r.kind === filter);
  const now = new Date();
  const save = () => {
    if (!draft || !draft.name.trim()) return;
    setList(l => [{ id: Date.now(), kind: draft.kind, name: draft.name.trim(), place: draft.place.trim(), date: `${now.getDate()} ${monthName(now.getMonth())} ${now.getFullYear()}` }, ...l]);
    setDraft(null);
  };
  return (
    <Page title={tr('ملفي الطبي', 'My medical file')} back="/menu">
      <Chips options={[['all', tr('الكل', 'All')], ...KINDS]} value={filter} onChange={setFilter} />
      {draft ? (
        <Card>
          <H2>{tr('إضافة سجل', 'Add a record')}</H2>
          <Chips options={KINDS} value={draft.kind} onChange={k => setDraft({ ...draft, kind: k })} />
          <View style={ui.rowWrap}>
            <Field label={tr('اسم الفحص أو التقرير', 'Test or report name')} value={draft.name} onChangeText={t => setDraft({ ...draft, name: t })} placeholder={tr('مثلاً: تحليل دم شامل', 'e.g. full blood count')} />
            <Field label={tr('المكان (اختياري)', 'Place (optional)')} value={draft.place} onChangeText={t => setDraft({ ...draft, place: t })} placeholder={tr('المختبر أو العيادة', 'Lab or clinic')} />
          </View>
          <Btn label={tr('حفظ', 'Save')} disabled={!draft.name.trim()} onPress={save} />
          <Btn kind="ghost" label={tr('إلغاء', 'Cancel')} onPress={() => setDraft(null)} />
        </Card>
      ) : (
        <Btn kind="soft" label={tr('+ إضافة سجل', '+ Add a record')} onPress={() => setDraft({ kind: filter === 'all' ? 'lab' : filter, name: '', place: '' })} />
      )}
      {!shown.length ? <P center color={C.muted}>{tr('ما عندكِ سجلات هنا بعد. ضيفي تحاليلكِ وسوناراتكِ حتى تكون كلها بمكان واحد.', 'No records here yet. Add your tests and scans to keep them all in one place.')}</P> : null}
      {shown.map(r => (
        <View key={r.id} style={styles.item}>
          <View style={[styles.tag, { backgroundColor: TINT[r.kind] }]}><Text style={styles.tagText}>{KINDS.find(k => k[0] === r.kind)?.[1]}</Text></View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.name}>{r.name}</Text>
            <Text style={styles.sub}>{r.place ? `${r.place} · ` : ''}{r.date}</Text>
          </View>
          <Pressable onPress={() => setList(l => l.filter(x => x.id !== r.id))} accessibilityRole="button" accessibilityLabel={tr(`حذف ${r.name}`, `Delete ${r.name}`)} style={styles.del}>
            <Text style={{ fontSize: 22, color: '#A8475C' }}>×</Text>
          </Pressable>
        </View>
      ))}
      <P size={12} center color="#7D7590">{tr('السجلات محفوظة على جهازكِ فقط، وما تنرسل لأي أحد بدون موافقتكِ.', 'Records are kept on your device only and never sent to anyone without your consent.')}</P>
    </Page>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.8)' },
  tag: { minWidth: 56, paddingVertical: 8, paddingHorizontal: 6, borderRadius: 12, alignItems: 'center' },
  tagText: { fontFamily: F.bodySemi, fontSize: 11.5, color: C.ink },
  name: { fontFamily: F.bodySemi, fontSize: 14, color: C.ink },
  sub: { fontFamily: F.body, fontSize: 12, color: C.muted },
  del: { width: TOUCH.min, height: TOUCH.min, alignItems: 'center', justifyContent: 'center' },
});
