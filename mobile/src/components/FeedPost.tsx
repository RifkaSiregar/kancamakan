import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import type { Post } from '../lib/types';
import { api, fileUrl } from '../services/api';
import { ago, toast, toastError } from '../store';
import { C, R, TOPIC_EMOJI, TOPIC_TINT, foodEmoji, shadow } from '../theme';
import { Icon } from './Icon';
import { patchPost } from './PostCard';
import { Serif, Text } from './Text';
import { Avatar, Grad, Tap } from './ui';

/** Lebar maksimum kartu supaya tetap proporsional di layar lebar/web. */
const MAX_W = 460;
const SIDE = 16;
const PAD = 12;

/**
 * Kartu postingan beranda: kepala (avatar, nama, topik), media ±3:2 membulat di dalam kartu,
 * caption singkat, lalu pil aksi (suka, tanggapan | simpan).
 */
export function FeedPost({ p }: { p: Post }) {
  const { width } = useWindowDimensions();
  const cardW = Math.min(width, MAX_W) - SIDE * 2;
  const mediaW = cardW - PAD * 2;
  const mediaH = Math.round(mediaW * 0.66);
  const photo = fileUrl(p.photo);
  const tint = TOPIC_TINT[p.topic] ?? [C.primarySoft, C.primaryTint];
  const open = () => router.push({ pathname: '/post/[id]', params: { id: String(p.id) } });
  const name = p.mine ? 'Kamu' : p.author.name;
  const bubble = Math.round(Math.min(116, mediaH * 0.5));

  const toggle = async (what: 'like' | 'save') => {
    const optimistic = what === 'like' ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : { ...p, saved: !p.saved };
    patchPost(optimistic);
    if (what === 'save') toast(p.saved ? 'Dihapus dari simpanan' : 'Postingan disimpan');
    try {
      const r = await api.post<{ post: Post }>(`/api/posts/${p.id}/${what}`);
      patchPost(r.post);
    } catch (e) {
      patchPost(p);
      toastError(e);
    }
  };

  return (
    <View style={[st.card, { width: cardW }]}>
      <View style={st.head}>
        {p.author.bot ? (
          <View style={st.botAv}>
            <Text style={{ fontSize: 18 }}>🥗</Text>
          </View>
        ) : (
          <Avatar ini={p.author.initials} tone={p.mine ? 'me' : p.author.tone ?? 'green'} size={38} />
        )}
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={st.name} numberOfLines={1}>
            {name}
          </Text>
          <Text style={st.meta} numberOfLines={1}>
            {ago(p.createdAt)} · {p.topic}
          </Text>
        </View>
        {p.kind !== 'Bagikan' && (
          <View style={[st.kind, p.kind === 'Tanya' ? { backgroundColor: C.amber } : { backgroundColor: C.violetSoft }]}>
            <Text style={{ fontSize: 11.5, fontWeight: '700', color: p.kind === 'Tanya' ? C.amberInk : C.violetInk }}>{p.kind}</Text>
          </View>
        )}
      </View>

      <Tap accessibilityRole="button" accessibilityLabel={`Buka postingan ${p.food?.label ?? p.topic}`} onPress={open} scale={0.985}>
        <View style={[st.media, { width: mediaW, height: mediaH }]}>
          {photo ? (
            <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <Grad from={tint[0]} to={tint[1]} style={[StyleSheet.absoluteFill, st.center]}>
              <View style={[st.bubble, { width: bubble, height: bubble, borderRadius: bubble / 2 }]}>
                <Text style={{ fontSize: bubble * 0.46 }}>{p.food?.id ? foodEmoji(p.food.name, p.food.category) : TOPIC_EMOJI[p.topic] || '🍽️'}</Text>
              </View>
              <Serif style={st.mediaTitle} numberOfLines={2}>
                {p.food?.label || (p.kind === 'Tanya' ? 'Pertanyaan untuk komunitas' : p.topic)}
              </Serif>
            </Grad>
          )}
        </View>
        <Text style={st.caption} numberOfLines={3}>
          {p.text}
        </Text>
      </Tap>

      <View style={st.acts}>
        <Pressable accessibilityRole="button" accessibilityLabel="Suka" accessibilityState={{ selected: p.liked }} onPress={() => toggle('like')} style={[st.pill, p.liked && { backgroundColor: C.redSoft }]}>
          <Icon name="heart" size={18} color={p.liked ? C.heart : C.text} fill={p.liked ? C.heart : 'none'} stroke={2} />
          <Text style={[st.pillTxt, p.liked && { color: C.heart }]}>{p.likes}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={`Tanggapan, ${p.comments}`} onPress={open} style={st.pill}>
          <Icon name="msg" size={18} color={C.text} stroke={2} />
          <Text style={st.pillTxt}>{p.comments}</Text>
        </Pressable>
        {p.food?.id && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Lihat info gizi ${p.food.name ?? p.food.label}`}
            onPress={() => router.push({ pathname: '/food/[id]', params: { id: p.food!.id! } })}
            style={[st.pill, { backgroundColor: C.primarySoft, flexShrink: 1 }]}
          >
            <Icon name="fork" size={15} color={C.primary} stroke={2.2} />
            <Text style={[st.pillTxt, { color: C.primary, flexShrink: 1 }]} numberOfLines={1}>
              Info gizi
            </Text>
          </Pressable>
        )}
        <View style={{ flex: 1 }} />
        <Pressable accessibilityRole="button" accessibilityLabel={p.saved ? 'Hapus dari simpanan' : 'Simpan'} accessibilityState={{ selected: p.saved }} onPress={() => toggle('save')} style={st.save}>
          <Icon name="book" size={19} color={p.saved ? C.primary : C.text} fill={p.saved ? C.primary : 'none'} stroke={2} />
        </Pressable>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  card: { alignSelf: 'center', backgroundColor: C.surface, borderRadius: R.card, padding: PAD, ...shadow(1) },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 2, paddingBottom: 10 },
  botAv: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 14.5, fontWeight: '700', color: C.ink },
  meta: { fontSize: 12, color: C.muted, marginTop: 1 },
  kind: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  media: { borderRadius: 18, overflow: 'hidden', backgroundColor: C.lineSoft },
  center: { alignItems: 'center', justifyContent: 'center', padding: 16 },
  bubble: { backgroundColor: 'rgba(255,255,255,0.55)', borderWidth: 3, borderColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center' },
  mediaTitle: { marginTop: 12, fontSize: 21, lineHeight: 27, fontWeight: '600', textAlign: 'center' },
  caption: { paddingHorizontal: 4, paddingTop: 12, fontSize: 14.5, lineHeight: 21, color: C.text },
  acts: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingHorizontal: 12, borderRadius: 19, backgroundColor: C.lineSoft },
  pillTxt: { fontSize: 13, fontWeight: '700', color: C.text },
  save: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
