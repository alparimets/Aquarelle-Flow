import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeftRight, Check } from 'lucide-react';
import { ROLE_HINTS, ROLE_LABELS, Role } from '../data/harmonyTemplates';
import { Pigment } from '../data/pigments';
import { SubstituteOption } from '../lib/paletteEngine';
import PropertyMeters from './PropertyMeters';
import WashSwatch from './WashSwatch';

interface Props {
  role: Role;
  pigment: Pigment;
  owned: boolean;
  substitutes: SubstituteOption[];
  onSwap: (pigment: Pigment) => void;
}

const ROLE_COLOURS: Record<Role, string> = {
  base: '#6BA3BE',
  mid: '#7A9A65',
  shadow: '#6B645B',
  accent: '#D46A7E',
};

const TEMPERATURE = { warm: 'Warm', cool: 'Cool', neutral: 'Neutral' } as const;

export function RolePill({ role }: { role: Role }) {
  const accent = ROLE_COLOURS[role];
  return (
    <span
      title={ROLE_HINTS[role]}
      className="inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-ink"
      style={{ backgroundColor: `${accent}22`, borderColor: `${accent}77` }}
    >
      {ROLE_LABELS[role]}
    </span>
  );
}

export default function PigmentCard({ role, pigment, owned, substitutes, onSwap }: Props) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <article ref={wrapper} aria-label={`${ROLE_LABELS[role]}: ${pigment.name}`} className="relative flex flex-col rounded-2xl border border-paper-edge bg-[#FAF8F5] p-3" style={{ colorScheme: 'light' }}>
      <div className="flex items-center justify-between gap-2">
        <RolePill role={role} />
        {owned && (
          <span className="inline-flex items-center gap-1 text-[11px] text-sap-dark" title="In your paintbox">
            <Check size={12} aria-hidden /> Owned
          </span>
        )}
      </div>
      <WashSwatch
        mass={pigment.masstoneHex}
        undertone={pigment.undertoneHex}
        granulation={pigment.granulation}
        seed={pigment.id}
        label={`${pigment.name} swatch, from concentrated masstone to a diluted wash`}
        className="my-2"
      />
      <h4 className="font-sans text-sm font-semibold leading-tight">{pigment.name}</h4>
      <p className="mb-2 mt-0.5 font-mono text-xs text-ink-soft">
        {pigment.ci} · {TEMPERATURE[pigment.temperature]}
      </p>
      <PropertyMeters pigment={pigment} />
      <p className="mt-2 flex-1 text-xs leading-snug text-ink-soft">{pigment.behaviorNote}</p>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={listId}
        disabled={substitutes.length === 0}
        className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-full border border-ink/20 bg-white px-3 py-1.5 text-xs font-medium transition-all duration-300 hover:border-ink disabled:opacity-40"
      >
        <ArrowLeftRight size={13} aria-hidden /> Swap pigment
      </button>
      {open && (
        <div
          id={listId}
          role="group"
          aria-label={`Substitutes for ${pigment.name}`}
          className="absolute inset-x-0 top-full z-20 mt-2 rounded-2xl border border-paper-edge bg-paper-card p-2 shadow-card"
        >
          <ul className="space-y-1">
            {substitutes.map((option) => (
              <li key={option.pigment.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSwap(option.pigment);
                    setOpen(false);
                  }}
                  className="flex w-full items-start gap-2 rounded-xl p-2 text-left transition-colors duration-200 hover:bg-white"
                >
                  <span
                    aria-hidden
                    className="swatch-dot mt-0.5 h-6 w-6 shrink-0"
                    style={{ background: `linear-gradient(90deg, ${option.pigment.masstoneHex}, ${option.pigment.undertoneHex})` }}
                  />
                  <span className="min-w-0 text-xs leading-snug">
                    <span className="block text-sm font-medium">
                      {option.pigment.name} <span className="font-mono text-xs text-ink-soft">{option.pigment.ci}</span>
                    </span>
                    <span className="block text-ink-soft">{option.note}</span>
                    {option.owned && <span className="mt-0.5 inline-flex items-center gap-1 text-sap-dark"><Check size={11} aria-hidden /> In your paintbox</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
