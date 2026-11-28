import { Eye, EyeOff } from 'lucide-react';
import { useId, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { formatThousands } from '../lib/format';

interface FieldShellProps {
  id: string;
  label: string;
  helper?: string;
  error?: string;
  children: ReactNode;
}

function FieldShell({ id, label, helper, error, children }: FieldShellProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-label text-ink">{label}</label>
      {children}
      {/* Ruang tetap agar layout tidak bergeser saat pesan error muncul */}
      <p id={`${id}-msg`} className={`min-h-[18px] text-caption ${error ? 'text-expense-text' : 'text-ink-2'}`} aria-live="polite">
        {error ?? helper ?? ''}
      </p>
    </div>
  );
}

const inputBase =
  'w-full min-h-[52px] rounded-control border bg-surface px-4 text-body text-ink placeholder:text-muted transition-colors duration-150 outline-none focus:border-primary focus:ring-4 focus:ring-lavender-soft disabled:bg-bg disabled:text-ink-2';

const borderFor = (error?: string) => (error ? 'border-expense-text' : 'border-line');

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helper?: string;
  error?: string;
}

export function TextField({ label, helper, error, id, className = '', ...rest }: TextFieldProps) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <FieldShell id={fid} label={label} helper={helper} error={error}>
      <input
        id={fid}
        aria-invalid={!!error || undefined}
        aria-describedby={`${fid}-msg`}
        className={`${inputBase} ${borderFor(error)} ${className}`}
        {...rest}
      />
    </FieldShell>
  );
}

export function PasswordField(props: Omit<TextFieldProps, 'type'>) {
  const [show, setShow] = useState(false);
  const auto = useId();
  const fid = props.id ?? auto;
  const { label, helper, error, className = '', ...rest } = props;
  return (
    <FieldShell id={fid} label={label} helper={helper} error={error}>
      <div className="relative">
        <input
          {...rest}
          id={fid}
          type={show ? 'text' : 'password'}
          aria-invalid={!!error || undefined}
          aria-describedby={`${fid}-msg`}
          className={`${inputBase} ${borderFor(error)} pr-14 ${className}`}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          aria-pressed={show}
          className="absolute right-1 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-ink-2 hover:bg-lavender-soft"
        >
          {show ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
        </button>
      </div>
    </FieldShell>
  );
}

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  helper?: string;
  error?: string;
}

export function TextArea({ label, helper, error, id, className = '', ...rest }: TextAreaProps) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <FieldShell id={fid} label={label} helper={helper} error={error}>
      <textarea
        id={fid}
        rows={2}
        aria-invalid={!!error || undefined}
        aria-describedby={`${fid}-msg`}
        className={`${inputBase} ${borderFor(error)} resize-none py-3.5 ${className}`}
        {...rest}
      />
    </FieldShell>
  );
}

interface AmountFieldProps {
  label: string;
  value: number;
  onChange: (n: number) => void;
  error?: string;
  autoFocus?: boolean;
  tone?: 'income' | 'expense';
}

/** Input nominal besar dengan prefiks Rp; tampilan memakai pemisah ribuan, nilai tetap angka. */
export function AmountField({ label, value, onChange, error, autoFocus, tone }: AmountFieldProps) {
  const id = useId();
  const display = value > 0 ? formatThousands(value) : '';
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-label text-ink-2">{label}</label>
      <div
        className={`flex items-baseline gap-2 rounded-card border bg-surface px-5 py-4 transition-colors focus-within:border-primary focus-within:ring-4 focus-within:ring-lavender-soft ${borderFor(error)}`}
      >
        <span className={`text-section ${tone === 'income' ? 'text-income-text' : 'text-ink-2'}`} aria-hidden>Rp</span>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          placeholder="0"
          autoFocus={autoFocus}
          value={display}
          aria-invalid={!!error || undefined}
          aria-describedby={`${id}-msg`}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, '').slice(0, 13);
            onChange(digits ? Number(digits) : 0);
          }}
          className="tabular w-full min-w-0 bg-transparent text-balance-amount text-ink outline-none placeholder:text-lavender-medium"
        />
      </div>
      <p id={`${id}-msg`} className="min-h-[18px] text-caption text-expense-text" aria-live="polite">{error ?? ''}</p>
    </div>
  );
}
