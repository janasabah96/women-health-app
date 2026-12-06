import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

const PETALS = ['#F0BCC8', '#F4C7B8', '#D3C6EE', '#F0BCC8', '#F4C7B8', '#D3C6EE'];

/** The floating flower with a beating heart from the language screen. */
export function Flower({ size = 150 }: { size?: number }) {
  const float = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [float]);
  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });
  return (
    <Animated.View style={{ width: size, height: size, transform: [{ translateY }] }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg viewBox="0 0 200 200" width={size} height={size}>
        <Circle cx={100} cy={100} r={92} fill="#FFFFFF" opacity={0.55} />
        {PETALS.map((fill, i) => (
          <G key={i} rotation={i * 60} origin="100, 100">
            <Ellipse cx={100} cy={58} rx={22} ry={36} fill={fill} />
          </G>
        ))}
        <Path d="M100 122 C80 108 76 92 88 86 C95 83 100 88 100 92 C100 88 105 83 112 86 C124 92 120 108 100 122 Z" fill="#E3A0B1" />
        <Circle cx={40} cy={40} r={3} fill="#E3A0B1" opacity={0.6} />
        <Circle cx={168} cy={52} r={4} fill="#C2B4E8" opacity={0.7} />
        <Path d="M164 150 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#F0B396" opacity={0.8} />
      </Svg>
    </Animated.View>
  );
}
