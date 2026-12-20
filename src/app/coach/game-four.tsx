import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { useLayout } from '../../lib/layout';
import { useStored } from '../../lib/store';
import { aiColumn, canDrop, COLS, drop, empty, full, ROWS, winLine, type Board } from '../../coach/games/four';
import { UNLOCK, type Buddy } from '../../coach/social';
import { useSteps } from '../../coach/steps';
import { CK } from '../../coach/store';
import { K } from '../../coach/theme';
import { CoachPage, cs, Locked, Pill } from '../../coach/ui';

/** «أربعة بصف»: drop discs, four in a row wins. Opens at 6,000 steps. */
export default function GameFour() {
  const { t } = useI18n();
  const L = useLayout();
  const { steps, ready } = useSteps();
  const [buddy] = useStored<Buddy | null>(CK.buddy, null);
  const [b, setB] = useState<Board>(empty);
  const [turn, setTurn] = useState<1 | 2>(1);
  const w = winLine(b);
  const over = !!w || full(b);
  const them = buddy?.name ?? t('مدربي', 'Coach');

  useEffect(() => {
    if (over || turn !== 2) return;
    const id = setTimeout(() => { setB(x => drop(x, aiColumn(x), 2)); setTurn(1); }, 650);
    return () => clearTimeout(id);
  }, [turn, over]);

  if (!ready) return null;
  if (steps < UNLOCK.four) return <Locked need={UNLOCK.four} steps={steps} title={t('أربعة بصف', 'Four in a row')} />;
  const cell = Math.min((Math.min(L.width, 560) - 56) / COLS, 62);
  const play = (c: number) => { if (over || turn !== 1 || !canDrop(b, c)) return; setB(drop(b, c, 1)); setTurn(2); };
  const isWin = (c: number, r: number) => !!w?.cells.some(([cc, rr]) => cc === c && rr === r);
  const status = w ? (w.who === 1 ? t('فزتي! 🎉', 'You won! 🎉') : t(`فازت ${them} 😅`, `${them} won 😅`)) : full(b) ? t('تعادل 🤝', 'A draw 🤝') : turn === 1 ? t('دورج: اختاري عمود', 'Your turn: pick a column') : t(`دور ${them}…`, `${them}’s turn…`);

  return (
    <CoachPage title={t('أربعة بصف', 'Four in a row')} back="/coach/buddy">
      <View style={[cs.row, { justifyContent: 'center', flexWrap: 'wrap' }]}>
        <Pill text={t('انتِ 🟣', 'You 🟣')} bg={K.lilac} />
        <Pill text={`${them} 🌸`} bg={K.vanilla} />
      </View>
      <Text style={[cs.h, { textAlign: 'center' }]} accessibilityLiveRegion="polite">{status}</Text>
      <View style={[styles.board, { padding: 6 }]}>
        {Array.from({ length: COLS }, (_, c) => (
          <Pressable key={c} onPress={() => play(c)} disabled={over || turn !== 1 || !canDrop(b, c)} accessibilityRole="button" accessibilityLabel={t(`عمود ${c + 1}`, `Column ${c + 1}`)} style={{ flexDirection: 'column-reverse' }}>
            {Array.from({ length: ROWS }, (_, r) => {
              const d = b[c][r];
              return (
                <View key={r} style={{ width: cell, height: cell, padding: 4 }}>
                  <View style={[styles.hole, d === 1 && styles.me, d === 2 && styles.them, isWin(c, r) && styles.win]} />
                </View>
              );
            })}
          </Pressable>
        ))}
      </View>
      {over ? <Btn label={t('جولة ثانية', 'Play again')} color={K.indigo} onPress={() => { setB(empty()); setTurn(Math.random() < 0.5 ? 1 : 2); }} /> : null}
      <Text style={[cs.small, { textAlign: 'center' }]}>{t('أول وحدة تصف أربع أقراص (عرض، طول أو مايل) تفوز.', 'First to line up four discs (across, down or diagonal) wins.')}</Text>
    </CoachPage>
  );
}

const styles = StyleSheet.create({
  board: { alignSelf: 'center', flexDirection: 'row', borderRadius: 22, backgroundColor: '#9C93B5', borderWidth: 2, borderColor: '#B3A8CB' },
  hole: { flex: 1, borderRadius: 999, backgroundColor: '#F0E7E5' },
  me: { backgroundColor: '#746A8F', borderWidth: 3, borderColor: '#8E84A8' },
  them: { backgroundColor: '#E7B8BE', borderWidth: 3, borderColor: '#F2CFD4' },
  win: { borderColor: '#FFFFFF', borderWidth: 4 },
});
