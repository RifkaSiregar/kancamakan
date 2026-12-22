import { router, useLocalSearchParams } from 'expo-router';
import { FlatList, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PostCard } from '../components/PostCard';
import { PageTitle } from '../components/Page';
import { Empty, QueryState, s } from '../components/ui';
import { useQuery } from '../lib/query';
import type { Post } from '../lib/types';

/** Daftar postinganku atau postingan tersimpan. */
export default function MyPosts() {
  const { type } = useLocalSearchParams<{ type?: string }>();
  const saved = type === 'saved';
  const q = useQuery<{ posts: Post[] }>(`/api/posts?${saved ? 'saved' : 'mine'}=1&limit=50`);
  return (
    <SafeAreaView style={s.screen}>
      <PageTitle back onBack={() => (router.canGoBack() ? router.back() : router.replace('/profile'))} title={saved ? 'Tersimpan' : 'Postinganku'} sub={saved ? 'Postingan yang kamu simpan' : 'Semua yang sudah kamu bagikan'} />
      <FlatList
        data={q.data?.posts ?? []}
        keyExtractor={(p) => String(p.id)}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 18, paddingBottom: 32 }}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => <PostCard p={item} />}
        refreshing={false}
        onRefresh={q.refresh}
        ListEmptyComponent={
          <QueryState
            loading={q.loading}
            error={q.error}
            onRetry={q.refresh}
            empty={saved ? <Empty title="Belum ada yang disimpan" body="Ketuk Simpan di postingan untuk menyimpannya di sini." /> : <Empty title="Belum ada postingan" body="Bagikan makananmu ke komunitas." action={{ label: 'Buat postingan', onPress: () => router.push('/compose') }} />}
          />
        }
      />
    </SafeAreaView>
  );
}
