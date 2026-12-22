import { Platform, Text as RNText, TextInput as RNTextInput, StyleSheet, TextInputProps, TextProps, TextStyle } from 'react-native';
import { C, FONT, SERIF } from '../theme';

/** Ubah fontWeight menjadi file Plus Jakarta Sans yang sesuai (berlaku di iOS, Android, dan web). */
function withFont(style: TextProps['style']) {
  const flat = (StyleSheet.flatten(style) || {}) as TextStyle;
  const w = String(flat.fontWeight ?? '400');
  const fam = FONT[w === 'bold' ? '700' : w === 'normal' ? '400' : w] ?? FONT['400'];
  return [style, { fontFamily: fam, fontWeight: undefined }];
}

/** Text dengan font aplikasi. Pakai ini sebagai pengganti Text dari react-native. */
export function Text(props: TextProps) {
  return <RNText {...props} style={withFont(props.style)} />;
}

/** Judul serif (Fraunces). `italic` untuk kata kunci yang digarisbawahi, seperti pada referensi. */
export function Serif({ italic, style, ...rest }: TextProps & { italic?: boolean }) {
  const flat = (StyleSheet.flatten(style) || {}) as TextStyle;
  const w = Number(flat.fontWeight ?? 400) >= 600 || flat.fontWeight === 'bold' ? '600' : '400';
  return <RNText {...rest} style={[{ color: C.ink }, style, { fontFamily: SERIF[italic ? w + 'i' : w], fontWeight: undefined, fontStyle: undefined }]} />;
}

/**
 * `bare`: tanpa cincin fokus web, untuk kolom di dalam wadah pil yang menandai fokusnya sendiri
 * (ubah warna border wadah lewat onFocus/onBlur).
 */
export function TextInput({ bare, ...props }: TextInputProps & { bare?: boolean }) {
  // Web: cincin fokus teal (tetap terlihat untuk pengguna keyboard) menggantikan garis hitam bawaan browser.
  const focusRing = Platform.OS !== 'web' ? null : ((bare ? { outlineStyle: 'none' } : { outlineColor: C.primary, outlineWidth: 2, outlineOffset: 0 }) as unknown as TextStyle);
  return <RNTextInput placeholderTextColor={C.placeholder} {...props} style={[withFont(props.style), focusRing]} />;
}
