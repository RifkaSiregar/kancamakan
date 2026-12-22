import { router } from 'expo-router';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FeedPost } from '../../components/FeedPost';
import { Icon } from '../../components/Icon';
import { Serif, Text } from '../../components/Text';
import { Empty, Grad, PostSkeleton, QueryState, Tap, s } from '../../components/ui';
import { TOPICS } from '../../data/sample';
import { invalidate, mutate, useQuery } from '../../lib/query';
import type { Post } from '../../lib/types';
import { api, qs } from '../../services/api';
import { toastError, useApp } from '../../store';
import { C, TOPIC_EMOJI, TOPIC_TINT, TOUCH, shadow } from '../../theme';

type Feed = { posts: Post[]; next: number | null };

const TILE = 58;

/** Ubin topik (filter) gaya ubin makanan pastel di layar sambutan. */
function TopicTile({ label, on, onPress, children, a11y, dashed }: { label: string; on?: boolean; onPress: () => void; children: ReactNode; a11y: string; dashed?: boolean }) {
  return (
    <Tap accessibilityRole="button" accessibilityLabel={a11y} accessibilityState={{ selected: !!on }} onPress={onPress} scale={0.94} style={{ width: TILE + 14, alignItems: 'center' }}>
      <View style={[st.tile, dashed && st.tileDashed, on && st.tileOn]}>{children}</View>
      <Text style={[st.tileLbl, on && { color: C.primary, fontWeight: '700' }]} numberOfLines={1}>
        {label}
      </Text>
    </Tap>
  );
}

export default function Home() {
  const { filter, setFilter, user } = useApp();
  const key = `/api/posts${qs({ topic: filter === 'Untukmu' ? '' : filter })}`;
  const feed = useQuery<Feed>(key);
  const meQ = useQuery<{ stats: { unread?: number } }>('/api/me');
  const [more, setMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const ins = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const titleSize = width < 400 ? 22 : 26;

  const posts = feed.data?.posts ?? [];
  const unread = meQ.data?.stats?.unread ?? 0;

  const loadMore = async () => {
    const next = feed.data?.next;
    if (!next || more) return;
    setMore(true);
    try {
      const r = await api.get<Feed>(`/api/posts${qs({ topic: filter === 'Untukmu' ? '' : filter, before: next })}`);
      mutate<Feed>(key, (d) => ({ posts: [...d.posts, ...r.posts.filter((p) => !d.posts.some((x) => x.id === p.id))], next: r.next }));
    } catch (e) {
      toastError(e);
    } finally {
      setMore(false);
    }
  };

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([feed.refresh(), meQ.refresh()]);
    setRefreshing(false);
  }, [feed, meQ]);

  // Segarkan feed berkala (postingan & tanggapan baru dari anggota lain).
  useEffect(() => {
    const t = setInterval(() => invalidate(key), 60_000);
    return () => clearInterval(t);
  }, [key]);

  const header = (
    <View>
      {/* Bilah atas: sapaan (kiri), cari & notifikasi (kanan) */}
      <View style={[st.top, { paddingTop: ins.top + 8 }]}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={st.hello} numberOfLines={1}>
            Halo, {user?.name?.split(' ')[0] ?? 'teman'} 👋
          </Text>
          <Serif accessibilityRole="header" style={[st.title, { fontSize: titleSize, lineHeight: titleSize * 1.27 }]} numberOfLines={1}>
            Makan apa hari ini?
          </Serif>
        </View>
        <Tap accessibilityRole="button" accessibilityLabel="Cari" onPress={() => router.push('/explore')} style={st.round} scale={0.92}>
          <Icon name="search" size={20} color={C.ink} stroke={2.2} />
        </Tap>
        <Tap accessibilityRole="button" accessibilityLabel={unread ? `Notifikasi, ${unread} baru` : 'Notifikasi'} onPress={() => router.push('/notifications')} style={st.round} scale={0.92}>
          <Icon name="bell" size={20} color={C.ink} stroke={2.2} />
          {unread > 0 && (
            <View style={st.badge}>
              <Text style={{ fontSize: 10, fontWeight: '800', color: C.onPrimary }}>{unread > 9 ? '9+' : unread}</Text>
            </View>
          )}
        </Tap>
      </View>

      {/* Topik sebagai filter, diawali tombol buat postingan */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.tiles} accessibilityLabel="Topik">
        <TopicTile label="Bagikan" a11y="Buat postingan baru" dashed onPress={() => router.push('/compose')}>
          <Icon name="plus" size={24} color={C.primary} stroke={2.6} />
        </TopicTile>
        {['Untukmu', ...TOPICS].map((t) => {
          const tint = TOPIC_TINT[t] ?? [C.primarySoft, C.primaryTint];
          return (
            <TopicTile key={t} label={t} a11y={`Topik ${t}`} on={filter === t} onPress={() => setFilter(t)}>
              <Grad from={tint[0]} to={tint[1]} style={st.tileFill}>
                <Text style={{ fontSize: 26 }}>{TOPIC_EMOJI[t] ?? '🍽️'}</Text>
              </Grad>
            </TopicTile>
          );
        })}
      </ScrollView>
      <Text style={st.sec}>{filter === 'Untukmu' ? 'Dari komunitas' : `${TOPIC_EMOJI[filter] ?? ''} ${filter}`}</Text>
    </View>
  );

  return (
    <View style={s.screen}>
      <FlatList
        data={posts}
        keyExtractor={(p) => String(p.id)}
        ListHeaderComponent={header}
        renderItem={({ item }) => <FeedPost p={item} />}
        ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
        ListEmptyComponent={
          <View style={{ paddingHorizontal: 16, paddingTop: 14 }}>
            <QueryState
              loading={feed.loading && !feed.data}
              error={feed.data ? undefined : feed.error}
              onRetry={feed.refresh}
              skeleton={
                <View style={{ gap: 14 }}>
                  <PostSkeleton />
                  <PostSkeleton />
                </View>
              }
              empty={<Empty emoji={TOPIC_EMOJI[filter] ?? '🍽️'} title="Belum ada postingan di topik ini" body="Jadilah yang pertama membagikan makananmu." action={{ label: 'Buat postingan', onPress: () => router.push('/compose') }} />}
            />
          </View>
        }
        ListFooterComponent={more ? <ActivityIndicator color={C.primary} style={{ margin: 16 }} /> : undefined}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        refreshing={refreshing}
        onRefresh={refresh}
        contentContainerStyle={{ paddingBottom: 140 }}
      />
    </View>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingBottom: 6 },
  hello: { fontSize: 14, color: C.muted, fontWeight: '500' },
  title: { fontSize: 26, lineHeight: 33, fontWeight: '600', marginTop: 1 },
  round: { width: TOUCH, height: TOUCH, borderRadius: TOUCH / 2, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow(1) },
  badge: { position: 'absolute', top: -2, right: -2, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: C.heart, borderWidth: 2, borderColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  tiles: { paddingHorizontal: 9, paddingTop: 12, paddingBottom: 4, gap: 2 },
  tile: { width: TILE + 6, height: TILE + 6, borderRadius: 22, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  tileOn: { borderColor: C.primary },
  tileDashed: { borderStyle: 'dashed', borderColor: C.dashed, backgroundColor: C.surface, borderWidth: 1.5 },
  tileFill: { width: TILE, height: TILE, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  tileLbl: { marginTop: 5, fontSize: 11.5, color: C.text, maxWidth: TILE + 14, textAlign: 'center' },
  sec: { marginHorizontal: 16, marginTop: 16, marginBottom: 10, fontSize: 19, fontWeight: '700', color: C.ink },
});
