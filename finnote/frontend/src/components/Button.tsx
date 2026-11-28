import { LoaderCircle, type LucideIcon } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'destructive';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-primary text-white shadow-soft hover:bg-primary-hover disabled:opacity-55',
  secondary: 'bg-lavender-soft text-primary hover:bg-lavender-medium/70 disabled:opacity-55',
  ghost: 'bg-transparent text-primary hover:bg-lavender-soft disabled:opacity-55',
  destructive: 'bg-expense-soft text-expense-text hover:bg-[#fbdde3] disabled:opacity-55',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: 'md' | 'sm';
  block?: boolean;
  loading?: boolean;
  icon?: LucideIcon;
  children: ReactNode;
}

export function Button({
  variant = 'primary', size = 'md', block, loading, icon: Icon, className = '', children, disabled, type = 'button', ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={[
        'inline-flex items-center justify-center gap-2 rounded-control text-label transition-[transform,background-color,opacity] duration-150 active:scale-[0.98] disabled:active:scale-100',
        size === 'md' ? 'min-h-[52px] px-5' : 'min-h-11 px-4',
        block ? 'w-full' : '',
        VARIANTS[variant],
        className,
      ].join(' ')}
      {...rest}
    >
      {loading ? <LoaderCircle size={18} className="animate-spin" aria-hidden /> : Icon && <Icon size={18} strokeWidth={2} aria-hidden />}
      {children}
    </button>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  label: string; // nama aksesibel wajib
  tone?: 'default' | 'soft';
}

export function IconButton({ icon: Icon, label, tone = 'default', className = '', type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={[
        'inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition-[transform,background-color] duration-150 active:scale-95',
        tone === 'soft' ? 'bg-surface shadow-soft hover:bg-lavender-soft' : 'hover:bg-lavender-soft',
        className,
      ].join(' ')}
      {...rest}
    >
      <Icon size={22} strokeWidth={1.85} aria-hidden />
    </button>
  );
}
