import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, LayoutChangeEvent, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AView } from '../../components/AView';
import { Logo } from '../../components/Logo';
import { Serif, Text } from '../../components/Text';
import { Btn, LinkBtn } from '../../components/ui';
import { C, shadow } from '../../theme';

/** Ubin makanan 3×3 (warna dari tema). Tiap ubin: emoji utama + aksen kecil, gaya "kolase". */
const TILES: { bg: string; e: string; a: string }[][] = [
  [
    { bg: C.tileButter, e: '🥑', a: '🍞' },
    { bg: C.tileSun, e: '🍌', a: '🥜' },
    { bg: C.tileRose, e: '🍢', a: '🌶️' },
  ],
  [
    { bg: C.tilePeach, e: '🥣', a: '🍓' },
    { bg: C.tileAqua, e: '🥤', a: '🥬' },
    { bg: C.tileCream, e: '🥗', a: '🥕' },
  ],
  [
    { bg: C.tileTangerine, e: '🍲', a: '🍅' },
    { bg: C.tileCoral, e: '🍗', a: '🍋' },
    { bg: C.tileSky, e: '🫘', a: '🥦' },
  ],
];
// Geser horizontal per baris → baris tengah sedikit ke kanan, ubin kanan terpotong tepi layar.
const ROW_SHIFT = [-0.04, 0.06, -0.03];

/** Layar 1 — Sambutan. Logo, judul serif dengan kata kunci miring bergaris bawah, kisi ubin makanan, lalu CTA. */
export default function Welcome() {
  const ins = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const compact = width < 360 || height < 720; // iPhone SE / mini
  const W = Math.min(width, 480); // web: bingkai selebar ponsel
  const GAP = Math.round(W * 0.036);

  // Ukuran ubin diukur dari ruang kisi yang benar-benar tersedia (iPhone SE s/d Pro Max, web).
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  const onGrid = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    if (!box || Math.abs(box.w - w) > 1 || Math.abs(box.h - h) > 1) setBox({ w, h });
  };
  const tile = box ? Math.round(Math.max(72, Math.min(box.w * 0.34, (box.h - GAP * 2) / 3, 150))) : 0;

  const [anims] = useState(() => TILES.flat().map(() => new Animated.Value(0)));
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce) return anims.forEach((a) => a.setValue(1));
      Animated.stagger(
        60,
        anims.map((a) => Animated.timing(a, { toValue: 1, duration: 520, easing: Easing.out(Easing.back(1.3)), useNativeDriver: true })),
      ).start();
    });
  }, [anims]);

  return (
    <View style={[st.root, { paddingTop: ins.top + 16, paddingBottom: ins.bottom + 12 }]}>
      <View style={{ alignItems: 'center', paddingHorizontal: 24 }}>
        <Logo size={40} />
        <Serif accessibilityRole="header" style={[st.title, compact && { fontSize: 25, lineHeight: 31, marginTop: 14 }]}>
          <Serif italic style={st.key}>
            Makan sehat
          </Serif>{' '}
          lebih ringan kalau bareng teman
        </Serif>
      </View>

      <View style={st.grid} onLayout={onGrid} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {box && TILES.map((row, r) => (
          <View key={r} style={[st.row, { width: box.w, gap: GAP, marginTop: r ? GAP : 0, transform: [{ translateX: box.w * ROW_SHIFT[r] }] }]}>
            {row.map((t, c) => {
              const a = anims[r * 3 + c];
              return (
                <AView
                  key={c}
                  style={[
                    st.tile,
                    { width: tile, height: tile, borderRadius: tile * 0.24, backgroundColor: t.bg },
                    t.bg === C.tileCream ? st.tileLight : shadow(2, t.bg),
                    { opacity: a, transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }] },
                  ]}
                >
                  <Text style={{ fontSize: tile * 0.42 }}>{t.e}</Text>
                  <Text style={[st.accent, { fontSize: tile * 0.2, right: tile * 0.14, top: tile * 0.12 }]}>{t.a}</Text>
                </AView>
              );
            })}
          </View>
        ))}
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        <Btn title="Mulai, gratis" onPress={() => router.push('/onboarding/intro')} style={{ height: 56 }} />
        <LinkBtn title="Saya sudah punya akun" onPress={() => router.push('/onboarding/login')} style={{ marginTop: 6 }} />
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg, justifyContent: 'space-between', overflow: 'hidden' },
  title: { marginTop: 20, fontSize: 30, lineHeight: 38, textAlign: 'center', maxWidth: 340, letterSpacing: -0.4 },
  key: { color: C.primary, textDecorationLine: 'underline', textDecorationColor: C.primary },
  grid: { flex: 1, alignSelf: 'stretch', justifyContent: 'center', alignItems: 'center', marginVertical: 16, minHeight: 0 },
  row: { flexDirection: 'row', justifyContent: 'center' },
  tile: { flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.45)' },
  tileLight: { borderColor: C.line, ...shadow(1) },
  accent: { position: 'absolute' },
});
