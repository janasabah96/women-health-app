import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn, Dialog, P } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { useStored } from '../../lib/store';
import { F } from '../../lib/theme';
import { aiMove, canPlay, COLORS, draw, pass, play, start, top, type Card, type Color, type Game } from '../../coach/games/cards';
import { UNLOCK, type Buddy } from '../../coach/social';
import { useSteps } from '../../coach/steps';
import { CK } from '../../coach/store';
import { K } from '../../coach/theme';
import { CoachPage, cs, Locked, Pill } from '../../coach/ui';

const TONE: Record<Color, string> = { lilac: '#C6AFC6', butter: '#EAD7C3', mint: '#A9A1C2', rose: '#E7B8BE' };

function Face({ c, small, active }: { c: Card; small?: boolean; active?: boolean }) {
  const label = c.kind === 'num' ? String(c.n) : c.kind === 'skip' ? '⊘' : c.kind === 'plus2' ? '+2' : c.kind === 'wild' ? '★' : '+4';
  const w = small ? 56 : 64;
  return (
    <View style={[styles.card, { width: w, height: w * 1.45, backgroundColor: c.color === 'wild' ? K.ink : TONE[c.color] }, active && styles.active]}>
      <View style={[styles.oval, c.color === 'wild' && { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
        <Text style={[styles.cardText, c.color === 'wild' && { color: K.vanilla }, small && { fontSize: 20 }]}>{label}</Text>
      </View>
    </View>
  );
}

/** «لعبة الألوان» against her buddy (the computer plays the buddy's hand for now). Opens at 5,000 steps. */
export default function GameCards() {
  const { t } = useI18n();
  const { steps, ready } = useSteps();
  const [buddy] = useStored<Buddy | null>(CK.buddy, null);
  const [g, setG] = useState<Game>(() => start());
  const [wild, setWild] = useState<Card | null>(null);
  const them = buddy?.name ?? t('مدربي', 'Coach');

  useEffect(() => {
    if (g.turn !== 1 || g.winner !== null) return;
    const id = setTimeout(() => setG(x => aiMove(x)), 900);
    return () => clearTimeout(id);
  }, [g]);

  if (!ready) return null;
  if (steps < UNLOCK.cards) return <Locked need={UNLOCK.cards} steps={steps} title={t('لعبة الألوان', 'Colour cards')} />;
  const cname: Record<Color, string> = { lilac: t('موفي', 'Mauve'), butter: t('بيجي', 'Sand'), mint: t('بنفسجي', 'Lavender'), rose: t('وردي', 'Rose') };

  const tap = (c: Card) => {
    if (g.turn !== 0 || !canPlay(g, c)) return;
    if (c.color === 'wild') return setWild(c);
    setG(play(g, 0, c.id));
  };
  const lastText = () => {
    const l = g.last;
    if (!l) return t('دورج! طابقي اللون أو الرقم', 'Your turn! Match the colour or the number');
    const name = l.who === 0 ? t('انتِ', 'You') : them;
    if (l.what === 'draw') return t(`${name} سحبت ورقة`, `${name} drew a card`);
    if (l.what === 'pass') return t(`${name} مررت`, `${name} passed`);
    return l.forced ? t(`${name} لعبت +${l.forced} 😈`, `${name} played +${l.forced} 😈`) : t(`${name} لعبت`, `${name} played`);
  };

  return (
    <CoachPage title={t('لعبة الألوان', 'Colour cards')} back="/coach/buddy" width="content"
      overlay={wild ? (
        <Dialog onDismiss={() => setWild(null)}>
          <P bold center>{t('اختاري اللون', 'Pick a colour')}</P>
          <View style={cs.wrap}>
            {COLORS.map(col => (
              <Pressable key={col} onPress={() => { setG(play(g, 0, wild.id, col)); setWild(null); }} accessibilityRole="button" accessibilityLabel={cname[col]} style={[styles.swatch, { backgroundColor: TONE[col] }]}>
                <Text style={cs.h}>{cname[col]}</Text>
              </Pressable>
            ))}
          </View>
        </Dialog>
      ) : g.winner !== null ? (
        <Dialog>
          <Text style={{ fontSize: 48, textAlign: 'center' }}>{g.winner === 0 ? '🏆' : '🙈'}</Text>
          <P bold center>{g.winner === 0 ? t('فزتي! عاشت ايدج 🎉', 'You won! 🎉') : t(`فازت ${them}! باجر تمشين أكثر وتغلبيها 😉`, `${them} won! Walk more tomorrow and beat her 😉`)}</P>
          <Btn label={t('مرة ثانية', 'Play again')} color={K.indigo} onPress={() => setG(start())} />
        </Dialog>
      ) : null}>
      <View style={[cs.card, cs.row]}>
        <Text style={[cs.h, { flex: 1 }]}>{them}</Text>
        <Pill text={t(`${g.hands[1].length} ورقة`, `${g.hands[1].length} cards`)} bg={K.lilacSoft} />
        {g.turn === 1 ? <Pill text={t('تلعب…', 'playing…')} bg={K.vanilla} /> : null}
      </View>
      <View style={styles.backs}>
        {g.hands[1].slice(0, 12).map(c => <View key={c.id} style={styles.back} />)}
      </View>

      <View style={styles.table}>
        <Pressable onPress={() => setG(draw(g, 0))} disabled={g.turn !== 0 || g.drew} accessibilityRole="button" accessibilityLabel={t('اسحبي ورقة', 'Draw a card')} style={[styles.deck, (g.turn !== 0 || g.drew) && { opacity: 0.5 }]}>
          <Text style={styles.deckText}>{t('اسحبي', 'Draw')}</Text>
          <Text style={[cs.small, { color: K.lilacSoft }]}>{g.deck.length}</Text>
        </Pressable>
        <Face c={top(g)} />
        <View style={{ gap: 4, alignItems: 'center' }}>
          <View style={[styles.dot, { backgroundColor: TONE[g.color] }]} />
          <Text style={cs.small}>{cname[g.color]}</Text>
        </View>
      </View>
      <Text style={[cs.p, { textAlign: 'center' }]}>{g.turn === 0 && g.last?.who === 1 ? `${lastText()} · ${t('دورج', 'your turn')}` : lastText()}</Text>
      {g.drew && g.turn === 0 ? <Btn kind="ghost" label={t('مرري الدور', 'Pass')} onPress={() => setG(pass(g, 0))} /> : null}

      <Text style={cs.h}>{t(`ورقاتج (${g.hands[0].length})`, `Your cards (${g.hands[0].length})`)}</Text>
      <View style={cs.wrap}>
        {g.hands[0].map(c => {
          const ok = g.turn === 0 && canPlay(g, c);
          return (
            <Pressable key={c.id} onPress={() => tap(c)} disabled={!ok} accessibilityRole="button" accessibilityState={{ disabled: !ok }}
              accessibilityLabel={`${c.color === 'wild' ? t('جوكر', 'Wild') : cname[c.color]} ${c.kind === 'num' ? c.n : c.kind}`} style={{ opacity: g.turn === 0 && !ok ? 0.45 : 1 }}>
              <Face c={c} small active={ok} />
            </Pressable>
          );
        })}
      </View>
      <Text style={[cs.small, { textAlign: 'center' }]}>{t('⊘ تمنع دور رفيقتج · +2 و+4 تسحبها أوراق · ★ تختارين اللون', '⊘ skips your buddy · +2 and +4 make her draw · ★ lets you pick the colour')}</Text>
    </CoachPage>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: K.white },
  active: { borderColor: K.indigo },
  oval: { width: '78%', height: '62%', borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.55)', alignItems: 'center', justifyContent: 'center' },
  cardText: { fontFamily: F.title, fontSize: 26, lineHeight: 34, color: K.ink },
  backs: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'center' },
  back: { width: 26, height: 38, borderRadius: 6, backgroundColor: K.indigo, borderWidth: 2, borderColor: K.lilac },
  table: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 22, paddingVertical: 10 },
  deck: { width: 70, height: 100, borderRadius: 12, backgroundColor: K.indigo, alignItems: 'center', justifyContent: 'center', gap: 2 },
  deckText: { fontFamily: F.bodySemi, fontSize: 15, color: K.white },
  dot: { width: 34, height: 34, borderRadius: 17, borderWidth: 3, borderColor: K.white },
  swatch: { flexGrow: 1, flexBasis: 120, minHeight: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
