import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Btn, Dialog, P } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { useLayout } from '../../lib/layout';
import { useStored } from '../../lib/store';
import { DiceFace, LadderBoard } from '../../coach/games/LadderBoard';
import { move, startRace, type Race } from '../../coach/games/ladder';
import { UNLOCK, type Buddy } from '../../coach/social';
import { useSteps } from '../../coach/steps';
import { CK } from '../../coach/store';
import { K } from '../../coach/theme';
import { CoachPage, cs, Locked, Pill } from '../../coach/ui';

const roll = () => 1 + Math.floor(Math.random() * 6);

/** «حية ودرج» against her buddy (the computer rolls for the buddy for now). Opens at 10,000 steps. */
export default function GameLadder() {
  const { t } = useI18n();
  const L = useLayout();
  const { steps, ready } = useSteps();
  const [buddy] = useStored<Buddy | null>(CK.buddy, null);
  const [r, setR] = useState<Race>(startRace);
  const [face, setFace] = useState(6);
  const [rolling, setRolling] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const them = buddy?.name ?? t('مدربي', 'Coach');

  // the dice tumbles for a moment before it settles
  const throwDice = () => {
    if (rolling) return;
    setRolling(true);
    let k = 0;
    timer.current = setInterval(() => {
      setFace(roll());
      if (++k >= 8) {
        if (timer.current) clearInterval(timer.current);
        const v = roll();
        setFace(v);
        setRolling(false);
        setR(x => move(x, v));
      }
    }, 70);
  };
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  useEffect(() => {
    if (r.turn !== 1 || r.winner !== null || rolling) return;
    const id = setTimeout(throwDice, 900);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r, rolling]);

  if (!ready) return null;
  if (steps < UNLOCK.ladder) return <Locked need={UNLOCK.ladder} steps={steps} title={t('حية ودرج', 'Snakes and ladders')} />;

  const size = Math.min(L.contentWidth(600), L.landscape ? L.height - 120 : 600);
  const l = r.last;
  const status = !l ? t('ارمي النرد وابدي 🎲', 'Roll the dice to start 🎲')
    : `${l.who === 0 ? t('انتِ', 'You') : them}: ${l.roll} → ${l.to}${l.via === 'ladder' ? t(' صعدتي الدرج 🪜', ' up a ladder 🪜') : l.via === 'snake' ? t(' عضتها الحية 🐍', ' bitten by a snake 🐍') : ''}`;
  const myTurn = r.turn === 0 && r.winner === null && !rolling;

  const controls = (
    <View style={{ gap: 10, alignItems: 'center', flex: L.landscape ? 1 : undefined, minWidth: 0 }}>
      <View style={[cs.row, { flexWrap: 'wrap', justifyContent: 'center' }]}>
        <Pill text={`🟣 ${t('انتِ', 'You')}: ${r.pos[0]}`} bg={K.lilac} />
        <Pill text={`🌸 ${them}: ${r.pos[1]}`} bg={K.vanilla} />
      </View>
      <Pressable onPress={throwDice} disabled={!myTurn} accessibilityRole="button" accessibilityLabel={t('ارمي النرد', 'Roll the dice')} style={{ opacity: myTurn || rolling ? 1 : 0.6, transform: [{ rotate: rolling ? `${face * 23}deg` : '0deg' }] }}>
        <DiceFace n={face} size={64} />
      </Pressable>
      <Text style={[cs.p, { textAlign: 'center' }]}>{status}</Text>
      <Btn label={myTurn ? t('ارمي النرد 🎲', 'Roll the dice 🎲') : rolling ? t('النرد يدور…', 'Rolling…') : t(`دور ${them}…`, `${them}’s turn…`)} color={K.indigo} disabled={!myTurn} onPress={throwDice} style={{ alignSelf: 'stretch' }} />
      <Text style={[cs.small, { textAlign: 'center' }]}>{t('الدرج يصعدج والحية تنزلج. الستة تنطيج رمية ثانية، ولازم توصلين ١٠٠ بالضبط.', 'Ladders take you up, snakes bring you down. A six gives another roll; you must land on 100 exactly.')}</Text>
    </View>
  );

  return (
    <CoachPage title={t('حية ودرج', 'Snakes and ladders')} back="/coach/buddy" width={L.landscape ? 'wide' : 'content'}
      overlay={r.winner !== null ? (
        <Dialog>
          <Text style={{ fontSize: 48, textAlign: 'center' }}>{r.winner === 0 ? '🏆' : '🐍'}</Text>
          <P bold center>{r.winner === 0 ? t('وصلتي ١٠٠! فزتي 🎉', 'You reached 100! You win 🎉') : t(`${them} وصلت أول! مرة ثانية؟`, `${them} got there first! Again?`)}</P>
          <Btn label={t('مرة ثانية', 'Play again')} color={K.indigo} onPress={() => { setR(startRace()); setFace(6); }} />
        </Dialog>
      ) : null}>
      <View style={L.landscape ? { flexDirection: 'row', gap: 16, alignItems: 'center' } : { gap: 12 }}>
        <View style={{ alignSelf: 'center', direction: 'ltr' }} accessibilityLabel={t(`انتِ بالمربع ${r.pos[0]} و${them} بالمربع ${r.pos[1]}`, `You are on ${r.pos[0]} and ${them} on ${r.pos[1]}`)}>
          <LadderBoard size={size} pos={r.pos} labels={[t('أ', 'Y'), them.slice(0, 1)]} />
        </View>
        {controls}
      </View>
    </CoachPage>
  );
}
