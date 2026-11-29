import { Wallet } from 'lucide-react';

export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const lg = size === 'lg';
  return (
    <div className={`flex items-center ${lg ? 'flex-col gap-4' : 'gap-2.5'}`}>
      <span
        aria-hidden
        className={`inline-flex items-center justify-center bg-primary text-white shadow-[0_10px_24px_rgba(115,85,199,0.28)] ${lg ? 'size-[72px] rounded-[24px]' : 'size-10 rounded-[14px]'}`}
      >
        <Wallet size={lg ? 34 : 20} strokeWidth={1.9} />
      </span>
      <span className={`font-bold tracking-[-0.02em] text-ink ${lg ? 'text-[30px] leading-[38px]' : 'text-[19px] leading-6'}`}>FinNote</span>
    </div>
  );
}
