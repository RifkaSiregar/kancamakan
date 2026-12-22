import { Platform, ViewStyle } from 'react-native';

/* ============================================================
 * SATU-SATUNYA TEMPAT WARNA. Ubah nilai di PALETTE, seluruh app ikut berubah.
 * Tata letak mengikuti referensi Alma (Mobbin); warna utama milik SehatKu.
 * ============================================================ */
export const PALETTE = {
  // Warna utama: tombol, tombol +, navigasi aktif, logo, kata kunci bergaris bawah
  primary: '#1F5C5A', // deep teal
  primaryPressed: '#174846',
  primaryHi: '#2C716E', // sisi atas gradien tombol (efek "pillow" seperti referensi)
  primaryDisabled: '#9DB5AF',
  primarySoft: '#E3EEEB', // latar chip/pil lembut
  primaryTint: '#CFE3DE', // latar splash

  // Latar & permukaan (krem hangat seperti referensi)
  bg: '#FBF9F2',
  surface: '#FFFFFF',
  line: '#ECE6DA',
  lineSoft: '#F4F0E7',
  webFrame: '#E9E4D8', // area di luar "ponsel" saat dibuka di web lebar

  // Teks
  ink: '#2B1A14', // judul (coklat sangat gelap)
  text: '#3A2C26',
  muted: '#8C857D',
  placeholder: '#A69F96',

  // Ubin makanan pastel (layar sambutan)
  tileButter: '#FFEBBE',
  tileSun: '#FFCB45',
  tileRose: '#FFB4AE',
  tilePeach: '#FDDCC6',
  tileAqua: '#93E0E4',
  tileCream: '#FFFFFF',
  tileTangerine: '#FF8F3A',
  tileCoral: '#FF6440',
  tileSky: '#D3ECF3',

  // Makro gizi (gelembung, legenda)
  protein: '#F07A45',
  carb: '#B9D334',
  fat: '#FFC93C',
  fiber: '#B98A62',

  // Skor Sehat (cincin)
  score: '#F5CF2E',
  scoreTrack: '#F1EDE2',

  // Kertas sobek di belakang kartu tujuan
  paperPeach: '#F4A46B',
  paperRose: '#EA8E97',
  paperAqua: '#8FD3CF',
  paperButter: '#F6D57A',

  // Chip preferensi (latar terang → teks gelap; latar gelap → teks putih)
  chipAqua: '#A9E2E6',
  chipRose: '#FFC6BF',
  chipPeach: '#FDDCC6',
  chipSun: '#FFCB45',
  chipTangerine: '#FF8F3A',
  chipPlum: '#B0407A',
  chipRust: '#9C2E1D',
  chipSky: '#D3ECF3',

  // Cahaya hangat di belakang tombol + / lembar saran
  glowPeach: '#FF9A6B',
  glowSun: '#FFC93C',

  // Lapisan gelap di belakang bottom sheet
  scrim: 'rgba(43,26,20,0.38)',

  // Label kartu wawasan
  tagInsight: '#2E8C86',
  tagTrend: '#E5603A',
  tagAsk: '#2B1A14',
} as const;

// Kunci lama dipetakan ke palet baru supaya layar yang belum didesain ulang tetap konsisten.
export const C = {
  ...PALETTE,
  acc: PALETTE.primary,
  accDark: PALETTE.primaryPressed,
  accBright: '#5FA8A2', // sorotan di atas teal gelap
  soft: PALETTE.primarySoft,
  mint: PALETTE.primaryTint,
  line: PALETTE.line,
  lineSoft: PALETTE.lineSoft,
  muted: PALETTE.muted,
  ink: PALETTE.ink,
  bg: PALETTE.bg,
  card: PALETTE.surface,
  kunyit: '#F5B82E', // pencapaian, sorotan
  amber: '#FFF2CF',
  amberInk: '#6B4A00',
  orange: '#E08A1E',
  blue: '#3E6FB0',
  blueSoft: '#E5EEF9',
  disabled: PALETTE.primaryDisabled,
  dashed: '#C9C0B3',
  red: '#C83A3F',
  redSoft: '#FDECEC',
  heart: '#E5484D', // cabai
  dark: '#16302F',
  camera: '#0C1A13',
  onPrimary: '#FFFFFF', // teks/ikon di atas warna gelap
  toast: '#16302F',
  skeleton: '#EAE4D7',
  seg: '#EFEAE0', // latar segmented control
  redLine: '#F0C9C6',
  amberMid: '#FFE7B3',
  blueTint: '#D6E4F7',
  blueInk: '#244A7A',
  violetSoft: '#E8E4FB',
  violetInk: '#3F3290',
  plateRim: '#EDEBE4',
  plateIn: '#F7F6F1',
  plateLine: '#DDDDDD',
  onDarkMuted: '#C5D4CA',
  scanInk: '#11261C',
};

/** Radius bertingkat: makin besar elemen, makin bulat sudutnya. */
export const R = { hero: 30, card: 26, tile: 18, btn: 16, input: 16, chip: 999 };

// Target sentuh minimal 44 px.
export const TOUCH = 44;

/** "#RRGGBB" → "r,g,b" untuk rgba(). */
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',');

/** Bayangan hangat & lembut (diwarnai, bukan abu-abu). */
export function shadow(level: 1 | 2 | 3 = 1, color: string = '#5A4632'): ViewStyle {
  const m = { 1: [2, 8, 0.07, 2], 2: [6, 18, 0.11, 5], 3: [12, 28, 0.18, 10] }[level];
  return Platform.select<ViewStyle>({
    web: { boxShadow: `0px ${m[0]}px ${m[1]}px rgba(${rgb(color)},${m[2] + 0.02})` } as ViewStyle,
    default: { shadowColor: color, shadowOffset: { width: 0, height: m[0] }, shadowRadius: m[1] / 2, shadowOpacity: m[2] * 1.6, elevation: m[3] },
  })!;
}

/** Plus Jakarta Sans per ketebalan (Android butuh nama font per ketebalan). */
export const FONT: Record<string, string> = {
  '400': 'PlusJakartaSans_400Regular',
  '500': 'PlusJakartaSans_500Medium',
  '600': 'PlusJakartaSans_600SemiBold',
  '700': 'PlusJakartaSans_700Bold',
  '800': 'PlusJakartaSans_800ExtraBold',
};

/** Fraunces (serif) untuk judul, seperti hierarki tipografi referensi. */
export const SERIF: Record<string, string> = {
  '400': 'Fraunces_400Regular',
  '400i': 'Fraunces_400Regular_Italic',
  '600': 'Fraunces_600SemiBold',
  '600i': 'Fraunces_600SemiBold_Italic',
};

/** Skala huruf. */
export const T = {
  display: { fontSize: 30, lineHeight: 36, fontWeight: '800' as const, letterSpacing: -0.6 },
  h1: { fontSize: 24, lineHeight: 30, fontWeight: '800' as const, letterSpacing: -0.4 },
  h2: { fontSize: 18, lineHeight: 24, fontWeight: '700' as const, letterSpacing: -0.2 },
  h3: { fontSize: 15.5, lineHeight: 21, fontWeight: '700' as const },
  body: { fontSize: 14.5, lineHeight: 22, fontWeight: '400' as const },
  small: { fontSize: 12.5, lineHeight: 18, fontWeight: '500' as const },
  tiny: { fontSize: 11, lineHeight: 15, fontWeight: '600' as const },
};

/** Emoji per topik dan kategori — membantu pemindaian cepat. */
export const TOPIC_EMOJI: Record<string, string> = {
  'Meal prep': '🍱',
  'Rendah gula': '🍵',
  Vegetarian: '🥦',
  Camilan: '🍌',
  'Makan di luar': '🍛',
  'Resep hemat': '🥘',
  Untukmu: '✨',
};

export const CATEGORY_EMOJI: Record<string, string> = {
  'Makanan pokok': '🍚',
  'Lauk hewani': '🍗',
  'Lauk nabati': '🫘',
  Sayur: '🥬',
  Buah: '🍎',
  'Hidangan warung': '🍜',
  'Jajanan & camilan': '🍢',
  Minuman: '🥤',
  'Susu & olahan': '🥛',
  'Kacang & biji': '🥜',
  'Bumbu & saus': '🧂',
  'Minyak & lemak': '🫒',
  'Hidangan internasional': '🍝',
};

/** Warna latar lembut per topik/kategori. */
export const TOPIC_TINT: Record<string, [string, string]> = {
  'Meal prep': ['#FFE9C7', '#F7C98B'],
  'Rendah gula': ['#E4F4D6', '#B9E0A0'],
  Vegetarian: ['#D9F2E2', '#9FD9B4'],
  Camilan: ['#FFF0BF', '#F6D26B'],
  'Makan di luar': ['#FFE1D6', '#F6AE92'],
  'Resep hemat': ['#E8E4FB', '#C2B8F0'],
};
export const CATEGORY_TINT: Record<string, string> = {
  'Makanan pokok': '#FFF4DC',
  'Lauk hewani': '#FFE6DC',
  'Lauk nabati': '#F3EAD9',
  Sayur: '#DDF3E5',
  Buah: '#FFE3E3',
  'Hidangan warung': '#FFEFD9',
  'Jajanan & camilan': '#FFF3C4',
  Minuman: '#E3EEFA',
  'Susu & olahan': '#EEF1FA',
  'Kacang & biji': '#F5EBDD',
  'Bumbu & saus': '#FBE8E3',
  'Minyak & lemak': '#F4F3D8',
  'Hidangan internasional': '#FCE9D6',
};

// Emoji spesifik per makanan (dicocokkan dari nama), jatuh ke emoji kategori bila tidak ada.
const FOOD_EMOJI: [RegExp, string][] = [
  // Nama bahasa Inggris (data USDA)
  [/\bchicken|turkey|duck\b/i, '🍗'], [/\bbeef|steak|lamb|veal\b/i, '🥩'], [/\bfish|salmon|tuna|cod\b/i, '🐟'], [/\bshrimp|crab|lobster\b/i, '🦐'], [/\begg/i, '🥚'],
  [/\bmilk\b/i, '🥛'], [/\bcheese\b/i, '🧀'], [/\byogurt\b/i, '🥣'], [/\bbread|toast|bagel\b/i, '🍞'], [/\brice\b/i, '🍚'], [/\bpasta|spaghetti|noodle/i, '🍝'],
  [/\bpotato/i, '🥔'], [/\btomato/i, '🍅'], [/\bcarrot/i, '🥕'], [/\bbroccoli/i, '🥦'], [/\bapple/i, '🍎'], [/\bbanana/i, '🍌'], [/\borange\b/i, '🍊'],
  [/\bstrawberr/i, '🍓'], [/\bgrape/i, '🍇'], [/\bavocado/i, '🥑'], [/\bcorn\b/i, '🌽'], [/\bcookie|cake|pie\b/i, '🍰'], [/\bcoffee\b/i, '☕'], [/\btea\b/i, '🍵'],
  [/\bjuice\b/i, '🧃'], [/\bpeanut|almond|walnut|cashew|nut/i, '🥜'], [/\bbean|lentil|soy|tofu/i, '🫘'], [/\bpizza/i, '🍕'], [/\bburger|hamburger/i, '🍔'], [/\boil\b/i, '🫒'],
  // Bahasa Indonesia — hidangan jadi dicocokkan lebih dulu daripada bahan (mis. "bubur ayam" → bubur)
  [/bubur/i, '🥣'], [/soto|bakso|sop\b|rawon|sayur bening/i, '🍲'], [/nasi goreng|nasi uduk|nasi kuning|lontong|ketupat/i, '🍚'], [/mie|bihun|kwetiau|soun/i, '🍜'],
  [/gado|pecel|karedok|urap|ketoprak|lotek/i, '🥗'], [/martabak/i, '🥞'], [/seblak/i, '🌶️'],
  [/air putih/i, '💧'], [/boba/i, '🧋'], [/jus/i, '🧃'], [/kopi/i, '☕'], [/teh/i, '🍵'], [/susu/i, '🥛'], [/yogurt/i, '🥣'],
  [/pisang/i, '🍌'], [/bawang/i, '🧅'], [/cabai|cabe|lombok/i, '🌶️'], [/wortel/i, '🥕'], [/tomat/i, '🍅'], [/jamur/i, '🍄'], [/kelapa|santan/i, '🥥'], [/minyak/i, '🫒'], [/keju/i, '🧀'], [/kambing|sapi|kerbau/i, '🥩'], [/cumi|kerang|kepiting/i, '🦐'], [/apel/i, '🍎'], [/alpukat/i, '🥑'], [/jeruk/i, '🍊'], [/semangka/i, '🍉'], [/mangga/i, '🥭'], [/pepaya|jambu/i, '🍈'],
  [/telur/i, '🥚'], [/ayam|sate/i, '🍗'], [/ikan|lele/i, '🐟'], [/udang/i, '🦐'], [/rendang|daging/i, '🥩'],
  [/tempe|tahu|edamame/i, '🫘'], [/kacang/i, '🥜'], [/brokoli/i, '🥦'], [/jagung/i, '🌽'], [/kentang/i, '🥔'], [/ubi|singkong/i, '🍠'],
  [/roti/i, '🍞'], [/oat/i, '🥣'], [/nasi goreng|nasi uduk|nasi putih|nasi merah|lontong/i, '🍚'], [/mie/i, '🍜'], [/bakso|soto|sop|sayur bening|bayam/i, '🍲'],
  [/martabak/i, '🥞'], [/kerupuk/i, '🍘'], [/gado|pecel|karedok|urap|ketoprak|capcay|kangkung|buncis|lodeh|asem/i, '🥗'], [/bakwan|mendoan|pisang goreng/i, '🍤'], [/seblak/i, '🌶️'], [/bubur/i, '🥣'],
];
export const foodEmoji = (name?: string | null, category?: string | null) => (name && FOOD_EMOJI.find(([re]) => re.test(name))?.[1]) || (category && CATEGORY_EMOJI[category]) || '🍽️';
