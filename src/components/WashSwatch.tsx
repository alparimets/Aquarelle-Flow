import { useId, useMemo } from 'react';
import { Granulation } from '../data/pigments';
import { washAt } from '../lib/colorMixing';
import { blob } from '../illustrations/shapes';
import { seededRandom } from '../lib/random';

interface Props {
  mass: string;
  undertone: string;
  granulation: Granulation;
  label: string;
  seed: string;
  className?: string;
}

/**
 * A single brushstroke: concentrated masstone on the left fading into a diluted glaze on the right.
 * The masstone layer's opacity follows the --wash-alpha custom property, so the dilution slider can
 * restyle every swatch at once without re-rendering.
 */
export default function WashSwatch({ mass, undertone, granulation, label, seed, className = '' }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const shape = useMemo(() => {
    const rnd = seededRandom(seed);
    const top = Array.from({ length: 7 }, (_, i) => [8 + i * 24, 12 + rnd() * 6 - (i === 0 ? -4 : 0)] as const);
    const bottom = Array.from({ length: 7 }, (_, i) => [152 - i * 24, 46 - rnd() * 6 + (i === 6 ? -4 : 0)] as const);
    const pts = [...top, ...bottom];
    const head = blob(18, 29, 14, 16, rnd, { wobble: 0.12 });
    const d = `M ${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')} Z`;
    return { d, head };
  }, [seed]);
  const grainy = granulation === 'medium' || granulation === 'high';
  const grainStrength = granulation === 'high' ? 0.55 : 0.35;

  return (
    <svg viewBox="0 0 160 58" role="img" aria-label={label} className={`block h-auto w-full ${className}`}>
      <defs>
        <linearGradient id={`${uid}-under`} x1="0" x2="1">
          <stop offset="0" stopColor={undertone} />
          <stop offset="1" stopColor={washAt(mass, undertone, 0.22)} />
        </linearGradient>
        <linearGradient id={`${uid}-mass`} x1="0" x2="1">
          <stop offset="0" stopColor={mass} stopOpacity="1" />
          <stop offset="0.45" stopColor={mass} stopOpacity="0.55" />
          <stop offset="0.85" stopColor={mass} stopOpacity="0" />
        </linearGradient>
        <filter id={`${uid}-edge`} x="-5%" y="-10%" width="110%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="5" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" result="shape" />
          {grainy && (
            <>
              <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="21" result="fine" />
              <feColorMatrix in="fine" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.8 0 0 0 -1.3" result="speck" />
              <feComposite in="speck" in2="shape" operator="in" result="grains" />
              <feComponentTransfer in="grains" result="soft-grains">
                <feFuncA type="linear" slope={grainStrength} />
              </feComponentTransfer>
              <feMerge>
                <feMergeNode in="shape" />
                <feMergeNode in="soft-grains" />
              </feMerge>
            </>
          )}
        </filter>
      </defs>
      <g filter={`url(#${uid}-edge)`}>
        <path d={shape.d} fill={`url(#${uid}-under)`} style={{ opacity: 'calc(0.35 + var(--wash-alpha, 0.55) * 0.65)' }} />
        <path d={`${shape.d} ${shape.head}`} fill={`url(#${uid}-mass)`} style={{ opacity: 'var(--wash-alpha, 0.55)', mixBlendMode: 'multiply' }} />
      </g>
    </svg>
  );
}
