// Nama ikon disimpan di database sebagai nama Lucide (kebab-case).
// Daftar yang sama ada di backend: src/modules/categories/category.constants.js
import {
  Banknote, Briefcase, Bus, Car, Coffee, Coins, Ellipsis, Film, Gamepad2, Gift, GraduationCap,
  HeartPulse, House, Laptop, PiggyBank, Receipt, Shirt, ShoppingBag, Smartphone, TrendingUp,
  Utensils, Wifi, Zap, type LucideIcon,
} from 'lucide-react';

export const CATEGORY_ICONS: Record<string, { icon: LucideIcon; label: string }> = {
  utensils: { icon: Utensils, label: 'Makanan' },
  coffee: { icon: Coffee, label: 'Kopi' },
  car: { icon: Car, label: 'Mobil' },
  bus: { icon: Bus, label: 'Bus' },
  'shopping-bag': { icon: ShoppingBag, label: 'Belanja' },
  shirt: { icon: Shirt, label: 'Pakaian' },
  house: { icon: House, label: 'Rumah' },
  zap: { icon: Zap, label: 'Listrik' },
  wifi: { icon: Wifi, label: 'Internet' },
  smartphone: { icon: Smartphone, label: 'Pulsa' },
  'gamepad-2': { icon: Gamepad2, label: 'Hiburan' },
  film: { icon: Film, label: 'Film' },
  'heart-pulse': { icon: HeartPulse, label: 'Kesehatan' },
  'graduation-cap': { icon: GraduationCap, label: 'Pendidikan' },
  receipt: { icon: Receipt, label: 'Tagihan' },
  gift: { icon: Gift, label: 'Hadiah' },
  briefcase: { icon: Briefcase, label: 'Kerja' },
  coins: { icon: Coins, label: 'Koin' },
  laptop: { icon: Laptop, label: 'Laptop' },
  'piggy-bank': { icon: PiggyBank, label: 'Tabungan' },
  banknote: { icon: Banknote, label: 'Uang' },
  'trending-up': { icon: TrendingUp, label: 'Investasi' },
  ellipsis: { icon: Ellipsis, label: 'Lainnya' },
};

export const ICON_NAMES = Object.keys(CATEGORY_ICONS);

export const CATEGORY_COLORS = [
  { value: '#967BE5', label: 'Lavender' },
  { value: '#E64D65', label: 'Merah' },
  { value: '#16A36C', label: 'Hijau' },
  { value: '#E0912F', label: 'Oranye' },
  { value: '#3B82C4', label: 'Biru' },
  { value: '#C2569B', label: 'Magenta' },
  { value: '#2F9E9E', label: 'Toska' },
  { value: '#7A7A92', label: 'Abu-abu' },
];

export const iconFor = (name: string) => CATEGORY_ICONS[name]?.icon ?? Ellipsis;
