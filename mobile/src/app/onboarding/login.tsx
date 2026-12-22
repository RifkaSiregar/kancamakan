import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fieldStyle, OnbHeader } from '../../components/Onboarding';
import { Serif, Text, TextInput } from '../../components/Text';
import { Btn } from '../../components/ui';
import { clearCache } from '../../lib/query';
import type { User } from '../../lib/types';
import { api } from '../../services/api';
import { registerPushToken } from '../../services/notify';
import { toast, toastError, useApp } from '../../store';
import { C } from '../../theme';

/** Masuk ke akun yang sudah diamankan (nama pengguna + kata sandi), gaya "masuk dengan email" referensi. */
export default function Login() {
  const ins = useSafeAreaInsets();
  const setSession = useApp((st) => st.setSession);
  const [handle, setHandle] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const ok = handle.trim().length >= 3 && password.length >= 8;

  const go = async () => {
    setBusy(true);
    try {
      const r = await api.post<{ token: string; user: User }>('/api/auth/login', { handle: handle.trim(), password });
      clearCache();
      setSession(r.token, r.user);
      registerPushToken();
      router.dismissAll();
      router.replace('/home');
      toast(`Selamat datang kembali, ${r.user.name}!`);
    } catch (e) {
      toastError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={[st.root, { paddingTop: ins.top + 8 }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <OnbHeader onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingBottom: ins.bottom + 16 }} keyboardShouldPersistTaps="handled">
        <Serif accessibilityRole="header" style={st.title}>
          Masuk ke akunmu
        </Serif>
        <Text style={st.body}>Pakai nama pengguna dan kata sandi yang kamu buat di Profil → Amankan akun.</Text>

        <View style={{ gap: 12, marginTop: 24 }}>
          <TextInput value={handle} onChangeText={setHandle} autoCapitalize="none" autoCorrect={false} autoFocus placeholder="Nama pengguna, mis. rani.sehat" style={fieldStyle} accessibilityLabel="Nama pengguna" textContentType="username" returnKeyType="next" />
          <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Kata sandi (min. 8 karakter)" style={fieldStyle} accessibilityLabel="Kata sandi" textContentType="password" returnKeyType="go" onSubmitEditing={() => ok && go()} />
          <Btn title="Masuk" disabled={!ok} loading={busy} onPress={go} style={{ height: 56, marginTop: 4 }} />
        </View>

        <View style={{ flex: 1, minHeight: 24 }} />
        <Text style={st.foot}>Belum pernah mengamankan akun? Akun tamu hanya tersimpan di perangkat tempat kamu mendaftar.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  title: { marginTop: 24, fontSize: 30, lineHeight: 37, fontWeight: '600', textAlign: 'center' },
  body: { marginTop: 8, fontSize: 14.5, lineHeight: 21, color: C.muted, textAlign: 'center', paddingHorizontal: 8 },
  foot: { fontSize: 12.5, lineHeight: 18, color: C.muted, textAlign: 'center' },
});
