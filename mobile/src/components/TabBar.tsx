import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, shadow, TOUCH } from '../theme';
import { Icon, IconName } from './Icon';
import { FadeOut } from './Onboarding';

const TABS: Record<string, { label: string; icon: IconName }> = {
  home: { label: 'Beranda', icon: 'home' },
  challenges: { label: 'Tantangan', icon: 'flag' },
  foods: { label: 'Makanan', icon: 'fork' },
  profile: { label: 'Profil', icon: 'user' },
};

type Props = { state: { index: number; routes: { key: string; name: string }[] } };

/**
 * Tab bar gaya referensi: ikon tanpa label di atas latar yang memudar,
 * tombol + teal besar menonjol di tengah (buat postingan).
 */
export function TabBar({ state }: Props) {
  const ins = useSafeAreaInsets();
  const items = state.routes.map((r, i) => ({ r, i, meta: TABS[r.name] })).filter((x) => x.meta);
  const half = Math.ceil(items.length / 2);
  const pb = Math.max(ins.bottom, 12);

  const tab = ({ r, i, meta }: (typeof items)[number]) => {
    const on = state.index === i;
    return (
      <Pressable
        key={r.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: on }}
        accessibilityLabel={meta.label}
        onPress={() => {
          if (!on) router.navigate(`/${r.name}` as never);
        }}
        style={({ pressed }) => [st.tab, pressed && { opacity: 0.6 }]}
      >
        <Icon name={meta.icon} size={26} color={on ? C.primary : C.muted} stroke={on ? 2.4 : 2} />
        <View style={[st.dot, on && { backgroundColor: C.primary }]} />
      </Pressable>
    );
  };

  return (
    <View pointerEvents="box-none" style={[st.wrap, { paddingBottom: pb }]}>
      {/* Latar solid di bawah ikon, memudar di atasnya supaya konten tidak terlihat di belakang ikon */}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: C.bg }]} />
      <FadeOut style={{ top: -44, bottom: '100%' }} />
      <View style={st.bar}>
        {items.slice(0, half).map(tab)}
        <View style={{ width: 84 }} />
        {items.slice(half).map(tab)}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Buat postingan"
        onPress={() => router.push('/compose')}
        style={({ pressed }) => [st.fab, { bottom: pb + 4 }, pressed && { transform: [{ scale: 0.94 }] }]}
      >
        <Icon name="plus" size={30} color={C.onPrimary} stroke={2.6} />
      </Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 18, alignItems: 'center' },
  bar: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', height: 56 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, minHeight: TOUCH, height: 56 },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: 'transparent' },
  fab: { position: 'absolute', width: 68, height: 68, borderRadius: 34, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', ...shadow(3, C.primary) },
});
