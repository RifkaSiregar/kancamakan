import { router } from 'expo-router';
import { ReactNode, useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AView } from '../../components/AView';
import { FadeOut, Headline, OnbHeader, useOnbScale } from '../../components/Onboarding';
import { ProgressRing } from '../../components/Ring';
import { Serif, Text } from '../../components/Text';
import { Btn } from '../../components/ui';
import { C, shadow } from '../../theme';

type Slide = { before?: string; keyword: string; after?: string; Art: (p: { k: number; W: number }) => ReactNode };

/** Layar 2 — Carousel nilai (5 langkah). Header & tombol tetap, isi tengah bergeser per langkah. */
const SLIDES: Slide[] = [
  { keyword: 'Pelatih gizi', after: '-mu, CalMates siap membantu', Art: CoachArt },
  { before: 'Catat gizi menuju tujuan ', keyword: 'yang kamu pedulikan', Art: GoalsArt },
  { before: 'Seimbangkan gizimu dengan ', keyword: 'Skor Sehat', Art: ScoreArt },
  { before: 'Dapat ', keyword: 'wawasan & jawaban', after: ' dari AI dan komunitas', Art: InsightArt },
  { before: 'Semua ', keyword: 'disesuaikan', after: ' dengan selera dan kebutuhanmu', Art: ChipsArt },
];

export default function Intro() {
  const ins = useSafeAreaInsets();
  const { W, k, compact } = useOnbScale();
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [anim] = useState(() => new Animated.Value(1));

  // Transisi per langkah: isi baru masuk dari arah navigasi sambil memudar (header & tombol diam).
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!live) return;
      if (reduce) return anim.setValue(1);
      anim.setValue(0);
      Animated.timing(anim, { toValue: 1, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    });
    return () => {
      live = false;
    };
  }, [i, anim]);

  const go = (d: 1 | -1) => {
    const n = i + d;
    if (n < 0) return router.back();
    if (n >= SLIDES.length) return router.push('/onboarding/agent');
    setDir(d);
    setI(n);
  };

  const s = SLIDES[i];
  const Art = s.Art;
  return (
    <View style={[st.root, { paddingTop: ins.top + 8, paddingBottom: ins.bottom + 16 }]}>
      <OnbHeader onBack={() => go(-1)} />
      <AView
        key={i}
        style={{ flex: 1, opacity: anim, transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [dir * 36, 0] }) }] }}
      >
        <View style={{ marginTop: compact ? 14 : 24 }}>
          <Headline before={s.before} keyword={s.keyword} after={s.after} compact={compact} />
        </View>
        <View style={st.art}>
          <Art k={k} W={W} />
        </View>
      </AView>
      <View style={{ paddingHorizontal: 20 }}>
        <Btn title="Lanjut" onPress={() => go(1)} style={{ height: 56 }} />
      </View>
    </View>
  );
}

/* ---------- 1. Pelatih: "ponsel" berisi gelembung makro & skor, memudar ke bawah ---------- */
function CoachArt({ k }: { k: number }) {
  const big = 116 * k;
  const bubble = (size: number, bg: string, label: string, x: number, y: number) => (
    <View style={[st.bubble, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg, left: x, top: y }, shadow(1, bg)]}>
      <Text style={{ color: C.onPrimary, fontWeight: '800', fontSize: Math.max(11, size * 0.22) }}>{label}</Text>
    </View>
  );
  return (
    <View style={[st.phone, { width: 300 * k, borderRadius: 40 * k, padding: 12 * k }]}>
      <View style={[st.inner, { height: 196 * k, borderRadius: 26 * k }]}>
        <View style={{ width: 230 * k, height: 150 * k }}>
          <View style={[st.bubble, st.kcal, { width: big, height: big, borderRadius: big / 2, left: 0, top: 12 * k }]}>
            <Text style={{ fontSize: 17 * k, fontWeight: '800', color: C.ink }}>
              2.150<Text style={{ fontSize: 10 * k, color: C.muted, fontWeight: '600' }}> kkal</Text>
            </Text>
          </View>
          {bubble(64 * k, C.protein, '90g', 106 * k, 0)}
          {bubble(36 * k, C.fat, '55g', 162 * k, 30 * k)}
          {bubble(78 * k, C.carb, '280g', 120 * k, 62 * k)}
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
          {[
            ['Protein', C.protein],
            ['Karbo', C.carb],
            ['Lemak', C.fat],
          ].map(([l, c]) => (
            <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c }} />
              <Text style={{ fontSize: 10.5, color: C.text, fontWeight: '600' }}>{l}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={[st.inner, { flexDirection: 'row', marginTop: 12 * k, padding: 16 * k, borderRadius: 26 * k, alignItems: 'center', gap: 16 * k }]}>
        <View style={{ alignItems: 'center' }}>
          <ProgressRing value={75} max={100} size={70 * k} stroke={7 * k} color={C.primary} track={C.scoreTrack} label="75" labelColor={C.ink} />
          <Text style={st.scorePill}>Skor Sehat</Text>
        </View>
        <View style={{ flex: 1, gap: 8 }}>
          <View style={[st.skel, { width: '60%' }]} />
          <View style={[st.skel, { width: '95%' }]} />
          <View style={[st.skel, { width: '75%' }]} />
        </View>
      </View>
      {[0, 1].map((n) => (
        <View key={n} style={[st.inner, { marginTop: 12 * k, height: 44 * k, borderRadius: 18 * k, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 8 }]}>
          <View style={[st.skel, { flex: 1 }]} />
          {[C.protein, C.carb, C.fat].map((c) => (
            <View key={c} style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: c, opacity: 0.7 }} />
          ))}
        </View>
      ))}
      <FadeOut style={{ top: '55%' }} />
    </View>
  );
}

/* ---------- 2. Tujuan: kartu yang bisa digeser, di atas kertas sobek berwarna ---------- */
const GOALS = [
  { e: '⚡', label: 'Tambah energi', paper: C.paperPeach, deco: ['🥜', '🥑'] },
  { e: '⚖️', label: 'Turunkan berat badan', paper: C.paperRose, deco: ['🥬', '🍠'] },
  { e: '🥗', label: 'Makan lebih seimbang', paper: C.paperAqua, deco: ['🍅', '🫘'] },
  { e: '🍬', label: 'Kurangi gula', paper: C.paperButter, deco: ['🍵', '🍌'] },
];
function GoalsArt({ k, W }: { k: number; W: number }) {
  const cardW = 200 * k;
  const side = (W - cardW) / 2;
  const gap = side - 22; // kartu tetangga hanya mengintip ~22pt di tepi layar
  const [active, setActive] = useState(0);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={cardW + gap}
      decelerationRate="fast"
      scrollEventThrottle={32}
      onScroll={(e) => setActive(Math.round(e.nativeEvent.contentOffset.x / (cardW + gap)))}
      contentContainerStyle={{ paddingHorizontal: side, gap, alignItems: 'center' }}
      style={{ width: W, flexGrow: 0 }}
      accessibilityLabel="Pilihan tujuan, geser untuk melihat lainnya"
    >
      {GOALS.map((g, n) => {
        const on = n === active; // kertas & hiasan hanya untuk kartu aktif, seperti referensi
        return (
          <View key={g.label} style={{ width: cardW, height: 300 * k, alignItems: 'center', justifyContent: 'center' }}>
            {on ? (
              <>
                <View style={[st.paper, { width: 210 * k, height: 210 * k, backgroundColor: g.paper }]} />
                <Text style={[st.deco, { fontSize: 44 * k, left: -6 * k, top: 18 * k }]}>{g.deco[0]}</Text>
                <Text style={[st.deco, { fontSize: 64 * k, right: -14 * k, bottom: 22 * k }]}>{g.deco[1]}</Text>
              </>
            ) : null}
            <View style={[st.goalCard, { width: cardW, height: 140 * k, borderRadius: 26 * k }]}>
              <Text style={{ fontSize: 30 * k }}>{g.e}</Text>
              <Text style={{ marginTop: 8, fontSize: 17 * k, fontWeight: '600', color: C.ink, textAlign: 'center', paddingHorizontal: 10 }}>{g.label}</Text>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

/* ---------- 3. Skor Sehat: cincin kuning di atas kisi kategori makanan ---------- */
const GROUPS = [
  ['🥜', 'Kacang & biji'],
  ['🍎', 'Buah'],
  ['🥦', 'Sayur'],
  ['🌾', 'Biji utuh'],
  ['🐟', 'Ikan'],
  ['💧', 'Air putih'],
];
function ScoreArt({ k }: { k: number }) {
  const cw = 150 * k;
  const ring = 132 * k;
  return (
    <View style={{ width: cw * 2 + 12, paddingTop: ring * 0.55 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {GROUPS.map(([e, l]) => (
          <View key={l} style={[st.group, { width: cw, height: 84 * k, borderRadius: 22 * k }]}>
            <Text style={{ fontSize: 24 * k }}>{e}</Text>
            <Text style={{ marginTop: 4, fontSize: 13.5 * k, fontWeight: '600', color: C.ink }}>{l}</Text>
          </View>
        ))}
      </View>
      <View style={[st.ringWrap, { width: ring, height: ring, borderRadius: ring / 2, left: cw + 6 - ring / 2 }]}>
        <ProgressRing value={95} max={100} size={ring} stroke={12 * k} color={C.score} track={C.scoreTrack} label="" />
        <Text style={{ position: 'absolute', fontSize: 44 * k, fontWeight: '800', color: C.ink, letterSpacing: -1 }}>95</Text>
      </View>
      <FadeOut style={{ top: '62%' }} />
    </View>
  );
}

/* ---------- 4. Wawasan: kartu bertumpuk & sedikit miring ---------- */
const NOTES = [
  { tag: '💡 Wawasan', c: C.tagInsight, t: 'Tempe ternyata punya protein lebih tinggi dari yang kamu kira.', r: '-3deg' },
  { tag: '📈 Tren', c: C.tagTrend, t: 'Sarapan pisang tiap pagi bikin energimu lebih stabil.', r: '2deg' },
  { tag: '💬 Kamu bertanya', c: C.tagAsk, t: 'Minggu ini aku kebanyakan gorengan, ya?', r: '-2deg' },
];
function InsightArt({ k }: { k: number }) {
  return (
    <View style={{ width: 290 * k }}>
      {NOTES.map((n, idx) => (
        <View key={n.tag} style={[st.note, { marginTop: idx ? -6 * k : 0, padding: 16 * k, borderRadius: 18 * k, transform: [{ rotate: n.r }], marginLeft: idx === 1 ? 18 * k : 0 }]}>
          <View style={[st.tag, { backgroundColor: n.c + '1F' }]}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: n.c }}>{n.tag}</Text>
          </View>
          <Serif style={{ marginTop: 10, fontSize: 18 * k, lineHeight: 24 * k, fontWeight: '600' }}>{n.t}</Serif>
        </View>
      ))}
    </View>
  );
}

/* ---------- 5. Personalisasi: baris chip warna-warni yang meluber ke tepi ---------- */
const DARK = new Set<string>([C.primary, C.primaryPressed, C.chipPlum, C.chipRust, C.chipTangerine]);
const ROWS: [string, string][][] = [
  [['Rendang', C.chipRust], ['Masakan Sunda', C.chipAqua], ['Seafood', C.primary], ['Pedas', C.chipPlum]],
  [['Hemat', C.chipRose], ['Nabati', C.primaryPressed], ['Bebas laktosa', C.chipSky]],
  [['Halal', C.chipRust], ['Rendah karbo', C.chipPeach], ['Organik', C.primary], ['Keto', C.chipSun]],
  [['Sayur', C.chipRose], ['Vegetarian', C.primary], ['Jawa', C.chipAqua], ['Mentah', C.chipRose]],
  [['Rendah garam', C.chipSky], ['Padang', C.chipAqua], ['Meal prep', C.primaryPressed]],
  [['Tinggi protein', C.chipTangerine], ['Warteg', C.chipSun], ['Tanpa gula', C.chipPeach]],
  [['Diet', C.chipAqua], ['Tempe & tahu', C.primary], ['Fermentasi', C.chipPlum], ['Lokal', C.chipTangerine]],
];
const ROW_OFFSET = [-40, 20, -10, -60, 30, -30, 10];
function ChipsArt({ k, W }: { k: number; W: number }) {
  const h = 42 * k;
  return (
    <View style={{ width: W, overflow: 'hidden', gap: 10 * k }} accessibilityLabel="Contoh preferensi makanan">
      {ROWS.map((row, r) => (
        <View key={r} style={{ flexDirection: 'row', gap: 8 * k, justifyContent: 'center', width: W, transform: [{ translateX: ROW_OFFSET[r] * k }] }}>
          {row.map(([l, c]) => (
            <View key={l} style={[st.chip, { height: h, borderRadius: h / 2, paddingHorizontal: 20 * k, backgroundColor: c }]}>
              <Text numberOfLines={1} style={{ fontSize: 16 * k, fontWeight: '600', color: DARK.has(c) ? C.onPrimary : C.ink }}>
                {l}
              </Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg, overflow: 'hidden' },
  art: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 12 },
  // 1
  phone: { backgroundColor: C.lineSoft, borderWidth: 6, borderColor: C.surface, overflow: 'hidden', ...shadow(2) },
  inner: { backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow(1) },
  bubble: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  kcal: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, ...shadow(2) },
  scorePill: { marginTop: -8, fontSize: 9.5, fontWeight: '700', color: C.ink, backgroundColor: C.surface, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  skel: { height: 8, borderRadius: 4, backgroundColor: C.lineSoft },
  // 2
  paper: { position: 'absolute', borderRadius: 6, transform: [{ rotate: '-32deg' }] },
  deco: { position: 'absolute' },
  goalCard: { backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow(2) },
  // 3
  group: { backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow(1) },
  ringWrap: { position: 'absolute', top: 0, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow(2, C.score) },
  // 4
  note: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, ...shadow(2) },
  tag: { alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  // 5
  chip: { justifyContent: 'center', flexShrink: 0 },
});
