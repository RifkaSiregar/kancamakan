import { router, useLocalSearchParams } from 'expo-router';
import { ReactNode, useEffect, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, Easing, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AView } from '../../components/AView';
import { Icon } from '../../components/Icon';
import { Logo } from '../../components/Logo';
import { CurlyArrow, fieldStyle, OnbHeader, PillBtn, useOnbScale, WarmGlow } from '../../components/Onboarding';
import { Serif, Text, TextInput } from '../../components/Text';
import { Btn, Tap } from '../../components/ui';
import { invalidate } from '../../lib/query';
import type { Plan, User } from '../../lib/types';
import { api } from '../../services/api';
import { toast, toastError, useApp } from '../../store';
import { C, shadow, TOUCH } from '../../theme';

// Contoh kalimat (emoji, teks) untuk lembar saran — tiga baris bergerak pelan.
const SUGGEST: [string, string][][] = [
  [
    ['🏢', 'Kerja kantoran, sering makan di warteg, suka gorengan. Mau turun berat badan pelan-pelan.'],
    ['☕', 'Suka kopi susu dan teh manis tiap hari, mau mengurangi gula.'],
    ['🏃', 'Baru mulai lari pagi, butuh menu yang bikin kuat.'],
  ],
  [
    ['🎒', 'Mahasiswa anak kos, budget tipis, pengen makan lebih sehat.'],
    ['🥗', 'Pengen lebih banyak makan sayur tapi bosan menunya.'],
    ['🌙', 'Sering ngemil malam, ingin lebih teratur.'],
  ],
  [
    ['👩‍🍳', 'Ibu rumah tangga, pengen masak menu sehat yang disukai anak-anak.'],
    ['🍚', 'Mau kurangi nasi putih tanpa merasa lapar terus.'],
    ['💪', 'Ingin menambah protein dari tempe, tahu, dan telur.'],
  ],
];

const STEPS = ['Memahami ceritamu…', 'Menyusun tantangan 7 hari…', 'Memilih ide menu…', 'Mencarikan bacaan & video…'];

type Phase = 'start' | 'compose' | 'done';

/**
 * Agent onboarding, dalam tiga tahap seperti alur "coba catat makanan" pada referensi:
 * 1) ajakan + tombol + besar, 2) lembar saran dengan kolom isian, 3) "Semudah itu." + bottom sheet buat akun.
 */
export default function Agent() {
  const { again } = useLocalSearchParams<{ again?: string }>();
  const ins = useSafeAreaInsets();
  const { compact } = useOnbScale();
  const { token, setSession, setUser } = useApp();
  const [phase, setPhase] = useState<Phase>(again ? 'compose' : 'start');
  const [sheet, setSheet] = useState<'start' | 'name'>('start');
  const [name, setName] = useState('');
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const storyOk = input.trim().length >= 5;

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setStep((x) => Math.min(x + 1, STEPS.length - 1)), 900);
    return () => clearInterval(t);
  }, [busy]);

  const go = async () => {
    setStep(0);
    setBusy(true);
    try {
      // Pengguna baru: buat akun dulu (nama panggilan saja).
      if (!useApp.getState().token) {
        const r = await api.post<{ token: string; user: User }>('/api/auth/guest', { name: name.trim() });
        setSession(r.token, r.user);
      }
      await api.post<{ plan: Plan }>('/api/agent/plan', { input: input.trim() }, 60000);
      invalidate('/api/plan');
      const me = await api.get<{ user: User }>('/api/me');
      setUser(me.user);
      if (again) {
        router.replace('/plan');
        toast('Rencana baru siap');
      } else {
        router.push({ pathname: '/plan', params: { from: 'onboarding' } });
      }
    } catch (e) {
      toastError(e, 'Agent gagal menyusun rencana');
    } finally {
      setBusy(false);
    }
  };

  const submitStory = () => {
    if (!storyOk) return;
    if (token) go();
    else {
      setSheet('start');
      setPhase('done');
    }
  };

  if (busy) return <Building step={step} />;

  /* ---------- 1. Ajakan ---------- */
  if (phase === 'start') {
    return (
      <View style={[st.root, { paddingTop: ins.top + 8 }]}>
        <WarmGlow style={{ top: '62%' }} />
        <OnbHeader onBack={() => router.back()} logo={false} right={<PillBtn label="Lewati" onPress={() => router.push('/onboarding/goals')} />} />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
          <Serif accessibilityRole="header" style={[st.ask, compact && { fontSize: 23, lineHeight: 30 }]}>
            Yuk coba. Ceritakan dirimu dalam satu kalimat, apa yang ingin kamu ubah?
          </Serif>
          <View style={{ marginTop: 20 }}>
            <CurlyArrow width={compact ? 70 : 90} height={compact ? 110 : 150} />
          </View>
        </View>
        <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: ins.bottom + 36 }}>
          <Tap accessibilityRole="button" accessibilityLabel="Mulai ceritakan dirimu" onPress={() => setPhase('compose')} style={st.fab} scale={0.92}>
            <Icon name="plus" size={30} color={C.onPrimary} stroke={2.6} />
          </Tap>
        </View>
      </View>
    );
  }

  /* ---------- 2. Lembar saran + kolom isian ---------- */
  if (phase === 'compose') {
    return (
      <KeyboardAvoidingView style={st.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <WarmGlow style={{ bottom: '35%', top: -80 }} />
        <View style={{ paddingTop: ins.top + 8 }}>
          <OnbHeader title="Saran" right={<CloseBtn onPress={() => (again ? router.back() : setPhase('start'))} />} />
        </View>
        <View style={{ flex: 1, justifyContent: 'flex-end', paddingBottom: 18 }}>
          <Text style={st.try}>Coba ketik…</Text>
          <View style={{ gap: 10 }}>
            {SUGGEST.map((row, r) => (
              <Marquee key={r} items={row} reverse={r === 1} onPick={setInput} />
            ))}
          </View>
        </View>
        <View style={[st.inputBar, { marginBottom: ins.bottom + 10 }]}>
          <TextInput
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={300}
            autoFocus
            placeholder="Ceritakan dirimu…"
            style={st.input}
            accessibilityLabel="Ceritakan dirimu"
          />
          <Tap
            accessibilityRole="button"
            accessibilityLabel="Kirim"
            accessibilityState={{ disabled: !storyOk }}
            disabled={!storyOk}
            onPress={submitStory}
            style={[st.send, { backgroundColor: storyOk ? C.primary : C.primaryDisabled }]}
          >
            <Icon name="check" size={20} color={C.onPrimary} stroke={2.8} />
          </Tap>
        </View>
        <Text style={[st.note, { marginBottom: ins.bottom + 8 }]}>Saran umum, bukan pengganti konsultasi medis.</Text>
      </KeyboardAvoidingView>
    );
  }

  /* ---------- 3. "Semudah itu." + bottom sheet ---------- */
  return (
    <KeyboardAvoidingView style={st.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: ins.top + 8, alignItems: 'center' }}>
        <Logo size={40} />
        <Serif accessibilityRole="header" style={[st.easy, compact && { fontSize: 30, lineHeight: 36 }]}>
          Semudah itu.
        </Serif>
      </View>
      <View style={st.story}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 12.5, color: C.muted, fontWeight: '500' }}>Ceritamu • baru saja</Text>
          <Text numberOfLines={3} style={{ marginTop: 6, fontSize: 15, lineHeight: 21, fontWeight: '600', color: C.ink }}>
            {input.trim()}
          </Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
            {[
              ['🏁', '7 hari', C.protein],
              ['🍲', 'Ide menu', C.carb],
              ['📚', 'Bacaan', C.fat],
            ].map(([e, l, c]) => (
              <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={[st.dot, { backgroundColor: c }]}>
                  <Text style={{ fontSize: 9 }}>{e}</Text>
                </View>
                <Text style={{ fontSize: 12, color: C.text, fontWeight: '600' }}>{l}</Text>
              </View>
            ))}
          </View>
        </View>
        <View style={st.thumb}>
          <Text style={{ fontSize: 30 }}>🍱</Text>
          <View style={st.badge}>
            <Text style={{ fontSize: 10, fontWeight: '800', color: C.onPrimary }}>AI</Text>
          </View>
        </View>
      </View>

      {/* Ilustrasi bawah: kertas sobek + bahan segar, seperti referensi */}
      <View style={st.illo} pointerEvents="none">
        <View style={st.illoPaper} />
        <Text style={[st.illoE, { fontSize: compact ? 96 : 120, left: -14, top: 0 }]}>🥬</Text>
        <Text style={[st.illoE, { fontSize: compact ? 120 : 150, right: -30, top: compact ? 10 : 24 }]}>🍊</Text>
      </View>

      <View style={[StyleSheet.absoluteFill, { backgroundColor: C.scrim }]} />
      <SlideUp style={[st.sheet, { paddingBottom: ins.bottom + 20 }]}>
        {sheet === 'start' ? (
          <>
            <Serif accessibilityRole="header" style={st.sheetTitle}>
              Mulai dengan CalMates
            </Serif>
            <Btn title="Lanjut dengan nama panggilan" onPress={() => setSheet('name')} style={{ height: 56, marginTop: 18 }} />
            <Tap accessibilityRole="button" onPress={() => router.push('/onboarding/login')} style={st.second}>
              <Text style={{ fontSize: 16, fontWeight: '600', color: C.ink }}>Saya sudah punya akun</Text>
            </Tap>
            <Text style={st.terms}>
              Dengan melanjutkan, kamu setuju dengan{' '}
              <Text style={{ color: C.primary, fontWeight: '700' }} onPress={() => router.push('/rules')}>
                Aturan Komunitas
              </Text>{' '}
              CalMates.
            </Text>
          </>
        ) : (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Tap accessibilityRole="button" accessibilityLabel="Kembali" onPress={() => setSheet('start')} style={st.round}>
                <Icon name="back" size={20} color={C.ink} stroke={2.4} />
              </Tap>
              <Serif accessibilityRole="header" style={[st.sheetTitle, { textAlign: 'left', flex: 1 }]}>
                Siapa nama panggilanmu?
              </Serif>
            </View>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Misalnya Rani"
              maxLength={24}
              autoFocus
              style={[fieldStyle, { marginTop: 18 }]}
              accessibilityLabel="Nama panggilan"
              returnKeyType="go"
              onSubmitEditing={() => name.trim().length >= 2 && go()}
            />
            <Btn title="Lanjut" disabled={name.trim().length < 2} onPress={go} style={{ height: 56, marginTop: 12 }} />
            <Text style={st.terms}>Ditampilkan di komunitas. Tidak perlu email atau kata sandi.</Text>
          </>
        )}
      </SlideUp>
    </KeyboardAvoidingView>
  );
}

function CloseBtn({ onPress }: { onPress: () => void }) {
  return (
    <Tap accessibilityRole="button" accessibilityLabel="Tutup" onPress={onPress} style={st.round}>
      <Icon name="close" size={20} color={C.ink} stroke={2.4} />
    </Tap>
  );
}

/** Baris pil saran yang bergeser terus (marquee). Diam bila Reduce Motion aktif. */
function Marquee({ items, reverse, onPick }: { items: [string, string][]; reverse?: boolean; onPick: (t: string) => void }) {
  const [w, setW] = useState(0);
  const [x] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!w) return;
    let live = true;
    let loop: Animated.CompositeAnimation | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce || !live) return;
      x.setValue(reverse ? -w : 0);
      loop = Animated.loop(Animated.timing(x, { toValue: reverse ? 0 : -w, duration: w * 32, easing: Easing.linear, useNativeDriver: true }));
      loop.start();
    });
    return () => {
      live = false;
      loop?.stop();
    };
  }, [w, x, reverse]);

  return (
    <View style={{ overflow: 'hidden' }}>
      <AView style={{ flexDirection: 'row', alignSelf: 'flex-start', transform: [{ translateX: x }] }}>
        {[0, 1].map((copy) => (
          <View
            key={copy}
            onLayout={copy === 0 ? (e) => setW(e.nativeEvent.layout.width) : undefined}
            style={{ flexDirection: 'row', flexShrink: 0 }}
            accessibilityElementsHidden={copy === 1}
            importantForAccessibility={copy === 1 ? 'no-hide-descendants' : 'auto'}
          >
            {items.map(([e, t]) => (
              <Tap key={t} accessibilityRole="button" accessibilityLabel={`Pakai contoh: ${t}`} onPress={() => onPick(t)} style={st.sugg} scale={0.96}>
                <Text style={{ fontSize: 14 }}>{e}</Text>
                <Text numberOfLines={1} style={{ fontSize: 13.5, color: C.ink, fontWeight: '500' }}>
                  {t}
                </Text>
              </Tap>
            ))}
          </View>
        ))}
      </AView>
    </View>
  );
}

/** Bottom sheet yang naik saat muncul. */
function SlideUp({ style, children }: { style: object; children: ReactNode }) {
  const [y] = useState(() => new Animated.Value(1));
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce) return y.setValue(0);
      Animated.timing(y, { toValue: 0, duration: 420, delay: 250, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    });
  }, [y]);
  return (
    <AView accessibilityViewIsModal style={[style, { transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, 420] }) }] }]}>
      {children}
    </AView>
  );
}

/** Layar tunggu saat agent menyusun rencana. */
function Building({ step }: { step: number }) {
  const ins = useSafeAreaInsets();
  return (
    <View style={[st.root, { alignItems: 'center', justifyContent: 'center', padding: 24, paddingBottom: ins.bottom + 24 }]}>
      <WarmGlow style={{ top: '55%' }} />
      <Logo size={64} />
      <Serif accessibilityRole="header" style={{ marginTop: 22, fontSize: 26, lineHeight: 32, fontWeight: '600', textAlign: 'center' }}>
        Menyusun Rencana Sehatku
      </Serif>
      <View style={st.steps} accessibilityLiveRegion="polite">
        {STEPS.map((t, i) => (
          <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, opacity: i <= step ? 1 : 0.35 }}>
            {i < step ? <Icon name="check" size={18} color={C.primary} stroke={3} /> : i === step ? <ActivityIndicator size="small" color={C.primary} /> : <View style={{ width: 18 }} />}
            <Text style={{ fontSize: 14.5, color: C.ink, fontWeight: i === step ? '700' : '500' }}>{t}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg, overflow: 'hidden' },
  // 1
  ask: { fontSize: 27, lineHeight: 35, fontWeight: '600', textAlign: 'center', paddingHorizontal: 28, maxWidth: 420 },
  fab: { width: 68, height: 68, borderRadius: 34, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', ...shadow(3, C.primary) },
  // 2
  round: { width: TOUCH, height: TOUCH, borderRadius: TOUCH / 2, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow(1) },
  try: { fontSize: 13, fontWeight: '700', color: C.ink, textAlign: 'center', marginBottom: 14 },
  sugg: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 14, borderRadius: 20, marginRight: 8, backgroundColor: 'rgba(255,255,255,0.72)' },
  inputBar: { marginHorizontal: 12, flexDirection: 'row', alignItems: 'flex-end', gap: 8, backgroundColor: C.surface, borderRadius: 24, paddingLeft: 16, paddingRight: 8, paddingVertical: 8, ...shadow(2) },
  input: { flex: 1, minHeight: 40, maxHeight: 120, fontSize: 15.5, lineHeight: 21, color: C.ink, paddingTop: 10, paddingBottom: 8 },
  send: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  note: { fontSize: 11.5, color: C.muted, textAlign: 'center', marginTop: 8 },
  // 3
  easy: { marginTop: 14, fontSize: 36, lineHeight: 42, fontWeight: '600', textAlign: 'center' },
  story: { marginHorizontal: 16, marginTop: 22, flexDirection: 'row', gap: 12, backgroundColor: C.surface, borderRadius: 26, padding: 18, ...shadow(2) },
  dot: { width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  thumb: { width: 64, height: 64, borderRadius: 16, backgroundColor: C.lineSoft, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  badge: { position: 'absolute', right: -6, bottom: -6, width: 24, height: 24, borderRadius: 12, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.surface },
  illo: { flex: 1, marginTop: 20 },
  illoPaper: { position: 'absolute', left: -40, right: -40, bottom: -60, top: 70, backgroundColor: C.paperPeach, transform: [{ rotate: '-6deg' }], borderRadius: 8 },
  illoE: { position: 'absolute' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: 20, paddingTop: 28, ...shadow(3) },
  sheetTitle: { fontSize: 24, lineHeight: 30, fontWeight: '600', textAlign: 'center' },
  second: { marginTop: 10, height: 56, borderRadius: 16, backgroundColor: C.lineSoft, alignItems: 'center', justifyContent: 'center' },
  terms: { marginTop: 16, fontSize: 13, lineHeight: 19, color: C.muted, textAlign: 'center' },
  steps: { marginTop: 18, gap: 12, alignSelf: 'stretch', maxWidth: 320, marginHorizontal: 'auto' },
});
