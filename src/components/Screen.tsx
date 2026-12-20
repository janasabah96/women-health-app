import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MAX_WIDTH, useLayout } from '../lib/layout';

/**
 * Soft blush background shared by every screen.
 * - Safe areas on all four edges: notch / Dynamic Island, home indicator, Android navigation bar,
 *   and the side insets of a notched phone in landscape.
 * - Content is centred and capped at `maxWidth` so phones fill the screen and tablets get a
 *   comfortable column instead of stretched lines (pass `maxWidth="wide"` for grids and dashboards).
 */
export function Screen({ children, maxWidth = 'reading', bg }: { children: ReactNode; maxWidth?: keyof typeof MAX_WIDTH; bg?: readonly [string, string, ...string[]] }) {
  const { width } = useLayout();
  return (
    <View style={styles.root}>
      <LinearGradient colors={bg ?? ['#F7F1F0', '#F0E7E5', '#EEDBD8']} style={StyleSheet.absoluteFill} />
      {bg ? null : (
        <>
          <View style={[styles.glowTop, { width: width * 0.9, height: width * 0.9, borderRadius: width * 0.45 }]} />
          <View style={[styles.glowBottom, { width: width * 1.4, height: width * 1.4, borderRadius: width * 0.7 }]} />
        </>
      )}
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
  glowTop: { position: 'absolute', top: -120, left: -120, backgroundColor: '#FFFFFF', opacity: 0.8 },
  glowBottom: { position: 'absolute', bottom: '-30%', right: '-45%', backgroundColor: '#C6AFC6', opacity: 0.35 },
});
