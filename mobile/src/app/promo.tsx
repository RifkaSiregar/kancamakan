import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Serif, Text } from '../components/Text';
import { Logo } from '../components/Logo';
import { PageTitle } from '../components/Page';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../components/Icon';
import { Plate } from '../components/Plate';
import { Btn, Grad, LinkBtn, Small, Tap, s } from '../components/ui';
import { PRICE_MONTH_EQ, PRICE_YEAR } from '../data/sample';
import { mutate, useQuery } from '../lib/query';
import { api } from '../services/api';
import { toast, toastError, useApp } from '../store';
import { C, R, shadow } from '../theme';

type Premium = { interested: boolean; count: number };

/** Pratinjau fitur Premium (belum tersedia) + pendaftaran minat yang tersimpan di server. */
export default function Promo() {
  const watchedDemo = useApp((st) => st.watchedDemo);
  const q = useQuery<Premium>('/api/premium');
  const [busy, setBusy] = useState(false);
  const interested = q.data?.interested ?? false;

  const toggle = async () => {
    setBusy(true);
    try {
      const r = await api.post<Premium>('/api/premium/interest');
      mutate<Premium>('/api/premium', () => r);
      if (r.interested) router.replace('/waitlist');
      else toast('Kamu tidak lagi terdaftar tertarik');
    } catch (e) {
      toastError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={s.screen}>
      <PageTitle close onBack={() => (router.canGoBack() ? router.back() : router.replace('/home'))} />
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 16, paddingBottom: 8 }}>
        <View style={{ alignItems: 'center' }}>
          <Logo size={56} />
          <Serif accessibilityRole="header" style={st.title}>
            Nikmati CalMates sepenuhnya
          </Serif>
          <Text style={{ marginTop: 6, fontSize: 16, color: C.muted, textAlign: 'center' }}>Segera hadir. Komunitas tetap gratis.</Text>
          {q.data ? <Text style={{ marginTop: 8, fontSize: 14, fontWeight: '600', color: C.ink }}>{q.data.count} orang sudah tertarik</Text> : null}
        </View>

        <Tap accessibilityRole="button" accessibilityLabel="Putar video demo" onPress={() => router.push('/demo')} style={st.video} scale={0.98}>
          <Grad from={C.tilePeach} to={C.tileButter} style={StyleSheet.absoluteFill} />
          <View style={st.phone}>
            <Plate size={96} />
            <View style={st.scanCorner} />
            <View style={st.scanCornerR} />
          </View>
          {['🍛', '📊', '✅'].map((e, i) => (
            <View key={e} style={[st.float, [{ left: 30, top: 40 }, { right: 30, top: 58 }, { right: 56, bottom: 40 }][i]]}>
              <Text style={{ fontSize: 22 }}>{e}</Text>
            </View>
          ))}
          <View style={st.play}>
            <Icon name="play" size={22} color={C.onPrimary} fill={C.onPrimary} stroke={2} />
          </View>
          <View style={st.tagTop}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: C.ink }}>{watchedDemo ? 'Putar lagi · 30 detik' : 'Demo 30 detik'}</Text>
          </View>
        </Tap>

        <View style={st.list}>
          {[
            'Catat makan cukup dari foto',
            'Pilih dari 3 tebakan nama makanan',
            'Rencana menu 7 hari + daftar belanja',
            'Ringkasan harian & laporan mingguan',
            'Disusun dari Rencana Sehatku-mu',
          ].map((t) => (
            <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Icon name="check" size={18} color={C.primary} stroke={2.6} />
              <Text style={{ flex: 1, fontSize: 15.5, color: C.ink }}>{t}</Text>
            </View>
          ))}
        </View>

        <View style={st.priceCard}>
          <View style={st.badge}>
            <Text style={{ fontSize: 11.5, fontWeight: '700', color: C.onPrimary }}>Contoh harga</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: C.ink }}>Tahunan</Text>
            <Text style={{ fontSize: 17, color: C.ink, marginTop: 2 }}>{PRICE_YEAR}</Text>
            <Small style={{ marginTop: 2 }}>{PRICE_MONTH_EQ}</Small>
          </View>
          <View style={st.radioOn}>
            <Icon name="check" size={14} color={C.onPrimary} stroke={3} />
          </View>
        </View>

        <View style={{ flex: 1, minHeight: 16 }} />
        <Btn title={interested ? 'Kamu sudah terdaftar tertarik ✓' : 'Saya tertarik, kabari saya'} variant={interested ? 'secondary' : 'primary'} loading={busy} onPress={interested ? () => toast('Kami kabari saat Premium tersedia') : toggle} style={{ height: 56 }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 4 }}>
          {interested ? <LinkBtn title="Batalkan minat" muted onPress={toggle} /> : <LinkBtn title="Belum sekarang" onPress={() => router.back()} />}
          <LinkBtn title="Aturan komunitas" onPress={() => router.push('/rules')} />
        </View>
        <Small style={{ textAlign: 'center', marginBottom: 8 }}>Fitur belum tersedia dan belum ada pembayaran.</Small>
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  title: { marginTop: 14, fontSize: 32, lineHeight: 38, fontWeight: '600', textAlign: 'center', paddingHorizontal: 16 },
  video: { marginTop: 20, height: 210, borderRadius: R.hero, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  phone: { width: 124, height: 146, borderRadius: 24, backgroundColor: C.surface, borderWidth: 4, borderColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center', ...shadow(2) },
  scanCorner: { position: 'absolute', left: 10, top: 10, width: 18, height: 18, borderColor: C.primary, borderTopWidth: 3, borderLeftWidth: 3, borderRadius: 4 },
  scanCornerR: { position: 'absolute', right: 10, top: 10, width: 18, height: 18, borderColor: C.primary, borderTopWidth: 3, borderRightWidth: 3, borderRadius: 4 },
  float: { position: 'absolute', width: 46, height: 46, borderRadius: 23, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow(2) },
  play: { position: 'absolute', width: 56, height: 56, borderRadius: 28, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: 'rgba(255,255,255,0.9)', ...shadow(2, C.primary) },
  tagTop: { position: 'absolute', left: 14, top: 14, backgroundColor: C.surface, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  list: { marginTop: 16, backgroundColor: C.surface, borderRadius: R.card, padding: 20, gap: 14, ...shadow(1) },
  priceCard: { marginTop: 22, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 20, borderWidth: 2, borderColor: C.primary, backgroundColor: C.surface },
  badge: { position: 'absolute', top: -12, left: 16, backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  radioOn: { width: 28, height: 28, borderRadius: 14, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
});
