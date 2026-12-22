import { router } from 'expo-router';
import { ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { C, shadow, TOUCH } from '../theme';
import { Icon, IconName } from './Icon';
import { Serif, Text } from './Text';
import { Tap } from './ui';

/** Tombol bundar putih (kembali, tutup, aksi ikon) seperti pada referensi. */
export function RoundBtn({ icon, label, onPress, style, color = C.ink }: { icon: IconName; label: string; onPress: () => void; style?: StyleProp<ViewStyle>; color?: string }) {
  return (
    <Tap accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={4} scale={0.92} style={[st.round, style]}>
      <Icon name={icon} size={20} color={color} stroke={2.4} />
    </Tap>
  );
}

export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/home'));

/**
 * Kepala halaman: baris tombol (kembali/tutup di kiri, judul kecil di tengah, aksi di kanan),
 * lalu judul serif besar di tengah dan subjudul abu-abu.
 */
export function PageTitle({
  title,
  sub,
  back,
  close,
  onBack = goBack,
  small,
  right,
  style,
}: {
  title?: string;
  sub?: string;
  back?: boolean;
  close?: boolean;
  onBack?: () => void;
  /** Judul kecil di bilah atas (gaya "Create Goal"). */
  small?: string;
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const hasBar = back || close || small || right;
  return (
    <View style={style}>
      {hasBar ? (
        <View style={st.bar}>
          {back || close ? <RoundBtn icon={close ? 'close' : 'back'} label={close ? 'Tutup' : 'Kembali'} onPress={onBack} style={{ position: 'absolute', left: 16 }} /> : null}
          {small ? (
            <Text style={st.small} numberOfLines={1}>
              {small}
            </Text>
          ) : null}
          {right ? <View style={{ position: 'absolute', right: 16, flexDirection: 'row', gap: 8 }}>{right}</View> : null}
        </View>
      ) : null}
      {title ? (
        <Serif accessibilityRole="header" style={[st.title, !hasBar && { marginTop: 14 }]}>
          {title}
        </Serif>
      ) : null}
      {sub ? <Text style={st.sub}>{sub}</Text> : null}
    </View>
  );
}

/** Judul bagian (sans tebal) + deskripsi abu-abu + aksi opsional di kanan. */
export function SectionHead({ title, sub, action, style }: { title: string; sub?: string; action?: { label: string; onPress: () => void }; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ marginTop: 22, marginBottom: 10 }, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text accessibilityRole="header" style={st.secTitle}>
          {title}
        </Text>
        {action ? (
          <Tap accessibilityRole="link" onPress={action.onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: TOUCH }}>
            <Text style={{ fontSize: 15, fontWeight: '600', color: C.primary }}>{action.label}</Text>
            <Icon name="chev" size={14} color={C.primary} stroke={2.6} />
          </Tap>
        ) : null}
      </View>
      {sub ? <Text style={st.secSub}>{sub}</Text> : null}
    </View>
  );
}

/** Kartu putih membulat dengan bayangan lembut. */
export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[st.panel, style]}>{children}</View>;
}

const st = StyleSheet.create({
  round: { width: TOUCH, height: TOUCH, borderRadius: TOUCH / 2, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow(1) },
  bar: { height: 56, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 70 },
  small: { fontSize: 15, fontWeight: '600', color: C.ink },
  title: { marginTop: 10, fontSize: 30, lineHeight: 37, fontWeight: '600', textAlign: 'center', paddingHorizontal: 24 },
  sub: { marginTop: 6, fontSize: 14.5, lineHeight: 21, color: C.muted, textAlign: 'center', paddingHorizontal: 28 },
  secTitle: { fontSize: 18, fontWeight: '700', color: C.ink, letterSpacing: -0.2 },
  secSub: { marginTop: 2, fontSize: 14, lineHeight: 20, color: C.muted },
  panel: { backgroundColor: C.surface, borderRadius: 26, padding: 18, ...shadow(1) },
});
