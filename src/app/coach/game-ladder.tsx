import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';
import { Btn, Dialog, P } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { useLayout } from '../../lib/layout';
import { useStored } from '../../lib/store';
import { cell, LADDERS, move, SNAKES, startRace, type Race } from '../../coach/games/ladder';
import { UNLOCK, type Buddy } from '../../coach/social';
import { useSteps } from '../../coach/steps';
import { CK } from '../../coach/store';
import { K } from '../../coach/theme';
import { CoachPage, cs, Locked, Pill } from '../../coach/ui';

const DICE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const roll = () => 1 + Math.floor(Math.random() * 6);

/** «حية ودرج» against her buddy (the computer rolls for the buddy for now). Opens at 10,000 steps. */
export default function GameLadder() {
  const { t } = useI18n();
  const L = useLayout();
  const { steps, ready } = useSteps();
  const [buddy] = useStored<Buddy | null>(CK.buddy, null);
  const [r, setR] = useState<Race>(startRace);
  const them = buddy?.name ?? t('مدربي', 'Coach');

  useEffect(() => {
    if (r.turn !== 1 || r.winner !== null) return;
    const id = setTimeout(() => setR(x => move(x, roll())), 1100);
    return () => clearTimeout(id);
  }, [r]);

  if (!ready) return null;
  if (steps < UNLOCK.ladder) return <Locked need={UNLOCK.ladder} steps={steps} title={t('حية ودرج', 'Snakes and ladders')} />;

  const size = Math.min(L.contentWidth(560), L.landscape ? L.height - 140 : 560);
  const c = size / 10;
  const center = (n: number) => { const { row, col } = cell(n); return [col * c + c / 2, row * c + c / 2] as const; };
  const piece = (n: number, who: 0 | 1) => {
    if (n === 0) return null;
    const [x, y] = center(n);
    return <Circle key={who} cx={x + (who ? c * 0.18 : -c * 0.18)} cy={y + c * 0.12} r={c * 0.22} fill={who ? K.butter : K.indigo} stroke={K.white} strokeWidth={2} />;
  };
  const l = r.last;
  const status = !l ? t('ارمي النرد وابدي 🎲', 'Roll the dice to start 🎲')
    : `${l.who === 0 ? t('انتِ', 'You') : them}: ${DICE[l.roll - 1]} ${l.roll} → ${l.to}${l.via === 'ladder' ? t(' صعدتي الدرج 🪜', ' up a ladder 🪜') : l.via === 'snake' ? t(' عضتها الحية 🐍', ' bitten by a snake 🐍') : ''}`;

  return (
    <CoachPage title={t('حية ودرج', 'Snakes and ladders')} back="/coach/buddy" width="content"
      overlay={r.winner !== null ? (
        <Dialog>
          <Text style={{ fontSize: 48, textAlign: 'center' }}>{r.winner === 0 ? '🏆' : '🐍'}</Text>
          <P bold center>{r.winner === 0 ? t('وصلتي ١٠٠! فزتي 🎉', 'You reached 100! You win 🎉') : t(`${them} وصلت أول! مرة ثانية؟`, `${them} got there first! Again?`)}</P>
          <Btn label={t('مرة ثانية', 'Play again')} color={K.indigo} onPress={() => setR(startRace())} />
        </Dialog>
      ) : null}>
      <View style={[cs.row, { flexWrap: 'wrap' }]}>
        <Pill text={`${t('انتِ', 'You')}: ${r.pos[0]}`} bg={K.lilac} />
        <Pill text={`${them}: ${r.pos[1]}`} bg={K.vanilla} />
      </View>
      <View style={{ alignSelf: 'center', direction: 'ltr' }} accessibilityLabel={t(`انتِ بالمربع ${r.pos[0]} و${them} بالمربع ${r.pos[1]}`, `You are on ${r.pos[0]} and ${them} on ${r.pos[1]}`)}>
        <Svg width={size} height={size}>
          {Array.from({ length: 100 }, (_, i) => {
            const n = i + 1;
            const { row, col } = cell(n);
            return (
              <Rect key={n} x={col * c} y={row * c} width={c} height={c} fill={(row + col) % 2 ? K.vanilla : K.lilacSoft} />
            );
          })}
          {Array.from({ length: 100 }, (_, i) => {
            const n = i + 1;
            const { row, col } = cell(n);
            return <SvgText key={'t' + n} x={col * c + 3} y={row * c + c * 0.28} fontSize={c * 0.24} fill={K.muted}>{n}</SvgText>;
          })}
          {Object.entries(LADDERS).map(([a, b]) => {
            const [x1, y1] = center(+a), [x2, y2] = center(+b);
            const dx = (y2 - y1), dy = -(x2 - x1), len = Math.hypot(dx, dy) || 1, o = c * 0.14;
            const ox = (dx / len) * o, oy = (dy / len) * o;
            const rungs = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / (c * 0.45)));
            return (
              <Path key={'l' + a} stroke="#8D6E3F" strokeWidth={3} strokeLinecap="round" fill="none"
                d={`M${x1 + ox} ${y1 + oy}L${x2 + ox} ${y2 + oy}M${x1 - ox} ${y1 - oy}L${x2 - ox} ${y2 - oy}` + Array.from({ length: rungs }, (_, k) => {
                  const f = (k + 0.5) / rungs, x = x1 + (x2 - x1) * f, y = y1 + (y2 - y1) * f;
                  return `M${x + ox} ${y + oy}L${x - ox} ${y - oy}`;
                }).join('')} />
            );
          })}
          {Object.entries(SNAKES).map(([a, b]) => {
            const [x1, y1] = center(+a), [x2, y2] = center(+b);
            const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, bend = c * 0.9;
            return (
              <Path key={'s' + a} d={`M${x1} ${y1} Q${mx + bend} ${my - bend / 2} ${mx} ${my} T${x2} ${y2}`} stroke="#5E9C7A" strokeWidth={c * 0.16} strokeLinecap="round" fill="none" opacity={0.85} />
            );
          })}
          {Object.keys(SNAKES).map(a => { const [x, y] = center(+a); return <Circle key={'h' + a} cx={x} cy={y} r={c * 0.13} fill="#3F7A5A" />; })}
          {piece(r.pos[1], 1)}
          {piece(r.pos[0], 0)}
        </Svg>
      </View>
      <Text style={[cs.p, { textAlign: 'center' }]}>{status}</Text>
      <Btn label={r.turn === 0 ? t(`ارمي النرد ${DICE[5]}`, `Roll the dice ${DICE[5]}`) : t(`دور ${them}…`, `${them}’s turn…`)} color={K.indigo} disabled={r.turn !== 0 || r.winner !== null} onPress={() => setR(move(r, roll()))} />
      <Text style={[cs.small, { textAlign: 'center' }]}>{t('الدرج يصعدج والحية تنزلج. الستة تنطيج رمية ثانية، ولازم توصلين ١٠٠ بالضبط.', 'Ladders take you up, snakes bring you down. A six gives another roll; you must land on 100 exactly.')}</Text>
    </CoachPage>
  );
}
