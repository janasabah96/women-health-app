import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { useLayout } from '../../lib/layout';
import { useStored } from '../../lib/store';
import { F } from '../../lib/theme';
import { aiMove, winner, type Cell } from '../../coach/games/xo';
import { UNLOCK, type Buddy } from '../../coach/social';
import { useSteps } from '../../coach/steps';
import { CK } from '../../coach/store';
import { K } from '../../coach/theme';
import { CoachPage, cs, Locked, Pill } from '../../coach/ui';

/** «إكس أو» against her buddy (the computer plays for now). Opens at 2,000 steps. */
export default function GameXO() {
  const { t } = useI18n();
  const L = useLayout();
  const { steps, ready } = useSteps();
  const [buddy] = useStored<Buddy | null>(CK.buddy, null);
  const [b, setB] = useState<Cell[]>(Array(9).fill(null));
  const [score, setScore] = useState({ me: 0, them: 0 });
  const [first, setFirst] = useState<'x' | 'o'>('x');
  const w = winner(b);
  const turn: 'x' | 'o' = b.filter(Boolean).length % 2 === 0 ? first : first === 'x' ? 'o' : 'x';
  const them = buddy?.name ?? t('مدربي', 'Coach');

  useEffect(() => {
    if (w || turn !== 'o') return;
    const id = setTimeout(() => setB(x => { const n = x.slice(); n[aiMove(x)] = 'o'; return n; }), 600);
    return () => clearTimeout(id);
  }, [b, w, turn]);
  useEffect(() => {
    if (w && w !== 'draw') setScore(s => (w.who === 'x' ? { ...s, me: s.me + 1 } : { ...s, them: s.them + 1 }));
  }, [w]);

  if (!ready) return null;
  if (steps < UNLOCK.xo) return <Locked need={UNLOCK.xo} steps={steps} title={t('إكس أو', 'XO')} />;
  const size = Math.min(L.width - 48, 330);
  const cell = Math.floor((size - 3) / 3); // the board has a 1.5 px border on each side
  const again = () => { setFirst(first === 'x' ? 'o' : 'x'); setB(Array(9).fill(null)); };
  const status = w === 'draw' ? t('تعادل 🤝', 'A draw 🤝') : w ? (w.who === 'x' ? t('فزتي! 🎉', 'You won! 🎉') : t(`فازت ${them} 😅`, `${them} won 😅`)) : turn === 'x' ? t('دورج ✖', 'Your turn ✖') : t(`دور ${them}…`, `${them}’s turn…`);

  return (
    <CoachPage title={t('إكس أو', 'XO')} back="/coach/buddy">
      <View style={[cs.row, { justifyContent: 'center', flexWrap: 'wrap' }]}>
        <Pill text={t(`انتِ ${score.me}`, `You ${score.me}`)} bg={K.lilac} />
        <Pill text={`${them} ${score.them}`} bg={K.vanilla} />
      </View>
      <Text style={[cs.h, { textAlign: 'center' }]} accessibilityLiveRegion="polite">{status}</Text>
      <View style={[styles.board, { width: size, height: size }]}>
        {b.map((c, i) => {
          const on = w && w !== 'draw' && w.line.includes(i);
          return (
            <Pressable key={i} disabled={!!c || !!w || turn !== 'x'} onPress={() => setB(x => { const n = x.slice(); n[i] = 'x'; return n; })}
              accessibilityRole="button" accessibilityLabel={c ? (c === 'x' ? t('إكس', 'X') : t('أو', 'O')) : t(`مربع ${i + 1} فارغ`, `Square ${i + 1}, empty`)}
              style={[styles.cell, { width: cell, height: cell }, on && { backgroundColor: 'rgba(198,175,198,0.45)' }]}>
              {c ? <Text style={[styles.mark, { fontSize: cell * 0.55, color: c === 'x' ? K.indigo : '#D48A9C' }]}>{c === 'x' ? '✖' : '◯'}</Text> : null}
            </Pressable>
          );
        })}
      </View>
      {w ? <Btn label={t('جولة ثانية', 'Play again')} color={K.indigo} onPress={again} /> : null}
      <Text style={[cs.small, { textAlign: 'center' }]}>{t('ثلاث علامات بصف وحد (عرض، طول أو مايل) تفوز.', 'Three in a row (across, down or diagonal) wins.')}</Text>
    </CoachPage>
  );
}

const styles = StyleSheet.create({
  board: { alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', borderRadius: 24, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.75)', borderWidth: 1.5, borderColor: '#FFFFFF' },
  cell: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(156,147,181,0.35)' },
  mark: { fontFamily: F.title },
});
