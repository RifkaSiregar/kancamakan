import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TextInput } from '../../components/Text';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../../components/Icon';
import { PostCard } from '../../components/PostCard';
import { Sheet, SheetOpt } from '../../components/Sheet';
import { PageTitle, RoundBtn, SectionHead, goBack } from '../../components/Page';
import { Avatar, Card, Empty, QueryState, Small, s } from '../../components/ui';
import { FEEDS, invalidate, useQuery } from '../../lib/query';
import type { Comment, Post } from '../../lib/types';
import { api } from '../../services/api';
import { ago, toast, toastError } from '../../store';
import { C, shadow } from '../../theme';

export default function PostDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const key = `/api/posts/${id}`;
  const q = useQuery<{ post: Post; comments: Comment[] }>(key);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [menu, setMenu] = useState(false);
  const [ideas, setIdeas] = useState<string[]>([]);
  const [ideaBusy, setIdeaBusy] = useState(false);
  const back = goBack;

  const post = q.data?.post;
  const comments = q.data?.comments ?? [];

  if (!post) {
    return (
      <SafeAreaView style={s.screen}>
        <PageTitle back small="Postingan" />
        <QueryState loading={q.loading} error={q.error} onRetry={q.refresh} empty={<Empty title="Postingan tidak ditemukan" body="Mungkin sudah dihapus." />} />
      </SafeAreaView>
    );
  }

  const send = async () => {
    const t = text.trim();
    if (!t || sending) return;
    setSending(true);
    try {
      await api.post(`/api/posts/${post.id}/comments`, { text: t });
      setText('');
      setIdeas([]);
      await q.refresh();
      invalidate(FEEDS);
      toast('Tanggapan terkirim');
    } catch (e) {
      toastError(e);
    } finally {
      setSending(false);
    }
  };

  const loadIdeas = async () => {
    setIdeaBusy(true);
    try {
      const r = await api.post<{ replies: string[] }>('/api/ai/replies', { postId: post.id }, 45000);
      setIdeas(r.replies);
    } catch (e) {
      toastError(e, 'Gagal memuat saran');
    } finally {
      setIdeaBusy(false);
    }
  };

  const act = async (fn: () => Promise<unknown>, msg: string) => {
    setMenu(false);
    try {
      await fn();
      invalidate(FEEDS);
      toast(msg);
      back();
    } catch (e) {
      toastError(e);
    }
  };

  const delComment = async (c: Comment) => {
    try {
      await api.del(`/api/comments/${c.id}`);
      await q.refresh();
      toast('Tanggapan dihapus');
    } catch (e) {
      toastError(e);
    }
  };

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <PageTitle back small="Postingan" right={<RoundBtn icon="dots" label={post.mine ? 'Opsi postingan' : 'Laporkan atau blokir'} onPress={() => setMenu(true)} />} />
        <ScrollView contentContainerStyle={{ paddingBottom: 8 }} keyboardShouldPersistTaps="handled">
          <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 6 }}>
            <PostCard p={post} />
          </View>
          <SectionHead title={`${comments.length} tanggapan`} style={{ marginHorizontal: 16, marginTop: 16 }} />
          {comments.length ? (
            comments.map((c) => (
              <Card key={c.id} style={st.cmt}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <Avatar ini={c.author.initials} tone={c.mine ? 'me' : 'green'} size={26} />
                  <Text style={{ fontSize: 13, fontWeight: '700', color: C.ink }}>{c.mine ? 'Kamu' : c.author.name}</Text>
                  <Small>{ago(c.createdAt)}</Small>
                  {c.mine && (
                    <Pressable accessibilityRole="button" accessibilityLabel="Hapus tanggapan" onPress={() => delComment(c)} style={{ marginLeft: 'auto', padding: 6 }}>
                      <Icon name="close" size={14} color={C.muted} />
                    </Pressable>
                  )}
                </View>
                <Text style={{ marginTop: 4, fontSize: 13.5, lineHeight: 20, color: C.ink }}>{c.text}</Text>
              </Card>
            ))
          ) : (
            <Empty title="Belum ada tanggapan" body="Mulai percakapan dengan satu kalimat." />
          )}
        </ScrollView>
        {ideas.length > 0 && (
          <ScrollView horizontal style={{ flexGrow: 0 }} showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={st.ideas} accessibilityLabel="Saran tanggapan dari AI">
            {ideas.map((x) => (
              <Pressable key={x} accessibilityRole="button" onPress={() => setText(x)} style={st.idea}>
                <Text style={{ fontSize: 13, color: C.ink }} numberOfLines={2}>
                  {x}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}
        <View style={st.cbox}>
          <Pressable accessibilityRole="button" accessibilityLabel="Saran tanggapan dari AI" onPress={loadIdeas} disabled={ideaBusy} style={st.spark}>
            {ideaBusy ? <ActivityIndicator size="small" color={C.primary} /> : <Icon name="spark" size={20} color={C.primary} stroke={2.2} />}
          </Pressable>
          <TextInput value={text} onChangeText={setText} placeholder="Tulis tanggapan" accessibilityLabel="Tulis tanggapan" maxLength={200} onSubmitEditing={send} returnKeyType="send" style={st.input} />
          <Pressable accessibilityRole="button" disabled={!text.trim() || sending} onPress={send} style={[st.send, (!text.trim() || sending) && { backgroundColor: C.disabled }]}>
            {sending ? <ActivityIndicator color={C.onPrimary} size="small" /> : <Text style={{ color: C.onPrimary, fontWeight: '700', fontSize: 14 }}>Kirim</Text>}
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <Sheet visible={menu} onClose={() => setMenu(false)} title="Postingan ini" body={post.mine ? 'Postingan milikmu.' : 'Laporan ditinjau tim CalMates. Postingan yang dilaporkan banyak orang disembunyikan otomatis.'}>
        {post.mine ? (
          <SheetOpt label="Hapus postingan" danger onPress={() => act(() => api.del(`/api/posts/${post.id}`), 'Postingan dihapus')} />
        ) : (
          <>
            <SheetOpt label="Laporkan postingan" onPress={() => act(() => api.post(`/api/posts/${post.id}/report`, { reason: 'dilaporkan dari aplikasi' }), 'Terima kasih. Laporanmu kami tinjau.')} />
            {!post.author.bot && <SheetOpt label={`Blokir ${post.author.name}`} onPress={() => act(() => api.post(`/api/users/${post.author.id}/block`), `${post.author.name} diblokir`)} />}
          </>
        )}
        <SheetOpt label="Batal" muted onPress={() => setMenu(false)} />
      </Sheet>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  cmt: { paddingHorizontal: 14, paddingVertical: 12, marginHorizontal: 16, marginBottom: 8, borderRadius: 20 },
  ideas: { gap: 8, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line },
  idea: { maxWidth: 250, minHeight: 42, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: C.primarySoft },
  spark: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' },
  cbox: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 12, backgroundColor: C.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, ...shadow(2), flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: { flex: 1, height: 46, borderRadius: 23, borderWidth: 1, borderColor: C.line, backgroundColor: C.bg, paddingHorizontal: 14, fontSize: 14, color: C.ink },
  send: { height: 46, minWidth: 70, alignItems: 'center', paddingHorizontal: 18, borderRadius: 23, backgroundColor: C.primary, justifyContent: 'center' },
});
