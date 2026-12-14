import { useId } from 'react';
import { Pigment } from '../data/pigments';

const TRANSPARENCY = { T: 'Transparent', ST: 'Semi-transparent', SO: 'Semi-opaque', O: 'Opaque' } as const;
const LEVEL = { none: 'None', low: 'Low', medium: 'Medium', high: 'High' } as const;

function TransparencyIcon({ value }: { value: Pigment['transparency'] }) {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" aria-hidden>
      <circle cx="8" cy="8" r="6" fill={value === 'O' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.4" />
      {(value === 'ST' || value === 'SO') && <path d="M8 2 A6 6 0 0 1 8 14 Z" fill="currentColor" opacity={value === 'ST' ? 0.45 : 0.85} />}
    </svg>
  );
}

const GRAIN_DOTS: Record<Pigment['granulation'], [number, number, number][]> = {
  none: [[8, 8, 4]],
  low: [[7, 8, 3.4], [12.5, 11, 1], [3.5, 4.5, 0.9]],
  medium: [[7, 7, 2.6], [12, 10, 1.4], [4, 12, 1.2], [12, 4, 1], [3, 4, 0.9]],
  high: [[8, 8, 1.6], [3.5, 4, 1.3], [12.5, 4.5, 1.2], [4, 12, 1.3], [12, 12, 1.4], [8, 2.8, 1], [8, 13.5, 1], [2.5, 8.2, 0.9], [13.6, 8.2, 0.9]],
};

function GranulationIcon({ value }: { value: Pigment['granulation'] }) {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" aria-hidden>
      {GRAIN_DOTS[value].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="currentColor" />
      ))}
    </svg>
  );
}

function StainingIcon({ value }: { value: Pigment['staining'] }) {
  const drop = 'M8 1.8 C8 1.8 3 7.6 3 10.4 A5 5 0 0 0 13 10.4 C13 7.6 8 1.8 8 1.8 Z';
  const clip = `${useId().replace(/[^a-zA-Z0-9_-]/g, '')}-half`;
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" aria-hidden>
      <defs>
        <clipPath id={clip}>
          <rect x="0" y="9" width="16" height="7" />
        </clipPath>
      </defs>
      <path d={drop} fill={value === 'high' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.3" />
      {value === 'medium' && <path d={drop} fill="currentColor" clipPath={`url(#${clip})`} />}
    </svg>
  );
}

/** Three compact rows: transparency, granulation and staining, each with an icon and words. */
export default function PropertyMeters({ pigment }: { pigment: Pigment }) {
  const rows = [
    { icon: <TransparencyIcon value={pigment.transparency} />, name: 'Transparency', value: TRANSPARENCY[pigment.transparency] },
    { icon: <GranulationIcon value={pigment.granulation} />, name: 'Granulation', value: LEVEL[pigment.granulation] },
    { icon: <StainingIcon value={pigment.staining} />, name: 'Staining', value: LEVEL[pigment.staining] },
  ];
  return (
    <dl className="space-y-1 text-xs text-ink-soft">
      {rows.map(({ icon, name, value }) => (
        <div key={name} className="flex items-center gap-1.5">
          {icon}
          <dt>{name}:</dt>
          <dd className="font-medium text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
