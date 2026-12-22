import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '../../components/Icon';
import { Dashes } from '../../components/Onboarding';
import { Serif, Text, TextInput } from '../../components/Text';
import { Btn, Tap } from '../../components/ui';
import { GOALS, TOPICS } from '../../data/sample';
import type { User } from '../../lib/types';
import { api } from '../../services/api';
import { toastError, useApp } from '../../store';
import { C, shadow, TOPIC_EMOJI, TOPIC_TINT, TOUCH } from '../../theme';

const GOAL_EMOJI = ['⚖️', '🎯', '🥗'];

/** Jalur manual (3 langkah, gaya "buat profil" referensi): nama → tujuan → topik, lalu buat akun. */
export default function Goals() {
  const ins = useSafeAreaInsets();
  const setSession = useApp((st) => st.setSession);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState(GOALS[2][0]);
  const [topics, setTopics] = useState<string[]>(['Meal prep']);
  const [busy, setBusy] = useState(false);
  const nameOk = name.trim().length >= 2;
  const toggle = (t: string) => setTopics((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]));

  const enter = async () => {
    setBusy(true);
    try {
      const r = await api.post<{ token: string; user: User }>('/api/auth/guest', { name: name.trim(), goal, topics });
      setSession(r.token, r.user);
      router.dismissAll();
      router.replace('/home');
    } catch (e) {
      toastError(e);
    } finally {
      setBusy(false);
    }
  };

  const back = () => (step ? setStep(step - 1) : router.back());
  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <KeyboardAvoidingView style={[st.root, { paddingTop: ins.top + 8 }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={st.top}>
        <Tap accessibilityRole="button" accessibilityLabel="Kembali" onPress={back} style={st.round}>
          <Icon name="back" size={20} color={C.ink} stroke={2.4} />
        </Tap>
        <Dashes step={step} total={3} />
      </View>

      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, paddingBottom: 16 }} keyboardShouldPersistTaps="handled">
        {step === 0 && (
          <>
            <Serif accessibilityRole="header" style={st.title}>
              Selamat datang! Yuk kenalan dulu.
            </Serif>
            <View style={st.card}>
              <View style={st.avatar}>
                {initial ? <Serif style={{ fontSize: 40, fontWeight: '600', color: C.primary }}>{initial}</Serif> : <Icon name="user" size={40} color={C.muted} stroke={1.8} />}
                <View style={st.plus}>
                  <Icon name="plus" size={14} color={C.onPrimary} stroke={3} />
                </View>
              </View>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Nama panggilanmu"
                maxLength={24}
                autoFocus
                style={st.nameInput}
                accessibilityLabel="Nama panggilan"
                returnKeyType="next"
                onSubmitEditing={() => nameOk && setStep(1)}
              />
              <Text style={st.hint}>Ditampilkan di komunitas. Tidak perlu email atau kata sandi.</Text>
            </View>
          </>
        )}

        {step === 1 && (
          <>
            <Serif accessibilityRole="header" style={st.title}>
              Apa tujuanmu sekarang?
            </Serif>
            <View accessibilityRole="radiogroup" accessibilityLabel="Tujuan" style={{ gap: 12, marginTop: 8 }}>
              {GOALS.map(([g, sub], n) => {
                const on = goal === g;
                return (
                  <Tap
                    key={g}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    onPress={() => {
                      setGoal(g);
                      setStep(2); // seperti referensi: ketuk pilihan langsung lanjut
                    }}
                    style={[st.option, on && st.optionOn]}
                    scale={0.98}
                  >
                    <Text style={{ fontSize: 26 }}>{GOAL_EMOJI[n] ?? '✨'}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 16.5, fontWeight: '600', color: C.ink }}>{g}</Text>
                      <Text style={{ marginTop: 2, fontSize: 14, color: C.muted }}>{sub}</Text>
                    </View>
                  </Tap>
                );
              })}
            </View>
          </>
        )}

        {step === 2 && (
          <>
            <Serif accessibilityRole="header" style={st.title}>
              Topik apa yang kamu minati?
            </Serif>
            <View style={[st.card, { paddingBottom: 26 }]}>
              <View style={[st.avatar, { width: 72, height: 72, borderRadius: 20 }]}>
                <Serif style={{ fontSize: 30, fontWeight: '600', color: C.primary }}>{initial || '🙂'}</Serif>
              </View>
              <Serif style={{ marginTop: 10, fontSize: 22, fontWeight: '600' }}>{name.trim() || 'Kamu'}</Serif>
              <Text style={[st.hint, { marginTop: 4, marginBottom: 16 }]}>Pilih minimal satu. Bisa diubah kapan saja.</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                {TOPICS.map((t) => {
                  const on = topics.includes(t);
                  const tint = TOPIC_TINT[t]?.[1] ?? C.chipAqua;
                  return (
                    <Tap
                      key={t}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: on }}
                      onPress={() => toggle(t)}
                      style={[st.chip, { backgroundColor: on ? tint : C.lineSoft, borderColor: on ? 'transparent' : C.line }]}
                      scale={0.95}
                    >
                      <Text style={{ fontSize: 14 }}>{TOPIC_EMOJI[t]}</Text>
                      <Text style={{ fontSize: 14.5, fontWeight: '600', color: on ? C.ink : C.muted }}>{t}</Text>
                    </Tap>
                  );
                })}
              </View>
            </View>
          </>
        )}
      </ScrollView>

      <View style={{ paddingHorizontal: 20, paddingBottom: ins.bottom + 16 }}>
        {step === 0 && <Btn title="Lanjut" disabled={!nameOk} onPress={() => setStep(1)} style={{ height: 56 }} />}
        {step === 2 && (
          <>
            <Btn title="Masuk ke komunitas" disabled={!topics.length} loading={busy} onPress={enter} style={{ height: 56 }} />
            <Tap accessibilityRole="link" onPress={() => router.push('/rules')} style={{ minHeight: TOUCH, justifyContent: 'center' }}>
              <Text style={st.hint}>
                Dengan melanjutkan, kamu setuju dengan <Text style={{ color: C.primary, fontWeight: '700' }}>Aturan Komunitas</Text>.
              </Text>
            </Tap>
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  top: { height: 52, alignItems: 'center', justifyContent: 'center' },
  round: { position: 'absolute', left: 16, width: TOUCH, height: TOUCH, borderRadius: TOUCH / 2, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow(1) },
  title: { marginTop: 28, marginBottom: 20, fontSize: 28, lineHeight: 35, fontWeight: '600', textAlign: 'center', paddingHorizontal: 12 },
  card: { backgroundColor: C.surface, borderRadius: 30, padding: 20, paddingTop: 24, alignItems: 'center', ...shadow(2) },
  avatar: { width: 96, height: 96, borderRadius: 26, backgroundColor: C.lineSoft, alignItems: 'center', justifyContent: 'center' },
  plus: { position: 'absolute', right: -4, bottom: -4, width: 28, height: 28, borderRadius: 14, backgroundColor: C.primary, borderWidth: 3, borderColor: C.surface, alignItems: 'center', justifyContent: 'center' },
  nameInput: { alignSelf: 'stretch', marginTop: 18, paddingVertical: 10, fontSize: 24, textAlign: 'center', color: C.ink, borderBottomWidth: 1, borderStyle: 'dashed', borderBottomColor: C.dashed },
  hint: { marginTop: 10, fontSize: 13, lineHeight: 19, color: C.muted, textAlign: 'center' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 84, backgroundColor: C.surface, borderRadius: 26, paddingHorizontal: 20, paddingVertical: 16, borderWidth: 2, borderColor: 'transparent', ...shadow(1) },
  optionOn: { borderColor: C.primary },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1 },
});
