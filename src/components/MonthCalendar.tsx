import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { CalDay, CycleSettings, DayKind, monthGrid, monthName, weekdaysShort } from '../lib/cycle';
import { currentLang, tr } from '../lib/i18n';
import { TOUCH } from '../lib/layout';
import { C, F } from '../lib/theme';

export const DAY_STYLE: Record<DayKind, { bg: string; fg: string; border?: string; label: string; en: string }> = {
  period: { bg: '#E3A0B1', fg: '#FFFFFF', label: 'دورة مسجّلة', en: 'Logged period' },
  predicted: { bg: 'transparent', fg: '#7C69B5', border: '#E3A0B1', label: 'دورة متوقعة', en: 'Expected period' },
  fertile: { bg: '#DCD2F1', fg: '#5C4F86', label: 'فترة الخصوبة', en: 'Fertile window' },
  ovulation: { bg: '#8C6BC8', fg: '#FFFFFF', label: 'التبويض', en: 'Ovulation' },
  pms: { bg: '#F8D9CF', fg: '#7A3E1E', label: 'ما قبل الدورة', en: 'Before period (PMS)' },
  normal: { bg: 'transparent', fg: C.ink, label: '', en: '' },
};

interface Props {
  year: number;
  month: number;
  onMonth: (delta: number) => void;
  settings: CycleSettings | null;
  /** kinds to colour; others show plain */
  show?: Partial<Record<DayKind, boolean>>;
  /** pick mode: every past day is a button */
  selected?: string | null;
  onPick?: (key: string) => void;
  maxKey?: string; // last pickable day
  minKey?: string; // first pickable day
  /** pick mode: end of a selected range (start = selected) */
  selectedEnd?: string | null;
  /** days inside logged periods: always shown as a period */
  logged?: (key: string) => boolean;
  /** read-only calendar whose days can still be tapped (e.g. to log a period) */
  onDayPress?: (key: string) => void;
}

/** One month, weeks starting Saturday. Read-only, or a date picker when `onPick` is given. */
export function MonthCalendar({ year, month, onMonth, settings, show, selected, onPick, maxKey, minKey, selectedEnd, logged, onDayPress }: Props) {
  const days = monthGrid(settings, year, month);
  const rows: (CalDay | null)[][] = [];
  for (let i = 0; i < days.length; i += 7) rows.push(days.slice(i, i + 7));
  const cellH = onPick ? TOUCH.min : 40;

  return (
    <View>
      <View style={styles.head}>
        <NavBtn label={tr('الشهر السابق', 'Previous month')} path="M9 6l6 6-6 6" onPress={() => onMonth(-1)} />
        <Text style={styles.title} accessibilityRole="header">{monthName(month)} {year}</Text>
        <NavBtn label={tr('الشهر التالي', 'Next month')} path="M15 6l-6 6 6 6" onPress={() => onMonth(1)} />
      </View>
      <View style={styles.row}>
        {weekdaysShort().map(d => (
          <Text key={d} style={styles.wd} importantForAccessibility="no">{d}</Text>
        ))}
      </View>
      {rows.map((r, i) => (
        <View key={i} style={styles.row}>
          {r.map((c, j) => {
            if (!c) return <View key={j} style={[styles.cell, { height: cellH }]} />;
            const k0 = logged?.(c.key) ? 'period' : c.kind;
            const kind = k0 && (show?.[k0] ?? true) ? k0 : null;
            const st = kind ? DAY_STYLE[kind] : DAY_STYLE.normal;
            const isSel = selected === c.key || (!!selected && !!selectedEnd && c.key > selected && c.key <= selectedEnd);
            const disabled = !!onPick && ((!!maxKey && c.key > maxKey) || (!!minKey && c.key < minKey));
            const body = (
              <View
                style={[
                  styles.day,
                  { height: cellH - 4, backgroundColor: isSel ? C.plum : onPick ? (kind === 'period' ? '#FBDDE5' : 'transparent') : st.bg },
                  !onPick && st.border ? { borderWidth: 1.5, borderStyle: 'dashed', borderColor: st.border } : null,
                  c.isToday && styles.today,
                ]}>
                <Text
                  style={[
                    styles.num,
                    { color: isSel ? C.white : onPick ? (disabled ? '#C9C1CC' : C.ink) : st.fg },
                    c.isToday && { fontFamily: F.title },
                  ]}>
                  {c.n}
                </Text>
                {kind === 'ovulation' && !onPick ? <View style={styles.star} /> : null}
              </View>
            );
            if (!onPick && onDayPress) return (
              <Pressable key={j} onPress={() => onDayPress(c.key)} accessibilityRole="button" accessibilityLabel={`${c.n} ${monthName(month)}`} style={[styles.cell, { height: cellH }]}>
                {body}
              </Pressable>
            );
            if (!onPick) return <View key={j} style={[styles.cell, { height: cellH }]}>{body}</View>;
            return (
              <Pressable
                key={j}
                disabled={disabled}
                onPress={() => onPick(c.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSel, disabled }}
                accessibilityLabel={`${c.n} ${monthName(month)}`}
                style={[styles.cell, { height: cellH }]}>
                {body}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function NavBtn({ label, path, onPress }: { label: string; path: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={TOUCH.slop(40)} style={styles.nav}>
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={C.plum} strokeWidth={2.4} strokeLinecap="round" style={currentLang() === 'en' ? { transform: [{ scaleX: -1 }] } : undefined}>
        <Path d={path} />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  title: { fontFamily: F.bodySemi, fontSize: 16, color: C.ink },
  nav: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FBEFF1', alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row' },
  wd: { flex: 1, textAlign: 'center', fontFamily: F.body, fontSize: 11, color: C.muted, paddingBottom: 4 },
  cell: { flex: 1, minWidth: 0, padding: 2 },
  day: { borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  today: { borderWidth: 2, borderColor: C.ink },
  num: { fontFamily: F.bodyMedium, fontSize: 13 },
  star: { position: 'absolute', top: 4, left: 5, width: 5, height: 5, borderRadius: 3, backgroundColor: C.white },
});
