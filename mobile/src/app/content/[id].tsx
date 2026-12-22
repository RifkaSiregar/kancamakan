import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Serif, Text } from '../../components/Text';
import { PageTitle } from '../../components/Page';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../../components/Icon';
import { Btn, Empty, Grad, QueryState, Small, s } from '../../components/ui';
import { useQuery } from '../../lib/query';
import type { ContentItem } from '../../lib/types';
import { C, R, shadow } from '../../theme';

/** Pembaca konten (newsletter/artikel dan video contoh) dari Rencana Sehatku. */
export default function ContentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const q = useQuery<{ content: ContentItem }>(`/api/content/${id}`);
  const c = q.data?.content;
  const [playing, setPlaying] = useState(false);

  if (!c || c.premium) {
    return (
      <SafeAreaView style={s.screen}>
        <PageTitle back />
        <QueryState loading={q.loading} error={q.error} onRetry={q.refresh} empty={<Empty title={c ? 'Konten Premium' : 'Konten tidak ditemukan'} body={c ? 'Konten ini akan tersedia untuk pelanggan Premium.' : 'Mungkin sudah dipindahkan.'} />} />
      </SafeAreaView>
    );
  }

  const video = c.type === 'video';

  return (
    <SafeAreaView style={s.screen}>
      <PageTitle back small={video ? 'Video' : 'Bacaan'} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32 }}>
        <Pressable disabled={!video} accessibilityRole={video ? 'button' : undefined} accessibilityLabel={video ? (playing ? 'Jeda video' : 'Putar video') : undefined} onPress={() => setPlaying((p) => !p)}>
          <Grad from={c.g[0]} to={c.g[1]} style={[st.hero, video && { height: 210 }]}>
            {video && (
              <>
                <View style={st.play}>
                  <Icon name={playing ? 'pause' : 'play'} size={24} color={C.dark} fill={playing ? 'none' : C.dark} stroke={2.4} />
                </View>
                <Text style={st.lbl}>{playing ? 'Memutar video contoh…' : `Video contoh · ${c.minutes} mnt`}</Text>
              </>
            )}
          </Grad>
        </Pressable>
        <View style={st.meta}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: C.primary }}>
            {video ? 'Video' : 'Newsletter'} · {c.topic} · {c.minutes} mnt
          </Text>
        </View>
        <Serif accessibilityRole="header" style={{ marginTop: 10, fontSize: 28, lineHeight: 35, fontWeight: '600' }}>{c.title}</Serif>
        <Text style={{ marginTop: 10, fontSize: 15.5, lineHeight: 24, color: C.muted }}>{c.summary}</Text>
        {video && <Serif style={{ marginTop: 20, marginBottom: 10, fontSize: 20, fontWeight: '600' }}>Ringkasan video</Serif>}
        <View style={{ gap: 12, marginTop: video ? 0 : 18, backgroundColor: C.surface, borderRadius: R.card, padding: 18, ...shadow(1) }}>
          {(c.body ?? []).map((p, i) => (
            <Text key={i} style={{ fontSize: 15, lineHeight: 24, color: C.ink }}>
              {video ? `${i + 1}. ` : ''}
              {p}
            </Text>
          ))}
        </View>
        <Small style={{ marginTop: 16, textAlign: 'center' }}>Konten contoh. Informasi umum, bukan pengganti konsultasi medis.</Small>
        {<Btn title="Diskusikan di komunitas" variant="secondary" style={{ marginTop: 16 }} onPress={() => router.push({ pathname: '/compose', params: { type: 'Bagikan', topic: c.topic } })} />}
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  hero: { height: 150, borderRadius: R.hero, alignItems: 'center', justifyContent: 'center' },
  play: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.95)', alignItems: 'center', justifyContent: 'center' },
  meta: { alignSelf: 'flex-start', marginTop: 16, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: C.primarySoft },
  lbl: { position: 'absolute', left: 12, bottom: 10, fontSize: 12, fontWeight: '700', color: C.onPrimary },
});
