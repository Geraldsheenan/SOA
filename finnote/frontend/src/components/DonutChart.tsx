import { formatIDR } from '../lib/format';

interface Segment { label: string; value: number; color: string }

interface DonutChartProps {
  segments: Segment[];
  total: number;
  centerLabel: string;
}

/**
 * Donut SVG ringan. Hanya dirender bila total > 0 (tidak ada pembagian dengan nol).
 * Nilai lengkap selalu ditampilkan juga sebagai daftar di bawah grafik.
 */
export function DonutChart({ segments, total, centerLabel }: DonutChartProps) {
  const size = 200;
  const stroke = 22;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const gap = segments.length > 1 ? 3 : 0;
  let offset = 0;

  const summary = segments.map((s) => `${s.label} ${Math.round((s.value / total) * 100)}%`).join(', ');

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[200px]">
      <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90" role="img" aria-label={`Komposisi ${centerLabel.toLowerCase()}: ${summary}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-lavender-soft)" strokeWidth={stroke} />
        {segments.map((s) => {
          const len = (s.value / total) * c;
          const dash = Math.max(len - gap, 0.5);
          const el = (
            <circle
              key={s.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={stroke}
              strokeDasharray={`${dash} ${c - dash}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
            />
          );
          offset += len;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
        <span className="text-caption text-ink-2">{centerLabel}</span>
        <span className="tabular text-section text-ink" style={{ overflowWrap: 'anywhere' }}>{formatIDR(total)}</span>
      </div>
    </div>
  );
}
