import { ReactNode, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  label: string;
  /** Binder rings down the left edge, for the sketchbook. */
  rings?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}

const RINGS = 'radial-gradient(circle at 14px 50%, #E9E1D3 0 6px, #cfc4b0 6px 7px, transparent 7px) 0 0 / 28px 56px repeat-y';

export default function Drawer({ open, onClose, title, label, rings = false, footer, children }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      opener?.focus();
    };
  }, [open, onClose]);

  const inset = rings ? 'pl-12 pr-4' : 'px-5';
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]">
          <motion.div
            className="absolute inset-0 bg-ink/40"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper-card shadow-card"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 34 }}
          >
            {rings && <div aria-hidden className="absolute inset-y-0 left-0 w-7" style={{ background: RINGS }} />}
            <header className={`flex items-center justify-between border-b border-paper-edge py-4 ${inset}`}>
              <h2 className="flex items-center gap-2 text-2xl">{title}</h2>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label={`Close ${label.toLowerCase()}`}
                className="rounded-full p-2 transition-colors duration-300 hover:bg-paper-edge"
              >
                <X size={20} aria-hidden />
              </button>
            </header>
            <div className={`flex-1 overflow-y-auto py-4 ${inset}`}>{children}</div>
            {footer && <footer className={`border-t border-paper-edge py-3 ${inset}`}>{footer}</footer>}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
