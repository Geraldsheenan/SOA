import { useRef, type KeyboardEvent } from 'react';

interface Option<T extends string> { value: T; label: string }

interface SegmentedControlProps<T extends string> {
  label: string; // nama aksesibel grup
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
  disabled?: boolean;
  className?: string;
}

/** Tab sederhana (role=tablist) dengan navigasi panah kiri/kanan. */
export function SegmentedControl<T extends string>({ label, options, value, onChange, disabled, className = '' }: SegmentedControlProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = options.findIndex((o) => o.value === value);

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (index + (e.key === 'ArrowRight' ? 1 : -1) + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKey}
      className={`relative grid rounded-control bg-lavender-soft p-1 ${disabled ? 'opacity-60' : ''} ${className}`}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {/* Indikator bergeser */}
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 rounded-[12px] bg-surface shadow-soft transition-transform duration-200 ease-out"
        style={{ width: `calc((100% - 8px) / ${options.length})`, transform: `translateX(${Math.max(index, 0) * 100}%)` }}
      />
      {options.map((o, i) => {
        const selected = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(o.value)}
            className={`relative z-10 min-h-10 rounded-[12px] px-3 text-label transition-colors duration-200 ${selected ? 'text-ink' : 'text-ink-2 hover:text-ink'}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
