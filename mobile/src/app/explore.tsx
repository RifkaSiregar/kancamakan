import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput , Serif } from '../components/Text';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../components/Icon';
import { PostCard } from '../components/PostCard';
import { RoundBtn, SectionHead } from '../components/Page';
import { Card, Chip, Empty, QueryState, Small, s } from '../components/ui';
import { useQuery } from '../lib/query';
import type { Food, Post } from '../lib/types';
import { qs } from '../services/api';
import { C } from '../theme';

const SUGGEST = ['tempe', 'warteg', 'kopi', 'sarapan', 'sayur', 'camilan'];

/** Cari postingan komunitas dan database makanan sekaligus. */
export default function Explore() {
  const [q, setQ] = useState('');
  const [term, setTerm] = useState('');
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setTerm(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);
  const posts = useQuery<{ posts: Post[] }>(term ? `/api/posts${qs({ q: term, limit: 20 })}` : null);
  const foods = useQuery<{ foods: Food[] }>(term ? `/api/foods${qs({ q: term })}` : null);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/home'));

  return (
    <SafeAreaView style={s.screen}>
      <View style={[s.bar, { paddingHorizontal: 16, gap: 10 }]}>
        <RoundBtn icon="back" label="Kembali" onPress={back} />
        <View style={[st.search, focus && { borderColor: C.primary, borderWidth: 1.5 }]}>
          <Icon name="search" size={18} color={C.muted} />
          <TextInput value={q} onChangeText={setQ} autoFocus placeholder="Cari makanan atau postingan" accessibilityLabel="Cari" returnKeyType="search" bare onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} style={{ flex: 1, fontSize: 14, color: C.ink }} />
        </View>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        {!term ? (
          <>
            <Serif accessibilityRole="header" style={st.title}>Mau cari apa hari ini?</Serif>
            <Text style={st.sub}>Makanan, resep, atau cerita dari komunitas</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
              {SUGGEST.map((t) => (
                <Chip key={t} label={t} onPress={() => setQ(t)} />
              ))}
            </View>
          </>
        ) : (
          <>
            {(foods.data?.foods.length ?? 0) > 0 && (
              <>
                <SectionHead title="Di database makanan" style={{ marginTop: 12 }} />
                <Card>
                  {foods.data!.foods.slice(0, 5).map((f, i) => (
                    <Pressable key={f.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/food/[id]', params: { id: f.id } })} style={[st.row, i > 0 && { borderTopWidth: 1, borderTopColor: C.lineSoft }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 14, fontWeight: '700', color: C.ink }}>{f.name}</Text>
                        <Small>{f.portion}</Small>
                      </View>
                      <Small>±{Math.round(f.kcal)} kkal</Small>
                      <Icon name="chev" size={14} color={C.muted} />
                    </Pressable>
                  ))}
                </Card>
              </>
            )}
            <SectionHead title="Postingan komunitas" style={{ marginTop: 16 }} />
            {posts.data?.posts.length ? (
              <View style={{ gap: 12 }}>
                {posts.data.posts.map((p) => (
                  <PostCard key={p.id} p={p} />
                ))}
              </View>
            ) : (
              <QueryState
                loading={posts.loading}
                error={posts.error}
                onRetry={posts.refresh}
                empty={
                  <View style={{ marginHorizontal: -16 }}>
                    <Empty title="Belum ada yang membahas ini" body="Tanyakan ke komunitas, siapa tahu ada yang punya pengalaman." action={{ label: 'Buat pertanyaan', onPress: () => router.push({ pathname: '/compose', params: { type: 'Tanya' } }) }} />
                  </View>
                }
              />
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  search: { flex: 1, height: 48, borderRadius: 24, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14 },
  title: { marginTop: 22, fontSize: 28, lineHeight: 35, fontWeight: '600', textAlign: 'center' },
  sub: { marginTop: 6, marginBottom: 18, fontSize: 14, color: C.muted, textAlign: 'center' },
  row: { minHeight: 52, paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
});
