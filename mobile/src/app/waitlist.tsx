import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../components/Icon';
import { WarmGlow } from '../components/Onboarding';
import { Serif, Text } from '../components/Text';
import { Btn, Small, s } from '../components/ui';
import { useQuery } from '../lib/query';
import type { ChallengeWeek } from '../lib/types';
import { thisWeek } from '../store';
import { C, R, shadow } from '../theme';

/** Konfirmasi minat Premium, gaya layar sukses referensi (lingkaran centang di atas cahaya hangat). */
export default function Waitlist() {
  const week = thisWeek();
  const ch = useQuery<ChallengeWeek>(`/api/challenges/current?from=${week[0].key}`);
  return (
    <SafeAreaView style={[s.screen, { paddingHorizontal: 20, overflow: 'hidden' }]}>
      <WarmGlow style={{ top: '15%', bottom: '25%' }} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={st.check}>
          <Icon name="check" size={52} color={C.onPrimary} stroke={3} />
        </View>
        <Serif accessibilityRole="header" style={{ marginTop: 26, fontSize: 32, lineHeight: 38, fontWeight: '600', textAlign: 'center' }}>
          Terima kasih!
        </Serif>
        <Text style={{ marginTop: 8, color: C.muted, lineHeight: 22, fontSize: 15, maxWidth: 320, textAlign: 'center' }}>Minatmu sudah kami catat. Kami kabari saat CalMates Premium tersedia. Sementara itu, komunitas tetap gratis.</Text>
        {ch.data && (
          <View style={st.card}>
            <Small style={{ fontWeight: '600' }}>Selagi menunggu</Small>
            <Text style={{ fontSize: 16, fontWeight: '700', color: C.ink, marginTop: 2 }}>Ikuti tantangan “{ch.data.current.title}”</Text>
            <Small>{ch.data.days.length} dari 7 hari selesai</Small>
          </View>
        )}
      </View>
      <Btn title="Kembali ke komunitas" onPress={() => router.dismissTo('/home')} style={{ marginBottom: 18, height: 56 }} />
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  check: { width: 120, height: 120, borderRadius: 60, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', ...shadow(3, C.primary) },
  card: { marginTop: 24, alignSelf: 'stretch', paddingHorizontal: 18, paddingVertical: 16, borderRadius: R.card, backgroundColor: C.surface, ...shadow(1) },
});
