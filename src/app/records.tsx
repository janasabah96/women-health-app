import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn, Card, Chips, Field, H2, P, Page, ui } from '../components/ui';
import { AR_MONTHS } from '../lib/cycle';
import { TOUCH } from '../lib/layout';
import { useStored } from '../lib/store';
import { C, F } from '../lib/theme';

type Kind = 'lab' | 'us' | 'rep' | 'rx';
interface Rec { id: number; kind: Kind; name: string; place: string; date: string }
const KINDS: [Kind, string][] = [['lab', 'تحاليل'], ['us', 'سونار'], ['rep', 'تقارير'], ['rx', 'وصفات']];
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
    setList(l => [{ id: Date.now(), kind: draft.kind, name: draft.name.trim(), place: draft.place.trim(), date: `${now.getDate()} ${AR_MONTHS[now.getMonth()]} ${now.getFullYear()}` }, ...l]);
    setDraft(null);
  };
  return (
    <Page title="ملفي الطبي" back="/menu">
      <Chips options={[['all', 'الكل'], ...KINDS]} value={filter} onChange={setFilter} />
      {draft ? (
        <Card>
          <H2>إضافة سجل</H2>
          <Chips options={KINDS} value={draft.kind} onChange={k => setDraft({ ...draft, kind: k })} />
          <View style={ui.rowWrap}>
            <Field label="اسم الفحص أو التقرير" value={draft.name} onChangeText={t => setDraft({ ...draft, name: t })} placeholder="مثلاً: تحليل دم شامل" />
            <Field label="المكان (اختياري)" value={draft.place} onChangeText={t => setDraft({ ...draft, place: t })} placeholder="المختبر أو العيادة" />
          </View>
          <Btn label="حفظ" disabled={!draft.name.trim()} onPress={save} />
          <Btn kind="ghost" label="إلغاء" onPress={() => setDraft(null)} />
        </Card>
      ) : (
        <Btn kind="soft" label="+ إضافة سجل" onPress={() => setDraft({ kind: filter === 'all' ? 'lab' : filter, name: '', place: '' })} />
      )}
      {!shown.length ? <P center color={C.muted}>ما عندكِ سجلات هنا بعد. ضيفي تحاليلكِ وسوناراتكِ حتى تكون كلها بمكان واحد.</P> : null}
      {shown.map(r => (
        <View key={r.id} style={styles.item}>
          <View style={[styles.tag, { backgroundColor: TINT[r.kind] }]}><Text style={styles.tagText}>{KINDS.find(k => k[0] === r.kind)?.[1]}</Text></View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.name}>{r.name}</Text>
            <Text style={styles.sub}>{r.place ? `${r.place} · ` : ''}{r.date}</Text>
          </View>
          <Pressable onPress={() => setList(l => l.filter(x => x.id !== r.id))} accessibilityRole="button" accessibilityLabel={`حذف ${r.name}`} style={styles.del}>
            <Text style={{ fontSize: 22, color: '#A8475C' }}>×</Text>
          </Pressable>
        </View>
      ))}
      <P size={12} center color="#7D7590">السجلات محفوظة على جهازكِ فقط، وما تنرسل لأي أحد بدون موافقتكِ.</P>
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
