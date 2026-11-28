import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IconButton } from './Button';

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** Fokus terkunci di dalam modal, Escape menutup, fokus kembali ke pemicu, scroll body dikunci. */
function useModal(open: boolean, onClose: () => void) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const first = panel?.querySelector<HTMLElement>('[autofocus]') ?? panel?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? panel)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onCloseRef.current(); return; }
      if (e.key !== 'Tab' || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const [a, b] = [items[0], items[items.length - 1]];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); }
      else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      trigger?.focus?.();
    };
  }, [open]);

  return panelRef;
}

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

/** Bottom sheet di mobile, dialog di tengah layar pada tablet/desktop. */
export function BottomSheet({ open, onClose, title, children, footer }: SheetProps) {
  const panelRef = useModal(open, onClose);
  const titleId = useId();
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
      <div className="animate-fade absolute inset-0 bg-ink/30 backdrop-blur-[6px]" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="animate-sheet relative flex max-h-[min(92dvh,760px)] w-full flex-col rounded-t-sheet bg-surface shadow-lift outline-none md:max-w-[480px] md:rounded-sheet"
      >
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-line md:hidden" aria-hidden />
        <div className="flex items-center gap-2 px-5 pb-2 pt-3 md:pt-5">
          <h2 id={titleId} className="flex-1 text-section text-ink">{title}</h2>
          <IconButton icon={X} label="Tutup" onClick={onClose} className="-mr-2" />
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-2">{children}</div>
        {footer && <div className="pb-safe border-t border-line/70 px-5 pt-4 md:pb-5">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  actions: ReactNode;
}

/** Dialog konfirmasi kecil (hapus, keluar). */
export function Dialog({ open, onClose, title, description, children, actions }: DialogProps) {
  const panelRef = useModal(open, onClose);
  const titleId = useId();
  const descId = useId();
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-5">
      <div className="animate-fade absolute inset-0 bg-ink/35 backdrop-blur-[6px]" onClick={onClose} aria-hidden />
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className="animate-sheet relative w-full max-w-[360px] rounded-card bg-surface p-6 shadow-lift outline-none"
      >
        <h2 id={titleId} className="text-section text-ink">{title}</h2>
        {description && <div id={descId} className="mt-2 text-body text-ink-2">{description}</div>}
        {children && <div className="mt-4">{children}</div>}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{actions}</div>
      </div>
    </div>,
    document.body,
  );
}
