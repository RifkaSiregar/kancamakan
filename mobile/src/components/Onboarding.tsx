import { StyleProp, StyleSheet, useWindowDimensions, View, ViewStyle } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { ReactNode, useId } from 'react';
import { C, shadow, TOUCH } from '../theme';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { Serif, Text } from './Text';
import { Tap } from './ui';

/** Skala ilustrasi relatif ke layar dasar 360×780, dibatasi supaya proporsional dari iPhone SE s/d Pro Max. */
export function useOnbScale() {
  const { width, height } = useWindowDimensions();
  const W = Math.min(width, 480);
  const k = Math.max(0.74, Math.min(W / 360, height / 780, 1.22));
  return { W, k, compact: width < 360 || height < 720 };
}

/** Header onboarding: tombol bundar kiri (kembali/tutup), logo atau judul kecil di tengah, aksi opsional di kanan. */
export function OnbHeader({ onBack, backIcon = 'back', right, title, logo = true }: { onBack?: () => void; backIcon?: 'back' | 'close'; right?: ReactNode; title?: string; logo?: boolean }) {
  return (
    <View style={st.header}>
      {onBack ? (
        <Tap accessibilityRole="button" accessibilityLabel={backIcon === 'close' ? 'Tutup' : 'Kembali'} onPress={onBack} style={st.back} hitSlop={6}>
          <Icon name={backIcon} size={20} color={C.ink} stroke={2.4} />
        </Tap>
      ) : null}
      {title ? <Text style={{ fontSize: 15, fontWeight: '600', color: C.ink }}>{title}</Text> : logo ? <Logo size={40} /> : null}
      {right ? <View style={st.right}>{right}</View> : null}
    </View>
  );
}

/** Tombol pil kecil putih (mis. "Lewati"). */
export function PillBtn({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Tap accessibilityRole="button" onPress={onPress} style={st.pill}>
      <Text style={{ fontSize: 14, fontWeight: '600', color: C.primary }}>{label}</Text>
    </Tap>
  );
}

/** Judul serif; `keyword` miring, berwarna utama, bergaris bawah. */
export function Headline({ before, keyword, after, compact }: { before?: string; keyword: string; after?: string; compact?: boolean }) {
  return (
    <Serif accessibilityRole="header" style={[st.title, compact && st.titleCompact]}>
      {before}
      <Serif italic style={st.key}>
        {keyword}
      </Serif>
      {after}
    </Serif>
  );
}

/** Pudar ke warna latar (untuk ujung bawah ilustrasi). */
export function FadeOut({ style, color = C.bg }: { style?: StyleProp<ViewStyle>; color?: string }) {
  const id = 'f' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg pointerEvents="none" style={[StyleSheet.absoluteFill, style]} preserveAspectRatio="none" viewBox="0 0 10 10">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity={0} />
          <Stop offset="1" stopColor={color} stopOpacity={1} />
        </LinearGradient>
      </Defs>
      <Rect width="10" height="10" fill={`url(#${id})`} />
    </Svg>
  );
}

/** Cahaya hangat buram (peach + kuning) seperti di belakang tombol + pada referensi. */
export function WarmGlow({ style }: { style?: StyleProp<ViewStyle> }) {
  const id = 'w' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg pointerEvents="none" style={[StyleSheet.absoluteFill, style]} preserveAspectRatio="none" viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id={id + 'a'} cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={C.glowPeach} stopOpacity={0.75} />
          <Stop offset="1" stopColor={C.glowPeach} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={id + 'b'} cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={C.glowSun} stopOpacity={0.85} />
          <Stop offset="1" stopColor={C.glowSun} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx="32" cy="58" rx="42" ry="34" fill={`url(#${id}a)`} />
      <Ellipse cx="70" cy="72" rx="44" ry="36" fill={`url(#${id}b)`} />
    </Svg>
  );
}

/** Garis putus-putus melengkung dengan satu putaran, berujung panah ke bawah. */
export function CurlyArrow({ width = 90, height = 150 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 90 150" accessibilityElementsHidden importantForAccessibility="no">
      <Path d="M48 4 C 56 30, 60 50, 46 70 C 34 88, 12 84, 16 70 C 20 56, 44 62, 46 84 C 48 104, 46 124, 46 142" stroke={C.dashed} strokeWidth={1.6} strokeDasharray="2 5" strokeLinecap="round" fill="none" />
      <Path d="M40 136 L46 144 L52 136" stroke={C.dashed} strokeWidth={1.6} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

/** Progres bersegmen (garis-garis pendek) di atas layar, seperti referensi. */
export function Dashes({ step, total }: { step: number; total: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 5 }} accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: total, now: step + 1 }} accessibilityLabel={`Langkah ${step + 1} dari ${total}`}>
      {Array.from({ length: total }, (_, n) => (
        <View key={n} style={{ width: 18, height: 6, borderRadius: 3, backgroundColor: n === step ? C.primary : C.line }} />
      ))}
    </View>
  );
}

/** Gaya kolom isian onboarding (latar putih, sudut membulat, garis tipis). */
export const fieldStyle = { height: 54, borderRadius: 16, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface, paddingHorizontal: 16, fontSize: 15.5, color: C.ink } as const;

const st = StyleSheet.create({
  header: { height: 52, alignItems: 'center', justifyContent: 'center' },
  right: { position: 'absolute', right: 16 },
  pill: { minHeight: TOUCH, paddingHorizontal: 18, borderRadius: TOUCH / 2, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow(1) },
  back: { position: 'absolute', left: 16, width: TOUCH, height: TOUCH, borderRadius: TOUCH / 2, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow(1) },
  title: { fontSize: 30, lineHeight: 38, textAlign: 'center', letterSpacing: -0.4, paddingHorizontal: 24, alignSelf: 'center', maxWidth: 400 },
  titleCompact: { fontSize: 25, lineHeight: 31 },
  key: { color: C.primary, textDecorationLine: 'underline', textDecorationColor: C.primary },
});
