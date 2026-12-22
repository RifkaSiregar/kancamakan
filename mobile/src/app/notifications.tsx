import { router } from 'expo-router';
import { useEffect } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../components/Text';
import { PageTitle } from '../components/Page';
import { Avatar, Empty, QueryState, Tap, s } from '../components/ui';
import { invalidate, useQuery } from '../lib/query';
import type { AppNotification } from '../lib/types';
import { api } from '../services/api';
import { ago } from '../store';
import { C, shadow } from '../theme';

const ICON: Record<string, string> = { comment: '💬', reply: '💬', like: '❤️' };

/** Kotak notifikasi: tanggapan dan suka dari anggota komunitas. */
export default function NotificationsScreen() {
  const q = useQuery<{ notifications: AppNotification[]; unread: number }>('/api/notifications');
  const list = q.data?.notifications ?? [];

  // Tandai semua terbaca setelah dibuka (tampilan tetap menyorot yang baru sampai layar ditutup).
  useEffect(() => {
    if (!q.data?.unread) return;
    api.post('/api/notifications/read').then(() => invalidate('/api/me')).catch(() => {});
  }, [q.data?.unread]);

  return (
    <SafeAreaView style={s.screen}>
      <PageTitle back title="Notifikasi" sub="Tanggapan dan suka dari komunitas" />
      <FlatList
        data={list}
        keyExtractor={(n) => String(n.id)}
        contentContainerStyle={{ padding: 16, paddingTop: 18, paddingBottom: 32, gap: 10 }}
        refreshing={false}
        onRefresh={q.refresh}
        renderItem={({ item: n }) => (
          <Tap accessibilityRole="button" disabled={!n.postId} onPress={() => n.postId && router.push({ pathname: '/post/[id]', params: { id: String(n.postId) } })} style={[st.row, !n.read && st.unread]} scale={0.98}>
            <View>
              <Avatar ini={n.actor?.initials ?? '?'} tone="green" size={42} />
              <View style={st.badge}>
                <Text style={{ fontSize: 11 }}>{ICON[n.type] ?? '🔔'}</Text>
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14.5, lineHeight: 20, color: C.ink, fontWeight: n.read ? '500' : '700' }}>{n.text}</Text>
              <Text style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{ago(n.createdAt)}</Text>
            </View>
            {!n.read && <View style={st.dot} />}
          </Tap>
        )}
        ListEmptyComponent={<QueryState loading={q.loading} error={q.error} onRetry={q.refresh} empty={<Empty emoji="🔔" title="Belum ada notifikasi" body="Saat ada yang menanggapi atau menyukai postinganmu, kabarnya muncul di sini." />} />}
      />
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 22, backgroundColor: C.surface, borderWidth: 1, borderColor: C.lineSoft },
  unread: { backgroundColor: C.primarySoft, borderWidth: 1, borderColor: C.primaryTint },
  badge: { position: 'absolute', right: -4, bottom: -4, width: 22, height: 22, borderRadius: 11, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow(1) },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.primary },
});
