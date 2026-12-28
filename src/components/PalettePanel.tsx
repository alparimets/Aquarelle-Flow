import { useRef } from 'react';
import { Info, Lock, LockOpen, Palette as PaletteIcon, Shuffle } from 'lucide-react';
import { HARMONIES_BY_ID } from '../data/harmonyTemplates';
import { Pigment } from '../data/pigments';
import { usePaintbox } from '../context/PaintboxContext';
import { Palette, pairwiseMixes, substituteOptions } from '../lib/paletteEngine';
import MixingStrip from './MixingStrip';
import PigmentCard from './PigmentCard';

interface Props {
  palette: Palette;
  locked: boolean;
  onToggleLock: () => void;
  onShuffleHarmony: () => void;
  onSwap: (index: number, pigment: Pigment) => void;
  onOpenPaintbox: () => void;
}

const DILUTION_STOPS = [
  { value: 0.15, label: 'Tea' },
  { value: 0.55, label: 'Milk' },
  { value: 0.95, label: 'Cream' },
];

function dilutionName(value: number): string {
  return DILUTION_STOPS.reduce((best, stop) => (Math.abs(stop.value - value) < Math.abs(best.value - value) ? stop : best)).label;
}

export default function PalettePanel({ palette, locked, onToggleLock, onShuffleHarmony, onSwap, onOpenPaintbox }: Props) {
  const { ownedIds, onlyOwned, setOnlyOwned, owns } = usePaintbox();
  const container = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  const harmony = HARMONIES_BY_ID.get(palette.harmony);
  const count = palette.slots.length;
  const columns = count >= 4 ? 'lg:grid-cols-4' : count === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2';

  // Drives the CSS custom property directly, so 60fps slider moves never re-render the swatches.
  const setDilution = (value: number) => {
    container.current?.style.setProperty('--wash-alpha', String(value));
    if (status.current) status.current.textContent = dilutionName(value);
  };

  const toolButton =
    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift disabled:pointer-events-none disabled:opacity-40';

  return (
    <div ref={container} style={{ ['--wash-alpha' as string]: 0.55 }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex rounded-full bg-ink px-3 py-1 text-xs font-medium text-paper-card">
            {harmony?.label} · {count} Pigments
          </span>
          <p className="mt-1.5 max-w-md text-xs text-ink-soft">{harmony?.description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleLock}
            aria-pressed={locked}
            title={locked ? 'Unlock: new ideas get their own palette again' : 'Keep this palette while you shuffle ideas'}
            className={`${toolButton} ${locked ? 'border-ink bg-ink text-paper-card' : 'border-ink/20 bg-white text-ink'}`}
          >
            {locked ? <Lock size={14} aria-hidden /> : <LockOpen size={14} aria-hidden />}
            {locked ? 'Palette locked' : 'Lock palette'}
          </button>
          <button
            type="button"
            onClick={onShuffleHarmony}
            disabled={locked}
            className={`${toolButton} border-ink/20 bg-white text-ink`}
          >
            <Shuffle size={14} aria-hidden /> Shuffle harmony
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={onlyOwned}
            onClick={() => setOnlyOwned(!onlyOwned)}
            className={`${toolButton} border-ink/20 bg-white text-ink`}
          >
            <span aria-hidden className={`relative h-4 w-7 rounded-full transition-colors ${onlyOwned ? 'bg-sap-dark' : 'bg-paper-edge'}`}>
              <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-all ${onlyOwned ? 'left-3.5' : 'left-0.5'}`} />
            </span>
            Only my paints
          </button>
          <button type="button" onClick={onOpenPaintbox} className={`${toolButton} border-ink/20 bg-white text-ink`}>
            <PaletteIcon size={14} aria-hidden /> My paintbox ({ownedIds.length})
          </button>
        </div>
      </div>

      {palette.notice && (
        <p role="status" className="mt-3 flex items-start gap-2 rounded-xl border border-ochre/50 bg-ochre/10 px-3 py-2 text-xs">
          <Info size={14} aria-hidden className="mt-0.5 shrink-0" /> {palette.notice}
        </p>
      )}

      <div className={`mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 ${columns}`}>
        {palette.slots.map((slot, index) => (
          <PigmentCard
            key={`${slot.role}-${slot.pigment.id}`}
            role={slot.role}
            pigment={slot.pigment}
            owned={owns(slot.pigment.id)}
            substitutes={substituteOptions(slot.pigment, palette, ownedIds, onlyOwned)}
            onSwap={(pigment) => onSwap(index, pigment)}
          />
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
        <h4 className="font-sans text-xs font-semibold uppercase tracking-widest text-ink-soft">Mixing and dilution</h4>
        <label className="flex items-center gap-3 text-xs text-ink-soft">
          <span>Water to paint</span>
          <span className="flex flex-col">
            <input
              type="range"
              min={0.15}
              max={0.95}
              step={0.01}
              defaultValue={0.55}
              onInput={(e) => setDilution(Number(e.currentTarget.value))}
              aria-valuetext="Milk"
              onChange={(e) => e.currentTarget.setAttribute('aria-valuetext', dilutionName(Number(e.currentTarget.value)))}
              className="w-44 accent-sap-dark"
            />
            <span aria-hidden className="flex justify-between text-[10px] uppercase tracking-wider">
              {DILUTION_STOPS.map((s) => (
                <span key={s.label}>{s.label}</span>
              ))}
            </span>
          </span>
          <span ref={status} className="w-10 font-medium text-ink" aria-hidden>
            Milk
          </span>
        </label>
      </div>
      <p className="mb-3 mt-1 text-xs text-ink-soft">
        Tea is a pale, watery wash; cream is thick paint straight from the pan. Every swatch updates as you slide.
      </p>
      <MixingStrip mixes={pairwiseMixes(palette)} />
    </div>
  );
}
