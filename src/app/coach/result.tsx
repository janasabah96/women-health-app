import { Redirect, router } from 'expo-router';
import { Btn } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { ResultView } from '../../coach/ResultView';
import { today, useCoach } from '../../coach/store';
import { K } from '../../coach/theme';
import { CoachPage } from '../../coach/ui';

/** Right after her information: the numbers, the diet advice and her choice, then the month's plan. */
export default function CoachResult() {
  const { t } = useI18n();
  const { profile, setProfile, targets, loaded } = useCoach();
  if (!loaded) return null;
  if (!profile || !targets) return <Redirect href="/coach" />;
  return (
    <CoachPage title={profile.name ? t(`نتيجتج يا ${profile.name}`, `Your results, ${profile.name}`) : t('نتيجتج', 'Your results')} back="/coach/info" width="content">
      <ResultView
        profile={profile}
        targets={targets}
        onDiet={d => setProfile({ ...profile, diet: d })}
        footer={<Btn label={t('سوّيلي خطتي للشهر 💪', 'Make my month’s plan 💪')} color={K.indigo} onPress={() => { setProfile({ ...profile, diet: targets.diet, start: profile.start || today() }); router.replace('/coach/plan'); }} />}
      />
    </CoachPage>
  );
}
