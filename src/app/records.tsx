import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Btn, Card, Chips, Field, H2, P, Page, ui } from '../components/ui';
import { monthName } from '../lib/cycle';
import { TOUCH } from '../lib/layout';
import { canStoreImages, deleteImages, imageUrl, pickImages, releaseUrl, saveImages } from '../lib/recordImages';
import { useStored } from '../lib/store';
import { C, F } from '../lib/theme';
import { tr } from '../lib/i18n';

type Kind = 'lab' | 'us' | 'rep' | 'rx';
interface Rec { id: number; kind: Kind; name: string; place: string; date: string; pics?: string[] }
interface Draft { id?: number; kind: Kind; name: string; place: string; pics: string[] }
const KINDS: [Kind, string][] = [['lab', tr('تحاليل', 'Lab tests')], ['us', tr('سونار', 'Scans')], ['rep', tr('تقارير', 'Reports')], ['rx', tr('وصفات', 'Prescriptions')]];
const TINT: Record<Kind, string> = { lab: '#F6DDE2', us: '#E7DFF6', rep: '#E6E9F7', rx: '#DDEFE7' };

/** loads stored photo ids as viewable urls, and lets them go when no longer shown */
function useUrls(ids: string[]) {
  const [urls, setUrls] = useState<Record<string, string>>({});
  const key = ids.join(',');
  useEffect(() => {
    let live = true; const made: string[] = [];
    Promise.all(ids.map(async id => [id, await imageUrl(id)] as const)).then(pairs => {
      const m: Record<string, string> = {};
      for (const [id, u] of pairs) if (u) { m[id] = u; made.push(u); }
      if (live) setUrls(m); else made.forEach(releaseUrl);
    });
    return () => { live = false; made.forEach(releaseUrl); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return urls;
}

/** Her medical records, each with photos of the paper or scan, kept on this phone only. */
export default function Records() {
  const [list, setList] = useStored<Rec[]>('medRecords', []);
  const [filter, setFilter] = useState<Kind | 'all'>('all');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [view, setView] = useState<Rec | null>(null);
  const [busy, setBusy] = useState(false);
  const shown = list.filter(r => filter === 'all' || r.kind === filter);
  const thumbs = useUrls([...shown.map(r => r.pics?.[0]).filter(Boolean) as string[], ...(draft?.pics ?? [])]);

  const add = async (camera: boolean) => {
    if (!draft) return;
    const files = await pickImages(camera);
    if (!files.length) return;
    setBusy(true);
    const ids = await saveImages(files);
    setBusy(false);
    setDraft(d => (d ? { ...d, pics: [...d.pics, ...ids] } : d));
  };
  const save = () => {
    if (!draft || !draft.name.trim()) return;
    const now = new Date();
    const old = draft.id ? list.find(r => r.id === draft.id) : undefined;
    // photos taken out while editing are deleted for good once she saves
    if (old?.pics) deleteImages(old.pics.filter(p => !draft.pics.includes(p)));
    const rec: Rec = {
      id: draft.id ?? Date.now(), kind: draft.kind, name: draft.name.trim(), place: draft.place.trim(),
      date: old?.date ?? `${now.getDate()} ${monthName(now.getMonth())} ${now.getFullYear()}`, pics: draft.pics,
    };
    setList(l => (old ? l.map(r => (r.id === rec.id ? rec : r)) : [rec, ...l]));
    setDraft(null);
  };
  const cancel = () => {
    if (!draft) return;
    const kept = draft.id ? list.find(r => r.id === draft.id)?.pics ?? [] : [];
    deleteImages(draft.pics.filter(p => !kept.includes(p))); // photos added then abandoned
    setDraft(null);
  };
  const remove = (r: Rec) => { if (r.pics) deleteImages(r.pics); setList(l => l.filter(x => x.id !== r.id)); setView(null); };

  return (
    <Page title={tr('ملفي الطبي', 'My medical file')} back="/menu">
      <Chips options={[['all', tr('الكل', 'All')], ...KINDS]} value={filter} onChange={setFilter} />
      {draft ? (
        <Card>
          <H2>{draft.id ? tr('تعديل السجل', 'Edit record') : tr('إضافة سجل', 'Add a record')}</H2>
          <Chips options={KINDS} value={draft.kind} onChange={k => setDraft({ ...draft, kind: k })} />
          <View style={ui.rowWrap}>
            <Field label={tr('اسم الفحص أو التقرير', 'Test or report name')} value={draft.name} onChangeText={t => setDraft({ ...draft, name: t })} placeholder={tr('مثلاً: تحليل دم شامل', 'e.g. full blood count')} />
            <Field label={tr('المكان (اختياري)', 'Place (optional)')} value={draft.place} onChangeText={t => setDraft({ ...draft, place: t })} placeholder={tr('المختبر أو العيادة', 'Lab or clinic')} />
          </View>
          {canStoreImages ? (
            <>
              <Text style={styles.label}>{tr('صور الورقة أو السونار', 'Photos of the paper or scan')}</Text>
              {draft.pics.length ? (
                <View style={styles.thumbs}>
                  {draft.pics.map(p => (
                    <View key={p} style={styles.thumbBox}>
                      {thumbs[p] ? <Image source={{ uri: thumbs[p] }} style={styles.thumb} contentFit="cover" accessible={false} /> : <View style={styles.thumb} />}
                      <Pressable onPress={() => setDraft({ ...draft, pics: draft.pics.filter(x => x !== p) })} accessibilityRole="button" accessibilityLabel={tr('شيلي الصورة', 'Remove photo')} style={styles.thumbX}>
                        <Text style={styles.thumbXText}>×</Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
              ) : null}
              <View style={styles.pickRow}>
                <View style={{ flex: 1 }}><Btn kind="soft" label={tr('📷 صوّري', '📷 Take photo')} disabled={busy} onPress={() => add(true)} /></View>
                <View style={{ flex: 1 }}><Btn kind="soft" label={tr('🖼️ من الصور', '🖼️ From gallery')} disabled={busy} onPress={() => add(false)} /></View>
              </View>
              {busy ? <P size={12} center color={C.muted}>{tr('دا نحفظ الصور…', 'Saving photos…')}</P> : null}
            </>
          ) : null}
          <Btn label={tr('حفظ', 'Save')} disabled={!draft.name.trim() || busy} onPress={save} />
          <Btn kind="ghost" label={tr('إلغاء', 'Cancel')} onPress={cancel} />
        </Card>
      ) : (
        <Btn kind="soft" label={tr('+ إضافة سجل', '+ Add a record')} onPress={() => setDraft({ kind: filter === 'all' ? 'lab' : filter, name: '', place: '', pics: [] })} />
      )}
      {!shown.length ? <P center color={C.muted}>{tr('ما عندكِ سجلات هنا بعد. ضيفي تحاليلكِ وسوناراتكِ مع صورها حتى تكون كلها بمكان واحد.', 'No records here yet. Add your tests and scans with their photos to keep them all in one place.')}</P> : null}
      {shown.map(r => {
        const first = r.pics?.[0];
        return (
          <Pressable key={r.id} style={styles.item} onPress={() => setView(r)} accessibilityRole="button" accessibilityLabel={tr(`افتحي ${r.name}`, `Open ${r.name}`)}>
            {first && thumbs[first] ? (
              <Image source={{ uri: thumbs[first] }} style={styles.itemPic} contentFit="cover" accessible={false} />
            ) : (
              <View style={[styles.tag, { backgroundColor: TINT[r.kind] }]}><Text style={styles.tagText}>{KINDS.find(k => k[0] === r.kind)?.[1]}</Text></View>
            )}
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.name}>{r.name}</Text>
              <Text style={styles.sub}>
                {KINDS.find(k => k[0] === r.kind)?.[1]} · {r.place ? `${r.place} · ` : ''}{r.date}
                {r.pics?.length ? `  ·  📎 ${r.pics.length}` : ''}
              </Text>
            </View>
            <Text style={styles.chev}>›</Text>
          </Pressable>
        );
      })}
      <P size={12} center color="#7D7590">{tr('السجلات وصورها محفوظة على جهازكِ فقط، وما تنرسل لأي أحد بدون موافقتكِ.', 'Records and their photos are kept on your device only and never sent to anyone without your consent.')}</P>
      {view ? (
        <Viewer rec={view} onClose={() => setView(null)}
          onEdit={() => { setDraft({ id: view.id, kind: view.kind, name: view.name, place: view.place, pics: view.pics ?? [] }); setView(null); }}
          onDelete={() => remove(view)} />
      ) : null}
    </Page>
  );
}

/** full-screen look at a record's photos, swiping between pages */
function Viewer({ rec, onClose, onEdit, onDelete }: { rec: Rec; onClose: () => void; onEdit: () => void; onDelete: () => void }) {
  const pics = rec.pics ?? [];
  const urls = useUrls(pics);
  const { width, height } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const [sure, setSure] = useState(false);
  const w = Math.min(width, 900);
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.viewer}>
        <View style={[styles.viewerTop, { width: w }]}>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={tr('إغلاق', 'Close')} style={styles.vBtn}><Text style={styles.vBtnText}>✕</Text></Pressable>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.vTitle} numberOfLines={1}>{rec.name}</Text>
            <Text style={styles.vSub} numberOfLines={1}>{KINDS.find(k => k[0] === rec.kind)?.[1]} · {rec.place ? `${rec.place} · ` : ''}{rec.date}{pics.length > 1 ? `  ·  ${page + 1}/${pics.length}` : ''}</Text>
          </View>
        </View>
        {pics.length ? (
          <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={pics.length > 1} style={{ width: w, flex: 1 }}
            onScroll={e => setPage(Math.round(e.nativeEvent.contentOffset.x / w))} scrollEventThrottle={50}>
            {pics.map(p => (
              <View key={p} style={{ width: w, height: '100%', padding: 8 }}>
                {urls[p] ? <Image source={{ uri: urls[p] }} style={{ flex: 1 }} contentFit="contain" accessibilityLabel={rec.name} /> : null}
              </View>
            ))}
          </ScrollView>
        ) : (
          <View style={{ flex: 1, justifyContent: 'center', padding: 24, maxHeight: height * 0.6 }}>
            <Text style={styles.vEmpty}>{tr('ما بيه صور بعد. اضغطي «تعديل» وضيفي صورة الورقة أو السونار.', 'No photos yet. Tap “Edit” and add a photo of the paper or scan.')}</Text>
          </View>
        )}
        <View style={[styles.viewerBar, { width: w }]}>
          <View style={{ flex: 1 }}><Btn kind="soft" label={tr('تعديل / إضافة صور', 'Edit / add photos')} onPress={onEdit} /></View>
          <View style={{ flex: 1 }}>
            {sure
              ? <Btn kind="danger" label={tr('أكيد، احذفيه', 'Yes, delete it')} onPress={onDelete} />
              : <Btn kind="ghost" color="#F3C6D0" label={tr('حذف السجل', 'Delete record')} onPress={() => setSure(true)} />}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.8)' },
  tag: { width: 56, height: 56, paddingHorizontal: 4, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tagText: { fontFamily: F.bodySemi, fontSize: 11.5, color: C.ink, textAlign: 'center' },
  itemPic: { width: 56, height: 56, borderRadius: 12, backgroundColor: '#EEE' },
  name: { fontFamily: F.bodySemi, fontSize: 14, color: C.ink },
  sub: { fontFamily: F.body, fontSize: 12, color: C.muted },
  chev: { fontSize: 26, color: C.muted, paddingHorizontal: 6 },
  label: { fontFamily: F.bodySemi, fontSize: 13, color: C.ink },
  thumbs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  thumbBox: { width: 76, height: 76 },
  thumb: { width: 76, height: 76, borderRadius: 12, backgroundColor: '#EEE' },
  thumbX: { position: 'absolute', top: -6, right: -6, width: 28, height: 28, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E3DCEB' },
  thumbXText: { fontSize: 18, lineHeight: 20, color: '#A8475C' },
  pickRow: { flexDirection: 'row', gap: 8 },
  viewer: { flex: 1, backgroundColor: 'rgba(20,14,30,0.94)', alignItems: 'center' },
  viewerTop: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingTop: 14, paddingBottom: 6 },
  viewerBar: { flexDirection: 'row', gap: 8, padding: 12, paddingBottom: 20 },
  vBtn: { width: TOUCH.min, height: TOUCH.min, borderRadius: TOUCH.min / 2, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' },
  vBtnText: { color: '#fff', fontSize: 18 },
  vTitle: { fontFamily: F.bodySemi, fontSize: 16, color: '#fff' },
  vSub: { fontFamily: F.body, fontSize: 12, color: '#CFC6DD' },
  vEmpty: { fontFamily: F.body, fontSize: 14, lineHeight: 22, color: '#E9E3F2', textAlign: 'center' },
});
