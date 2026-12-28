import { PairMix } from '../lib/paletteEngine';
import WashSwatch from './WashSwatch';

interface Props {
  mixes: PairMix[];
}

export default function MixingStrip({ mixes }: Props) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {mixes.map(({ a, b, mix, tip, isShadowNeutral }) => (
        <li
          key={`${a.id}+${b.id}`}
          className={`rounded-2xl border p-3 ${isShadowNeutral ? 'border-ink/40 bg-white' : 'border-paper-edge bg-[#FAF8F5]'}`}
          style={{ colorScheme: 'light' }}
        >
          {isShadowNeutral && (
            <span className="mb-1 inline-flex rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-paper-card">
              Shadow neutral mix
            </span>
          )}
          <WashSwatch
            mass={mix.masstoneHex}
            undertone={mix.undertoneHex}
            granulation={mix.separating ? 'high' : 'none'}
            seed={`${a.id}+${b.id}`}
            label={`Mix of ${a.name} and ${b.name}: ${mix.name}${mix.separating ? ', separating into a granulating texture' : ''}`}
          />
          <p className="mt-1 text-sm">
            <span className="font-mono text-xs text-ink-soft">
              {a.ci} + {b.ci}
            </span>{' '}
            → <span className="font-medium">{mix.name}</span>
          </p>
          <p className="mt-1 text-xs leading-snug text-ink-soft">{tip}</p>
        </li>
      ))}
    </ul>
  );
}
