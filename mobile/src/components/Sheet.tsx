import { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Serif, Text } from './Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../theme';

/** Bottom sheet sederhana. Ketuk latar atau tombol kembali Android untuk menutup. */
export function Sheet({ visible, onClose, title, body, children, dismissable = true }: { visible: boolean; onClose: () => void; title?: string; body?: string; children: ReactNode; dismissable?: boolean }) {
  const ins = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={() => {
      if (dismissable) onClose();
    }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable style={st.bg} onPress={() => {
          if (dismissable) onClose();
        }} accessibilityLabel="Tutup" />
        <View style={[st.sheet, { paddingBottom: 22 + ins.bottom }]} accessibilityViewIsModal>
          <View style={st.grab} />
          {title ? <Serif accessibilityRole="header" style={st.title}>{title}</Serif> : null}
          {body ? <Text style={st.body}>{body}</Text> : null}
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function SheetOpt({ label, onPress, danger, muted, right }: { label: string; onPress: () => void; danger?: boolean; muted?: boolean; right?: string }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={st.opt}>
      <Text style={{ flex: 1, fontWeight: '700', fontSize: 15, color: danger ? C.red : muted ? C.muted : C.ink }}>{label}</Text>
      {right ? <Text style={{ fontSize: 11.5, color: C.muted }}>{right}</Text> : null}
    </Pressable>
  );
}

const st = StyleSheet.create({
  bg: { flex: 1, backgroundColor: C.scrim },
  sheet: { backgroundColor: C.surface, borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: 22, paddingTop: 10, maxHeight: '82%' },
  grab: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: C.line, marginBottom: 14 },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '600', marginBottom: 6 },
  body: { color: C.muted, fontSize: 13.5, lineHeight: 20, marginBottom: 12 },
  opt: { minHeight: 54, borderTopWidth: 1, borderTopColor: C.lineSoft, flexDirection: 'row', alignItems: 'center' },
});
