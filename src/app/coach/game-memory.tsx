import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn, Notice } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { useLayout } from '../../lib/layout';
import { useStored } from '../../lib/store';
import { UNLOCK } from '../../coach/social';
import { useSteps } from '../../coach/steps';
import { K } from '../../coach/theme';
import { CoachPage, cs, Locked, Pill } from '../../coach/ui';

const FOODS = ['🥦', '🍓', '🥑', '🐟', '🥚', '🍎', '🥕', '🫐'];
const deal = () => {
  const a = [...FOODS, ...FOODS].map((f, i) => ({ id: i, f }));
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/** «ذاكرة الأكل الصحي»: turn over two cards and find the pairs. Opens at 4,000 steps. */
export default function GameMemory() {
  const { t } = useI18n();
  const L = useLayout();
  const { steps, ready } = useSteps();
  const [cards, setCards] = useState(deal);
  const [up, setUp] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [best, setBest] = useStored<number | null>('coachMemoryBest', null);
  const won = found.length === FOODS.length;

  useEffect(() => {
    if (up.length !== 2) return;
    const [a, b] = up.map(i => cards[i]);
    const id = setTimeout(() => {
      if (a.f === b.f) setFound(f => [...f, a.f]);
      setUp([]);
    }, a.f === b.f ? 350 : 800);
    return () => clearTimeout(id);
  }, [up, cards]);
  useEffect(() => { if (won && (best === null || moves < best)) setBest(moves); }, [won]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return null;
  if (steps < UNLOCK.memory) return <Locked need={UNLOCK.memory} steps={steps} title={t('ذاكرة الأكل الصحي', 'Healthy memory')} />;
  const cols = 4;
  const size = Math.min((Math.min(L.width, 520) - 48 - (cols - 1) * 8) / cols, 96);
  const flip = (i: number) => {
    if (up.length === 2 || up.includes(i) || found.includes(cards[i].f)) return;
    if (up.length === 1) setMoves(m => m + 1);
    setUp([...up, i]);
  };
  const reset = () => { setCards(deal()); setUp([]); setFound([]); setMoves(0); };

  return (
    <CoachPage title={t('ذاكرة الأكل الصحي', 'Healthy memory')} back="/coach/buddy">
      <View style={[cs.row, { justifyContent: 'center', flexWrap: 'wrap' }]}>
        <Pill text={t(`محاولات ${moves}`, `Moves ${moves}`)} bg={K.white} />
        <Pill text={t(`أزواج ${found.length}/${FOODS.length}`, `Pairs ${found.length}/${FOODS.length}`)} bg={K.lilac} />
        {best !== null ? <Pill text={t(`أحسن نتيجة ${best}`, `Best ${best}`)} bg={K.vanilla} /> : null}
      </View>
      <View style={[styles.grid, { width: cols * size + (cols - 1) * 8 }]}>
        {cards.map((c, i) => {
          const show = up.includes(i) || found.includes(c.f);
          return (
            <Pressable key={c.id} onPress={() => flip(i)} accessibilityRole="button" accessibilityLabel={show ? c.f : t(`ورقة ${i + 1} مقلوبة`, `Card ${i + 1}, face down`)}
              style={[styles.card, { width: size, height: size * 1.2 }, show ? styles.up : styles.down, found.includes(c.f) && { opacity: 0.55 }]}>
              <Text style={{ fontSize: size * 0.48 }}>{show ? c.f : '🌸'}</Text>
            </Pressable>
          );
        })}
      </View>
      {won ? <Notice tone="ok" title={t(`خلصتيها بـ ${moves} محاولة! 🎉`, `Done in ${moves} moves! 🎉`)} body={t('كل هالأكلات تفيد جسمج، حطي وحدة منها بوجباتج اليوم 💜', 'Every one of these foods is good for you; add one to your meals today 💜')} /> : null}
      <Btn kind={won ? 'primary' : 'soft'} color={K.indigo} label={t('لعبة جديدة', 'New game')} onPress={reset} />
    </CoachPage>
  );
}

const styles = StyleSheet.create({
  grid: { alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  card: { borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  down: { backgroundColor: '#B3A8CB', borderColor: '#FFFFFF' },
  up: { backgroundColor: '#FFFDFC', borderColor: '#E8D0D0' },
});
