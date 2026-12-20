import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text } from 'react-native';
import { C, F, shadow } from '../lib/theme';

export function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.wrap, pressed && { transform: [{ scale: 0.98 }] }]}>
      <LinearGradient colors={['#B3A8CB', '#8E84A8', '#6A6086']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.btn}>
        <Text style={styles.label}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 27, ...shadow('#746A8F', 0.3, 20, 8) },
  btn: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  label: { color: C.white, fontFamily: F.bodySemi, fontSize: 17 },
});
