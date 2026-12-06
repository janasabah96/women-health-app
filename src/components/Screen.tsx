import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/** Soft lavender background shared by every screen. */
export function Screen({ children }: { children: ReactNode }) {
  return (
    <View style={styles.root}>
      <LinearGradient colors={['#FCFBFE', '#F7F5FB', '#F4F1FA']} style={StyleSheet.absoluteFill} />
      <View style={styles.glowTop} />
      <View style={styles.glowBottom} />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {children}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden', backgroundColor: '#F7F5FB' },
  safe: { flex: 1 },
  glowTop: { position: 'absolute', top: -120, left: -120, width: 340, height: 340, borderRadius: 170, backgroundColor: '#FFFFFF', opacity: 0.8 },
  glowBottom: { position: 'absolute', bottom: -260, right: -200, width: 560, height: 560, borderRadius: 280, backgroundColor: '#E2D9F6', opacity: 0.75 },
});
