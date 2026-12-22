import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Serif, Text } from '../components/Text';
import { Logo } from '../components/Logo';
import { FadeOut } from '../components/Onboarding';
import { PageTitle } from '../components/Page';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../components/Icon';
import { Benefits, Btn, Card, Empty, Grad, LinkBtn, QueryState, Small, s } from '../components/ui';
import { mutate, useQuery } from '../lib/query';
import type { ContentItem, Plan } from '../lib/types';
import { api } from '../services/api';
import { toast, toastError } from '../store';
import { C, R, TOPIC_EMOJI, TOPIC_TINT, foodEmoji, shadow } from '../theme';

type PlanRes = { plan: Plan | null; days: number[] };

/** Rencana Sehatku: hasil agent onboarding, tersimpan di server. Modul Premium hanya pratinjau (belum tersedia). */
export default function PlanScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  const onboarding = from === 'onboarding';
  const q = useQuery<PlanRes>('/api/plan');
  const lib = useQuery<{ content: ContentItem[] }>('/api/content');
  const plan = q.data?.plan;
  const days = q.data?.days ?? [];

  const back = () => (router.canGoBack() ? router.back() : router.replace('/home'));

  if (!plan) {
    return (
      <SafeAreaView style={s.screen}>
        <PageTitle back onBack={back} small="Rencana Sehatku" />
        <QueryState
          loading={q.loading}
          error={q.error}
          onRetry={q.refresh}
          empty={<Empty title="Belum ada rencana" body="Ceritakan dirimu dalam satu kalimat, agent akan menyusunnya." action={{ label: 'Buat Rencana Sehatku', onPress: () => router.replace({ pathname: '/onboarding/agent', params: { again: '1' } }) }} />}
        />
      </SafeAreaView>
    );
  }

  const done = days.length;
  const nextDay = plan.challenge.days.findIndex((_, i) => !days.includes(i));

  const toggleDay = async (i: number) => {
    const on = days.includes(i);
    const next = on ? days.filter((x) => x !== i) : [...days, i];
    mutate<PlanRes>('/api/plan', (d) => ({ ...d, days: next }));
    if (!on && next.length === 7) toast('Tantangan selesai! Bagikan ceritamu ke komunitas 🎉');
    try {
      await api.put('/api/plan/days', { days: next });
    } catch (e) {
      mutate<PlanRes>('/api/plan', (d) => ({ ...d, days }));
      toastError(e);
    }
  };

  const enter = () => {
    router.dismissAll();
    router.replace('/home');
    toast('Selamat datang! Tantangan pertamamu sudah siap.');
  };

  const content = (id: string) => lib.data?.content.find((c) => c.id === id);

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <PageTitle back onBack={back} small="Rencana Sehatku" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 6, paddingBottom: onboarding ? 130 : 40, gap: 14 }}>
        <View style={st.hero}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="spark" size={16} color={C.primary} stroke={2.2} />
            <Text style={{ fontSize: 14, fontWeight: '600', color: C.ink }}>{plan.ai ? 'Disusun agent AI' : 'Disusun dari database CalMates'}</Text>
          </View>
          <Serif accessibilityRole="header" style={{ marginTop: 8, fontSize: 28, lineHeight: 34, fontWeight: '600', textAlign: 'center' }}>
            {onboarding ? 'Rencanamu sudah siap' : 'Rencana Sehatku'}
          </Serif>
          <Text style={{ marginTop: 8, fontSize: 15, lineHeight: 22, color: C.muted, textAlign: 'center' }}>{plan.summary}</Text>
          <View style={st.goalRow}>
            <Text style={{ fontSize: 16 }}>🎯</Text>
            <Text style={{ flex: 1, fontSize: 15, fontWeight: '600', color: C.ink }} numberOfLines={1}>
              {plan.goal}
            </Text>
            <Text style={{ fontSize: 13, color: C.muted }}>{done}/7 hari</Text>
          </View>
          {plan.topics.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12, justifyContent: 'center' }}>
              {plan.topics.map((t) => (
                <View key={t} style={[st.tag, { backgroundColor: TOPIC_TINT[t]?.[1] ?? C.chipAqua }]}>
                  <Text style={st.tagTxt}>
                    {TOPIC_EMOJI[t] ?? ''} {t}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {plan.care && (
          <View style={st.care}>
            <Text style={{ fontWeight: '700', color: C.amberInk }}>Kamu tidak sendiri</Text>
            <Text style={{ marginTop: 4, fontSize: 13.5, lineHeight: 20, color: C.amberInk }}>
              Kalau pikiran tentang makan atau berat badan terasa berat, bicara dengan dokter, psikolog, atau orang yang kamu percaya bisa sangat membantu. Rencana ini fokus pada makan teratur, bukan menurunkan berat badan.
            </Text>
          </View>
        )}

        {plan.focus.length > 0 && (
          <>
            <Step n={1} before="Fokus pada " keyword="kebiasaan kecil" after=" ini dulu" />
            <Card style={{ paddingHorizontal: 18, paddingVertical: 4 }}>
              <Benefits items={plan.focus.map((f) => [f] as [string])} />
            </Card>
          </>
        )}

        <Step n={2} before="Selesaikan " keyword="tantangan 7 hari" after="-mu" />
        <Card style={{ padding: 18 }}>
          <Text style={{ fontSize: 17, fontWeight: '700', color: C.ink, textAlign: 'center' }}>{plan.challenge.title}</Text>
          <View style={st.dots}>
            {plan.challenge.days.map((_, i) => {
              const on = days.includes(i);
              return (
                <View key={i} style={[st.dayDot, on && { backgroundColor: C.primary, borderColor: C.primary }, !on && i === nextDay && { borderColor: C.primary, borderWidth: 2, backgroundColor: C.surface }]}>
                  {on ? <Icon name="check" size={14} color={C.onPrimary} stroke={3} /> : <Text style={{ fontSize: 11.5, fontWeight: '700', color: i === nextDay ? C.primary : C.muted }}>H{i + 1}</Text>}
                </View>
              );
            })}
          </View>
          <View style={{ marginTop: 8 }}>
            {plan.challenge.days.map((d, i) => {
              const on = days.includes(i);
              return (
                <Pressable key={i} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`Hari ${i + 1}: ${d}`} onPress={() => toggleDay(i)} style={[st.day, i > 0 && { borderTopWidth: 1, borderTopColor: C.lineSoft }]}>
                  <View style={[st.box, on && { backgroundColor: C.primary, borderColor: C.primary }]}>{on && <Icon name="check" size={14} color={C.onPrimary} stroke={3.2} />}</View>
                  <View style={{ flex: 1 }}>
                    <Small style={{ fontWeight: '600', color: i === nextDay ? C.primary : C.muted }}>{i === nextDay ? `Hari ${i + 1} · berikutnya` : `Hari ${i + 1}`}</Small>
                    <Text style={{ fontSize: 14.5, lineHeight: 20, color: C.ink, textDecorationLine: on ? 'line-through' : 'none', opacity: on ? 0.55 : 1 }}>{d}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Card>

        {plan.meals.length > 0 && (
          <>
            <Step n={3} before="Coba " keyword="ide menu" after=" yang cocok untukmu" />
            <Card style={{ paddingHorizontal: 16, paddingVertical: 6 }}>
              {plan.meals.map((m, i) => (
                <Pressable
                  key={`${m.meal}-${i}`}
                  disabled={!m.food_id}
                  accessibilityRole={m.food_id ? 'button' : undefined}
                  onPress={() => m.food_id && router.push({ pathname: '/food/[id]', params: { id: m.food_id } })}
                  style={[st.meal, i > 0 && { borderTopWidth: 1, borderTopColor: C.lineSoft }]}
                >
                  <View style={st.mealIcon}>
                    <Text style={{ fontSize: 22 }}>{foodEmoji(m.idea)}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 12.5, fontWeight: '500', color: C.muted }}>{m.meal}</Text>
                    <Text style={{ fontSize: 15, lineHeight: 20, color: C.ink, fontWeight: '600' }}>{m.idea}</Text>
                  </View>
                  {m.food_id && <Icon name="chev" size={16} color={C.muted} />}
                </Pressable>
              ))}
              <Pressable accessibilityRole="button" accessibilityLabel="Rencana menu 7 hari, fitur Premium" onPress={() => router.push('/promo')} style={st.lock}>
                <Text style={{ fontSize: 15 }}>🔒</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '600', color: C.ink }}>Rencana menu 7 hari + daftar belanja</Text>
                  <Small>Premium · segera hadir</Small>
                </View>
                <Icon name="chev" size={16} color={C.muted} />
              </Pressable>
            </Card>
          </>
        )}

        {plan.picks.length > 0 && <Step n={plan.meals.length ? 4 : 3} before="Baca & tonton " keyword="pilihan untukmu" />}
        {plan.picks.map((id) => {
          const c = content(id);
          if (!c) return null;
          return (
            <Pressable key={id} accessibilityRole="button" accessibilityLabel={`Buka ${c.type} ${c.title}`} onPress={() => router.push({ pathname: '/content/[id]', params: { id } })}>
              <Card style={{ flexDirection: 'row', overflow: 'hidden', alignItems: 'center', padding: 10, gap: 12 }}>
                <Grad from={c.g[0]} to={c.g[1]} style={st.thumb}>
                  {c.type === 'video' && (
                    <View style={st.play}>
                      <Icon name="play" size={12} color={C.ink} fill={C.ink} stroke={2} />
                    </View>
                  )}
                </Grad>
                <View style={{ flex: 1 }}>
                  <Small style={{ fontWeight: '600', color: C.primary }}>
                    {c.type === 'video' ? 'Video' : 'Artikel'} · {c.minutes} mnt
                  </Small>
                  <Text style={{ fontSize: 15, fontWeight: '600', lineHeight: 20, color: C.ink }} numberOfLines={2}>
                    {c.title}
                  </Text>
                </View>
              </Card>
            </Pressable>
          );
        })}

        <View style={st.premium}>
          <Logo size={44} />
          <Serif style={{ marginTop: 10, fontSize: 22, lineHeight: 28, fontWeight: '600', textAlign: 'center' }}>Jalankan rencanamu lebih mudah</Serif>
          <View style={{ alignSelf: 'stretch' }}>
            <Benefits
              items={[
                ['Catat makan cukup dari foto', 'Lihat apakah rencanamu berjalan'],
                ['Rencana menu 7 hari + daftar belanja', 'Disesuaikan dengan ceritamu'],
                ['Laporan mingguan', 'Pola makanmu dari waktu ke waktu'],
              ]}
            />
          </View>
          <Btn title="Lihat demo Premium" variant="secondary" onPress={() => router.push('/promo')} style={{ alignSelf: 'stretch' }} />
        </View>

        {!onboarding && <LinkBtn title="Buat ulang rencana" onPress={() => router.push({ pathname: '/onboarding/agent', params: { again: '1' } })} />}
      </ScrollView>

      {onboarding && (
        <View style={st.cta}>
          <FadeOut style={{ top: -40, bottom: '100%' }} />
          <Btn title="Masuk ke komunitas" onPress={enter} style={{ height: 56 }} />
          <Small style={{ textAlign: 'center', marginTop: 8 }}>Rencana tersimpan di akunmu. Komunitas gratis.</Small>
        </View>
      )}
    </SafeAreaView>
  );
}

/** Judul langkah bernomor (lingkaran gelap + kalimat serif dengan kata kunci miring), gaya "You're adding 1 goal". */
function Step({ n, before, keyword, after }: { n: number; before?: string; keyword: string; after?: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 8, paddingHorizontal: 2 }}>
      <View style={st.num}>
        <Text style={{ fontSize: 12, fontWeight: '800', color: C.onPrimary }}>{n}</Text>
      </View>
      <Serif accessibilityRole="header" style={{ flex: 1, fontSize: 20, lineHeight: 26 }}>
        {before}
        <Serif italic style={{ color: C.primary, textDecorationLine: 'underline' }}>
          {keyword}
        </Serif>
        {after}
      </Serif>
    </View>
  );
}

const st = StyleSheet.create({
  hero: { backgroundColor: C.surface, borderRadius: R.hero, padding: 22, alignItems: 'center', ...shadow(2) },
  goalRow: { marginTop: 16, alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: C.line, borderRadius: 16, paddingHorizontal: 14, height: 52 },
  tag: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14 },
  tagTxt: { color: C.ink, fontSize: 13, fontWeight: '600' },
  care: { padding: 16, borderRadius: R.card, backgroundColor: C.amber, borderWidth: 1, borderColor: C.tileSun },
  num: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  dots: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  dayDot: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.line, backgroundColor: C.lineSoft, alignItems: 'center', justifyContent: 'center' },
  day: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8 },
  box: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: C.dashed, alignItems: 'center', justifyContent: 'center' },
  mealIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: C.tileButter, alignItems: 'center', justifyContent: 'center' },
  meal: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  lock: { marginVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 16, backgroundColor: C.bg, borderWidth: 1, borderStyle: 'dashed', borderColor: C.dashed },
  thumb: { width: 72, height: 72, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  play: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.95)', alignItems: 'center', justifyContent: 'center' },
  premium: { backgroundColor: C.surface, borderRadius: R.hero, padding: 22, alignItems: 'center', borderWidth: 1, borderColor: C.line, marginTop: 8 },
  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 22, backgroundColor: C.bg },
});
