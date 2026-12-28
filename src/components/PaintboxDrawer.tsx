import { Palette as PaletteIcon } from 'lucide-react';
import { FAMILY_GROUPS, PIGMENTS } from '../data/pigments';
import { usePaintbox } from '../context/PaintboxContext';
import Drawer from './Drawer';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function PaintboxDrawer({ open, onClose }: Props) {
  const { ownedIds, owns, toggle, setOwned, resetToStarter, onlyOwned, setOnlyOwned } = usePaintbox();
  const small = 'rounded-full border border-ink/20 bg-white px-3 py-1.5 text-xs font-medium transition-colors duration-300 hover:border-ink';

  return (
    <Drawer
      open={open}
      onClose={onClose}
      label="My paintbox"
      title={
        <>
          <PaletteIcon size={22} aria-hidden /> My paintbox
        </>
      }
      footer={
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={small} onClick={resetToStarter}>
            12-pan starter set
          </button>
          <button type="button" className={small} onClick={() => setOwned(PIGMENTS.map((p) => p.id))}>
            Select all
          </button>
          <button type="button" className={small} onClick={() => setOwned([])}>
            Clear
          </button>
          <span className="ml-auto text-xs text-ink-soft">{ownedIds.length} owned</span>
        </div>
      }
    >
      <p className="text-sm text-ink-soft">
        Tick the paints you own. With <strong className="font-medium text-ink">Only my paints</strong> switched on, palettes are built from
        these pigments and swaps suggest them first.
      </p>
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={onlyOwned} onChange={(e) => setOnlyOwned(e.target.checked)} className="h-4 w-4 accent-sap-dark" />
        Only build palettes from my paints
      </label>

      {FAMILY_GROUPS.map((group) => (
        <fieldset key={group.label} className="mt-6">
          <legend className="mb-2 font-sans text-xs font-semibold uppercase tracking-widest text-ink-soft">{group.label}</legend>
          <ul className="space-y-1">
            {PIGMENTS.filter((p) => group.families.includes(p.family)).map((p) => (
              <li key={p.id}>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 transition-colors duration-200 hover:bg-white">
                  <input type="checkbox" checked={owns(p.id)} onChange={() => toggle(p.id)} className="h-4 w-4 shrink-0 accent-sap-dark" />
                  <span
                    aria-hidden
                    className="swatch-dot h-7 w-7 shrink-0"
                    style={{ background: `linear-gradient(90deg, ${p.masstoneHex}, ${p.undertoneHex})` }}
                  />
                  <span className="min-w-0 text-sm leading-tight">
                    <span className="block">{p.name}</span>
                    <span className="font-mono text-xs text-ink-soft">{p.ci}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      ))}
    </Drawer>
  );
}
