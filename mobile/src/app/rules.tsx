import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageTitle } from '../components/Page';
import { Benefits, Small, s } from '../components/ui';
import { C, R, shadow } from '../theme';

export default function Rules() {
  return (
    <SafeAreaView style={s.screen}>
      <PageTitle back onBack={() => (router.canGoBack() ? router.back() : router.replace('/profile'))} title="Aturan komunitas" sub="Tempat saling mendukung untuk hidup lebih sehat. Supaya tetap nyaman untuk semua:" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}>
        <View style={{ marginTop: 12, backgroundColor: C.surface, borderRadius: R.card, paddingHorizontal: 18, paddingBottom: 14, ...shadow(1) }}>
        <Benefits
          items={[
            ['Saling menghargai', 'Tidak ada komentar tentang bentuk tubuh orang lain, ejekan, atau perundungan.'],
            ['Tanpa saran diet berbahaya', 'Dilarang mempromosikan obat pelangsing, puasa ekstrem, memuntahkan makanan, atau target berat badan ekstrem.'],
            ['Bukan saran medis', 'Pengalaman pribadi boleh dibagikan, tapi untuk kondisi kesehatan tetap konsultasikan ke tenaga kesehatan.'],
            ['Tanpa spam & promosi', 'Jualan produk atau tautan promosi akan dihapus.'],
            ['Laporkan & blokir', 'Laporkan postingan yang melanggar. Postingan yang dilaporkan banyak orang disembunyikan otomatis.'],
          ]}
        />
        </View>
        <Small style={{ marginTop: 14, textAlign: 'center' }}>Postingan dari “Asisten CalMates” dibuat otomatis (sebagian dengan AI) berdasarkan database makanan dan tips CalMates.</Small>
      </ScrollView>
    </SafeAreaView>
  );
}
