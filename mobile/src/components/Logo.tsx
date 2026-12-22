import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { C } from '../theme';

/** Tanda aplikasi: ubin teal membulat berisi mangkuk dan tunas daun. */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <View accessibilityRole="image" accessibilityLabel="SehatKu" style={{ width: size, height: size, borderRadius: size * 0.3, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24">
        <Circle cx="12" cy="6.2" r="2.6" fill={C.onPrimary} />
        <Path d="M3 12.2h18a9 9 0 0 1-18 0z" fill={C.onPrimary} />
        <Path d="M12 12.2c0-2 1.2-3.2 3.4-3.6-.2 2.2-1.4 3.4-3.4 3.6z" fill={C.primaryTint} />
      </Svg>
    </View>
  );
}
