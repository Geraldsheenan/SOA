// Ikon (nama Lucide) dan palet warna yang boleh dipakai kategori.
// Daftar yang sama ada di frontend: src/lib/categoryIcons.ts
export const CATEGORY_ICONS = [
  'utensils', 'coffee', 'car', 'bus', 'shopping-bag', 'shirt', 'house', 'zap', 'wifi',
  'smartphone', 'gamepad-2', 'film', 'heart-pulse', 'graduation-cap', 'receipt', 'gift',
  'briefcase', 'coins', 'laptop', 'piggy-bank', 'banknote', 'trending-up', 'ellipsis',
];

export const CATEGORY_COLORS = [
  '#967BE5', '#E64D65', '#16A36C', '#E0912F', '#3B82C4', '#C2569B', '#2F9E9E', '#7A7A92',
];

export const DEFAULT_CATEGORIES = [
  { name: 'Makanan & Minuman', type: 'expense', icon: 'utensils', color: '#E0912F' },
  { name: 'Transportasi', type: 'expense', icon: 'car', color: '#3B82C4' },
  { name: 'Belanja', type: 'expense', icon: 'shopping-bag', color: '#C2569B' },
  { name: 'Kebutuhan Rumah', type: 'expense', icon: 'house', color: '#2F9E9E' },
  { name: 'Hiburan', type: 'expense', icon: 'gamepad-2', color: '#967BE5' },
  { name: 'Lainnya', type: 'expense', icon: 'ellipsis', color: '#7A7A92' },
  { name: 'Gaji', type: 'income', icon: 'briefcase', color: '#16A36C' },
  { name: 'Uang Jajan', type: 'income', icon: 'coins', color: '#E0912F' },
  { name: 'Freelance', type: 'income', icon: 'laptop', color: '#3B82C4' },
  { name: 'Lainnya', type: 'income', icon: 'ellipsis', color: '#7A7A92' },
];
