import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn, Notice } from '../../components/ui';
import { say } from '../../lib/gender';
import { useI18n } from '../../lib/i18n';
import { round, type Q } from '../../coach/games/quiz';
import { UNLOCK } from '../../coach/social';
import { useSteps } from '../../coach/steps';
import { K } from '../../coach/theme';
import { CoachPage, cs, Locked, Pill } from '../../coach/ui';

const N = 5;

/** «تحدي الصحة»: five quick questions on food, water, sleep and exercise. Opens at 8,000 steps. */
export default function GameQuiz() {
  const { t, lang } = useI18n();
  const { steps, ready } = useSteps();
  const [qs, setQs] = useState<Q[]>(() => round(N));
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [right, setRight] = useState(0);

  if (!ready) return null;
  if (steps < UNLOCK.quiz) return <Locked need={UNLOCK.quiz} steps={steps} title={t('تحدي الصحة', 'Health quiz')} />;
  const done = i >= qs.length;
  const q = qs[Math.min(i, qs.length - 1)];
  const answer = (k: number) => { if (pick !== null) return; setPick(k); if (k === q.answer) setRight(r => r + 1); };
  const next = () => { setPick(null); setI(i + 1); };

  return (
    <CoachPage title={t('تحدي الصحة', 'Health quiz')} back="/coach/buddy">
      <View style={[cs.row, { justifyContent: 'center', flexWrap: 'wrap' }]}>
        <Pill text={t(`سؤال ${Math.min(i + 1, N)} من ${N}`, `Question ${Math.min(i + 1, N)} of ${N}`)} bg={K.white} />
        <Pill text={t(`صح ${right}`, `Correct ${right}`)} bg={K.lilac} />
      </View>
      {done ? (
        <View style={[cs.card, { alignItems: 'center' }]}>
          <Text style={{ fontSize: 48 }}>{right === N ? '🏆' : right >= 3 ? '🌟' : '💪'}</Text>
          <Text style={[cs.h, { textAlign: 'center' }]}>{t(`جاوبتي ${right} من ${N} صح`, `You got ${right} of ${N} right`)}</Text>
          <Btn label={t('أسئلة جديدة', 'New questions')} color={K.indigo} onPress={() => { setQs(round(N)); setI(0); setRight(0); setPick(null); }} style={{ alignSelf: 'stretch' }} />
        </View>
      ) : (
        <View style={cs.card}>
          <Text style={[cs.h, { fontSize: 17, lineHeight: 28 }]}>{say(q.q, lang)}</Text>
          {q.options.map((o, k) => {
            const isRight = pick !== null && k === q.answer;
            const isWrong = pick === k && k !== q.answer;
            return (
              <Pressable key={k} onPress={() => answer(k)} accessibilityRole="button" accessibilityState={{ selected: pick === k }}
                style={[styles.opt, isRight && { backgroundColor: '#DCEBD9', borderColor: K.ok }, isWrong && { backgroundColor: '#F6DADA', borderColor: '#D48A9C' }]}>
                <Text style={cs.p}>{isRight ? '✅ ' : isWrong ? '❌ ' : ''}{say(o, lang)}</Text>
              </Pressable>
            );
          })}
          {pick !== null ? <Notice tone={pick === q.answer ? 'ok' : 'note'} title={pick === q.answer ? t('صح! 👏', 'Correct! 👏') : t('مو هاي', 'Not quite')} body={say(q.why, lang)} /> : null}
          {pick !== null ? <Btn label={i + 1 < N ? t('السؤال الجاي', 'Next question') : t('النتيجة', 'See result')} color={K.indigo} onPress={next} /> : null}
        </View>
      )}
    </CoachPage>
  );
}

const styles = StyleSheet.create({
  opt: { minHeight: 48, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16, borderWidth: 1.5, borderColor: 'rgba(156,147,181,0.4)', backgroundColor: 'rgba(255,255,255,0.8)', justifyContent: 'center' },
});
