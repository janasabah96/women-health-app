import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn, Dialog, P } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { useLayout } from '../../lib/layout';
import { useStored } from '../../lib/store';
import { F } from '../../lib/theme';
import { aiMove, canPlay, COLORS, draw, pass, play, start, top, type Card, type Color, type Game } from '../../coach/games/cards';
import { UNLOCK, type Buddy } from '../../coach/social';
import { useSteps } from '../../coach/steps';
import { CK } from '../../coach/store';
import { K } from '../../coach/theme';
import { CoachPage, cs, Locked, Pill } from '../../coach/ui';

// the four classic card-game colours, bright and saturated like printed cards
const TONE: Record<Color, string> = { red: '#E2231A', yellow: '#F6C700', green: '#2FA23A', blue: '#1260C8' };

function Face({ c, w = 64, active }: { c: Card; w?: number; active?: boolean }) {
  const label = c.kind === 'num' ? String(c.n) : c.kind === 'skip' ? '⊘' : c.kind === 'plus2' ? '+2' : c.kind === 'wild' ? '★' : '+4';
  const wild = c.color === 'wild';
  const tone = wild ? '#1B1B1F' : TONE[c.color as Color];
  const h = w * 1.5;
  return (
    <View style={[styles.card, { width: w, height: h, borderRadius: w * 0.14, padding: w * 0.07 }, active && styles.active]}>
      <View style={[styles.inner, { backgroundColor: tone, borderRadius: w * 0.12 }]}>
        <View style={[styles.oval, { width: w * 0.78, height: h * 0.62 }]}>
          {wild ? (
            <View style={StyleSheet.absoluteFill}>
              <View style={[styles.q, { top: 0, left: 0, backgroundColor: TONE.red }]} />
              <View style={[styles.q, { top: 0, right: 0, backgroundColor: TONE.blue }]} />
              <View style={[styles.q, { bottom: 0, left: 0, backgroundColor: TONE.yellow }]} />
              <View style={[styles.q, { bottom: 0, right: 0, backgroundColor: TONE.green }]} />
            </View>
          ) : null}
        </View>
        <Text style={[styles.big, { fontSize: w * (label.length > 1 ? 0.42 : 0.56), lineHeight: w * 0.66, color: wild ? K.white : tone }, styles.outline]}>{label}</Text>
        <Text style={[styles.corner, { top: 3, left: 5, fontSize: w * 0.19 }]}>{label}</Text>
        <Text style={[styles.corner, { bottom: 3, right: 5, fontSize: w * 0.19, transform: [{ rotate: '180deg' }] }]}>{label}</Text>
        <View pointerEvents="none" style={[styles.gloss, { width: w * 1.4, height: h * 0.35 }]} />
      </View>
    </View>
  );
}

/** the back of a card: a small four-colour diamond on black (our own design, no brand mark) */
function Gem({ size = 14 }: { size?: number }) {
  return (
    <View style={[styles.backGem, { width: size, height: size }]}>
      {(['red', 'blue', 'yellow', 'green'] as Color[]).map(c => <View key={c} style={{ width: size / 2, height: size / 2, backgroundColor: TONE[c] }} />)}
    </View>
  );
}

/** her hand spread like a fan; the cards she can play lift up */
function Fan({ cards, width, render }: { cards: Card[]; width: number; render: (c: Card, i: number, lift: number, angle: number) => ReactNode }) {
  const n = cards.length;
  const w = 62;
  const step = n > 1 ? Math.min(w * 0.82, (width - w - 8) / (n - 1)) : 0;
  const mid = (n - 1) / 2;
  return (
    <View style={{ height: w * 1.5 + 30, width: Math.min(width, step * (n - 1) + w), alignSelf: 'center' }}>
      {cards.map((c, i) => {
        const d = i - mid;
        const angle = Math.max(-28, Math.min(28, d * (n > 10 ? 3 : 5)));
        const drop = Math.min(26, d * d * (n > 10 ? 0.35 : 1.1));
        return <View key={c.id} style={{ position: 'absolute', left: i * step, top: 10 + drop }}>{render(c, i, drop, angle)}</View>;
      })}
    </View>
  );
}

/** «لعبة الألوان» against her buddy (the computer plays the buddy's hand for now). Opens at 5,000 steps. */
export default function GameCards() {
  const { t } = useI18n();
  const { steps, ready } = useSteps();
  const L = useLayout();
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
  const cname: Record<Color, string> = { red: t('أحمر', 'Red'), yellow: t('أصفر', 'Yellow'), green: t('أخضر', 'Green'), blue: t('أزرق', 'Blue') };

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
        {g.hands[1].slice(0, 12).map((c, i, all) => <View key={c.id} style={[styles.back, { transform: [{ rotate: `${(i - (all.length - 1) / 2) * 4}deg` }], marginHorizontal: -5 }]}><View style={styles.backIn}><Gem /></View></View>)}
      </View>

      <View style={styles.table}>
        <Pressable onPress={() => setG(draw(g, 0))} disabled={g.turn !== 0 || g.drew} accessibilityRole="button" accessibilityLabel={t('اسحبي ورقة', 'Draw a card')} style={[styles.deck, (g.turn !== 0 || g.drew) && { opacity: 0.5 }]}>
          <Gem size={30} />
          <Text style={styles.deckText}>{t('اسحبي', 'Draw')}</Text>
          <Text style={[cs.small, { color: K.lilacSoft }]}>{g.deck.length}</Text>
        </Pressable>
        <Face c={top(g)} w={76} />
        <View style={{ gap: 4, alignItems: 'center' }}>
          <View style={[styles.dot, { backgroundColor: TONE[g.color] }]} />
          <Text style={cs.small}>{cname[g.color]}</Text>
        </View>
      </View>
      <Text style={[cs.p, { textAlign: 'center' }]}>{g.turn === 0 && g.last?.who === 1 ? `${lastText()} · ${t('دورج', 'your turn')}` : lastText()}</Text>
      {g.drew && g.turn === 0 ? <Btn kind="ghost" label={t('مرري الدور', 'Pass')} onPress={() => setG(pass(g, 0))} /> : null}

      <Text style={cs.h}>{t(`ورقاتج (${g.hands[0].length})`, `Your cards (${g.hands[0].length})`)}</Text>
      <Fan cards={g.hands[0]} width={Math.min(L.width - 32, 640)} render={(c, _i, _d, angle) => {
        const ok = g.turn === 0 && canPlay(g, c);
        return (
          <Pressable onPress={() => tap(c)} disabled={!ok} accessibilityRole="button" accessibilityState={{ disabled: !ok }}
            accessibilityLabel={`${c.color === 'wild' ? t('جوكر', 'Wild') : cname[c.color as Color]} ${c.kind === 'num' ? c.n : c.kind}`}
            style={{ transform: [{ rotate: `${angle}deg` }, { translateY: ok ? -14 : 0 }], opacity: g.turn === 0 && !ok ? 0.6 : 1 }}>
            <Face c={c} w={62} active={ok} />
          </Pressable>
        );
      }} />
      <Text style={[cs.small, { textAlign: 'center' }]}>{t('⊘ تمنع دور رفيقتج · +2 و+4 تسحبها أوراق · ★ تختارين اللون', '⊘ skips your buddy · +2 and +4 make her draw · ★ lets you pick the colour')}</Text>
    </CoachPage>
  );
}

const styles = StyleSheet.create({
  card: { padding: 3, backgroundColor: '#FFFDFC', shadowColor: '#3F3650', shadowOpacity: 0.22, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  active: { borderWidth: 2, borderColor: '#FFE9A8' },
  inner: { flex: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  oval: { position: 'absolute', borderRadius: 999, backgroundColor: '#FFFDFC', transform: [{ rotate: '-28deg' }], overflow: 'hidden' },
  q: { position: 'absolute', width: '50%', height: '50%' },
  big: { fontFamily: F.title, textAlign: 'center' },
  outline: { fontStyle: 'italic', textShadowColor: '#1B1B1F', textShadowRadius: 1.5, textShadowOffset: { width: 1.5, height: 1.5 } },
  corner: { position: 'absolute', fontFamily: F.title, fontStyle: 'italic', color: '#FFFFFF', lineHeight: undefined, textShadowColor: '#1B1B1F', textShadowRadius: 1, textShadowOffset: { width: 1, height: 1 } },
  gloss: { position: 'absolute', top: -10, left: -20, backgroundColor: 'rgba(255,255,255,0.16)', transform: [{ rotate: '-28deg' }] },
  backs: { flexDirection: 'row', justifyContent: 'center', paddingHorizontal: 8 },
  back: { width: 30, height: 44, borderRadius: 6, backgroundColor: '#FFFFFF', padding: 2, shadowColor: '#1B1B1F', shadowOpacity: 0.25, shadowRadius: 3, elevation: 2 },
  backIn: { flex: 1, borderRadius: 4, backgroundColor: '#1B1B1F', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  backGem: { width: 14, height: 14, transform: [{ rotate: '45deg' }], flexDirection: 'row', flexWrap: 'wrap', overflow: 'hidden', borderRadius: 2 },
  backQ: { width: 7, height: 7 },
  table: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 22, paddingVertical: 10 },
  deck: { width: 76, height: 114, borderRadius: 12, backgroundColor: '#1B1B1F', borderWidth: 3, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', gap: 4 },
  deckText: { fontFamily: F.bodySemi, fontSize: 15, color: K.white },
  dot: { width: 34, height: 34, borderRadius: 17, borderWidth: 3, borderColor: K.white },
  swatch: { flexGrow: 1, flexBasis: 120, minHeight: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
