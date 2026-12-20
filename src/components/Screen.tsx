import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MAX_WIDTH } from '../lib/layout';
import { PearlBackdrop } from './Pearl';

/**
 * Pearly blush background shared by every screen.
 * - Safe areas on all four edges: notch / Dynamic Island, home indicator, Android navigation bar,
 *   and the side insets of a notched phone in landscape.
 * - Content is centred and capped at `maxWidth` so phones fill the screen and tablets get a
 *   comfortable column instead of stretched lines (pass `maxWidth="wide"` for grids and dashboards).
 */
export function Screen({ children, maxWidth = 'reading', bg }: { children: ReactNode; maxWidth?: keyof typeof MAX_WIDTH; bg?: readonly [string, string, ...string[]] }) {
  return (
    <View style={styles.root}>
      <PearlBackdrop base={bg} />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
        <View style={[styles.column, { maxWidth: MAX_WIDTH[maxWidth] }]}>{children}</View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden', backgroundColor: '#F0E7E5' },
  safe: { flex: 1, alignItems: 'center' },
  column: { flex: 1, width: '100%' },
});
