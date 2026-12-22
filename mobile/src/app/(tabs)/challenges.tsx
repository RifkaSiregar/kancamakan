import { router } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../../components/Icon';
import { Text } from '../../components/Text';
import { Avatar, Btn, Card, Chip, QueryState, Skeleton, Small, s } from '../../components/ui';
import { PageTitle, SectionHead } from '../../components/Page';
import { mutate, useQuery } from '../../lib/query';
import type { ChallengeWeek } from '../../lib/types';
import { api } from '../../services/api';
import { thisWeek, toast, toastError, todayKey } from '../../store';
import { C, R, shadow } from '../../theme';

const CH_EMOJI: Record<string, string> = { 'sarapan-protein': '🍳', 'tanpa-minuman-manis': '🥤', 'tambah-sayur': '🥬', 'jalan-kaki': '🚶' };
const MEDAL = ['🥇', '🥈', '🥉'];

export default function Challenges() {
  const week = thisWeek();
  const key = `/api/challenges/current?from=${week[0].key}`;
  const q = useQuery<ChallengeWeek>(key);
  const [busy, setBusy] = useState(false);
  const d = q.data;

  const header = <PageTitle title="Tantangan mingguan" sub="Satu kebiasaan kecil, check-in sekali sehari." style={{ paddingBottom: 8 }} />;

  if (!d) {
    return (
      <SafeAreaView style={s.screen} edges={['top']}>
        {header}
        <QueryState loading={q.loading} error={q.error} onRetry={q.refresh} skeleton={<View style={{ padding: 18, gap: 14 }}><Skeleton style={{ height: 300, borderRadius: R.hero }} /><Skeleton style={{ height: 160, borderRadius: R.card }} /></View>} />
      </SafeAreaView>
    );
  }

  const done = d.days.length;
  const checkedToday = d.days.includes(todayKey());
  // Hari berturut-turut sampai hari ini (atau kemarin bila hari ini belum).
  let streak = 0;
  for (let i = week.findIndex((w) => w.isToday) - (checkedToday ? 0 : 1); i >= 0 && d.days.includes(week[i].key); i--) streak++;

  const checkIn = async () => {
    setBusy(true);
    try {
      await api.post(`/api/challenges/${d.current.id}/checkin`, { day: todayKey() });
      await q.refresh();
      toast(`Check-in tercatat. ${done + 1} dari 7 hari 🎉`, { label: 'Bagikan', run: () => router.push({ pathname: '/compose', params: { type: 'Bagikan' } }) });
    } catch (e) {
      toastError(e);
    } finally {
      setBusy(false);
    }
  };

  const remind = async () => {
    try {
      const r = await api.post<{ remind: boolean }>(`/api/challenges/${d.next.id}/remind`);
      mutate<ChallengeWeek>(key, (x) => ({ ...x, remind: r.remind }));
      toast(r.remind ? 'Kami ingatkan saat tantangan dimulai' : 'Pengingat dimatikan');
    } catch (e) {
      toastError(e);
    }
  };

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }} refreshControl={<RefreshControl refreshing={q.loading} onRefresh={q.refresh} />}>
        {header}
        <View style={{ paddingHorizontal: 16, gap: 14, marginTop: 14 }}>
          <View style={st.hero}>
            <View style={st.emoji}>
              <Text style={{ fontSize: 34 }}>{CH_EMOJI[d.current.id] ?? '🏁'}</Text>
            </View>
            <Text style={{ marginTop: 12, fontSize: 13, fontWeight: '600', color: C.muted, textAlign: 'center' }}>Minggu ini · {d.participants} peserta</Text>
            <Text style={{ marginTop: 2, fontSize: 21, lineHeight: 27, fontWeight: '700', color: C.ink, textAlign: 'center', letterSpacing: -0.3 }}>{d.current.title}</Text>
            <Text style={{ marginTop: 6, fontSize: 14.5, lineHeight: 21, color: C.muted, textAlign: 'center' }}>{d.current.body}</Text>

            <View style={st.days}>
              {week.map((w) => {
                const c = d.days.includes(w.key);
                return (
                  <View key={w.key} style={{ alignItems: 'center', gap: 6 }} accessibilityLabel={`${w.label}${c ? ', selesai' : w.isToday ? ', hari ini' : ''}`}>
                    <View style={[st.day, c && st.dayDone, !c && w.isToday && st.dayToday, w.future && { opacity: 0.45 }]}>
                      {c ? <Icon name="check" size={16} color={C.onPrimary} stroke={3.2} /> : <Text style={{ fontSize: 12.5, fontWeight: '700', color: w.isToday ? C.primary : C.muted }}>{w.key.slice(-2).replace(/^0/, '')}</Text>}
                    </View>
                    <Text style={{ fontSize: 11.5, color: w.isToday ? C.ink : C.muted, fontWeight: w.isToday ? '700' : '500' }}>{w.label}</Text>
                  </View>
                );
              })}
            </View>

            <View style={st.statsRow}>
              <View style={st.stat}>
                <Text style={st.statNum}>{done}/7</Text>
                <Text style={st.statLbl}>hari selesai</Text>
              </View>
              <View style={st.stat}>
                <Text style={st.statNum}>🔥 {streak}</Text>
                <Text style={st.statLbl}>hari beruntun</Text>
              </View>
            </View>

            {checkedToday ? (
              <View style={st.doneBox} accessibilityLiveRegion="polite">
                <View style={st.doneIcon}>
                  <Icon name="check" size={16} color={C.onPrimary} stroke={3.2} />
                </View>
                <Text style={{ flex: 1, fontSize: 15, fontWeight: '700', color: C.ink }}>Sudah check-in hari ini</Text>
                <Text style={{ fontSize: 13, fontWeight: '500', color: C.muted }}>Sampai besok!</Text>
              </View>
            ) : (
              <Btn title="Check-in hari ini" loading={busy} onPress={checkIn} style={{ marginTop: 18, alignSelf: 'stretch', height: 56 }} />
            )}
          </View>

          <SectionHead title="Papan check-in" sub="Siapa yang paling konsisten minggu ini." style={{ marginBottom: 0 }} />
          <Card style={{ padding: 16 }}>
            {d.board.length ? (
              d.board.map((b, i) => (
                <View key={`${b.name}-${i}`} style={[st.rank, b.me && st.rankMe, i > 0 && !b.me && !d.board[i - 1]?.me && { borderTopWidth: 1, borderTopColor: C.lineSoft }]}>
                  <Text style={{ width: 28, fontSize: i < 3 ? 20 : 14, fontWeight: '800', color: C.muted, textAlign: 'center' }}>{MEDAL[i] ?? i + 1}</Text>
                  <Avatar ini={b.initials} tone={b.me ? 'me' : 'green'} size={34} />
                  <Text style={{ flex: 1, fontWeight: b.me ? '800' : '600', color: C.ink, fontSize: 14.5 }}>{b.me ? `Kamu` : b.name}</Text>
                  <View style={st.daysPill}>
                    <Text style={{ fontWeight: '700', color: C.primary, fontSize: 13 }}>{b.days} hari</Text>
                  </View>
                </View>
              ))
            ) : (
              <Small>Belum ada yang check-in minggu ini. Jadilah yang pertama!</Small>
            )}
          </Card>

          <Card style={{ padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={[st.emoji, { backgroundColor: C.tileButter, width: 52, height: 52, borderRadius: 16 }]}>
              <Text style={{ fontSize: 24 }}>{CH_EMOJI[d.next.id] ?? '⏭️'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Small>Minggu depan</Small>
              <Text style={{ fontSize: 15.5, fontWeight: '700', color: C.ink }}>{d.next.title}</Text>
            </View>
            <Chip label={d.remind ? 'Diingatkan' : 'Ingatkan'} emoji={d.remind ? '🔔' : undefined} on={d.remind} onPress={remind} />
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  hero: { backgroundColor: C.surface, borderRadius: R.hero, padding: 20, alignItems: 'center', ...shadow(2) },
  emoji: { width: 72, height: 72, borderRadius: 22, backgroundColor: C.tilePeach, alignItems: 'center', justifyContent: 'center' },
  days: { flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch', marginTop: 20 },
  day: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: C.line, backgroundColor: C.lineSoft, alignItems: 'center', justifyContent: 'center' },
  dayDone: { backgroundColor: C.primary, borderColor: C.primary },
  dayToday: { borderColor: C.primary, borderWidth: 2, backgroundColor: C.surface },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 18, alignSelf: 'stretch' },
  stat: { flex: 1, backgroundColor: C.lineSoft, borderRadius: 18, padding: 14, alignItems: 'center' },
  statNum: { fontSize: 22, fontWeight: '800', color: C.ink },
  statLbl: { fontSize: 12.5, color: C.muted, fontWeight: '500', marginTop: 2 },
  doneBox: { marginTop: 18, alignSelf: 'stretch', height: 56, borderRadius: 16, backgroundColor: C.primarySoft, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 },
  doneIcon: { width: 28, height: 28, borderRadius: 14, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  rank: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 54 },
  rankMe: { backgroundColor: C.primarySoft, marginHorizontal: -10, paddingHorizontal: 10, borderRadius: 14 },
  daysPill: { backgroundColor: C.primarySoft, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
});
