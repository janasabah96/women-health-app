export const C = {
  ink: '#45394A',
  soft: '#7C6E80',
  muted: '#8A7F8E',
  plum: '#4E4566',
  lilac: '#746A8F',
  lilacLight: '#E8D0D0',
  lilacBg: '#F0E7E5',
  white: '#FFFFFF',
  pink: '#D9A3AE',
};

export const F = {
  body: 'IBMPlexSansArabic_400Regular',
  bodyMedium: 'IBMPlexSansArabic_500Medium',
  bodySemi: 'IBMPlexSansArabic_600SemiBold',
  title: 'BalooBhaijaan2_800ExtraBold',
  titleBold: 'BalooBhaijaan2_700Bold',
};

export const shadow = (color = '#9C93B5', opacity = 0.2, radius = 16, y = 8) => ({
  shadowColor: color,
  shadowOpacity: opacity,
  shadowRadius: radius,
  shadowOffset: { width: 0, height: y },
  elevation: Math.round(radius / 3),
});
