import { iconFor } from '../lib/categoryIcons';

interface CategoryIconProps {
  icon: string;
  color: string;
  size?: 'md' | 'lg';
}

/** Ikon kategori dalam lingkaran berwarna lembut (warna kategori dengan opasitas rendah). */
export function CategoryIcon({ icon, color, size = 'md' }: CategoryIconProps) {
  const Icon = iconFor(icon);
  const box = size === 'lg' ? 'size-14' : 'size-11';
  return (
    <span
      aria-hidden
      className={`inline-flex ${box} shrink-0 items-center justify-center rounded-full`}
      style={{ backgroundColor: `${color}1F`, color }}
    >
      <Icon size={size === 'lg' ? 24 : 20} strokeWidth={1.9} />
    </span>
  );
}
