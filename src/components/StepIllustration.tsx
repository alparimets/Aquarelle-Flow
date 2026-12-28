import { useId, useMemo } from 'react';
import { BUILDERS, Paint, Stroke } from '../illustrations/archetypes';
import { ArtSpec } from '../illustrations/types';
import { PAPER_HEX, washAt } from '../lib/colorMixing';
import { PaintSet } from '../lib/paletteEngine';
import { seededRandom } from '../lib/random';

interface Props {
  art: ArtSpec;
  paints: PaintSet;
  /** 1 = pencil sketch only, 5 = finished painting. */
  step: number;
  seed: string;
  label: string;
  className?: string;
}

interface PaintedProps {
  strokes: readonly Stroke[];
  paints: PaintSet;
  step: number;
  label: string;
  className?: string;
  viewBox?: string;
}

const INK = '#2B2B2B';
const PENCIL = '#8C857B';

export function useStrokes(art: ArtSpec, seed: string): Stroke[] {
  return useMemo(() => {
    const build = BUILDERS[art.archetype] ?? BUILDERS.blobs;
    return build(art.variant, seededRandom(`${art.archetype}/${art.variant}/${seed}`));
  }, [art.archetype, art.variant, seed]);
}

function colourOf(paint: Paint, strength: number, paints: PaintSet): string {
  if (paint === 'white') return '#FFFEFB';
  if (paint === 'ink') return INK;
  const wash = paints[paint];
  return washAt(wash.mass, wash.under, strength);
}

/** A procedural watercolour painting of the idea, built up to the given step. */
export default function StepIllustration({ art, seed, ...rest }: Props) {
  return <PaintedSvg strokes={useStrokes(art, seed)} {...rest} />;
}

/** Renders strokes as watercolour: wobbly edges, wet-in-wet blurs, granulation and paper grain. */
export function PaintedSvg({ strokes, paints, step, label, className = '', viewBox = '0 0 240 180' }: PaintedProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const url = (name: string) => `url(#${uid}-${name})`;
  const painted = strokes.filter((s) => s.stage <= step);

  return (
    <svg
      viewBox={viewBox}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true} className={`block h-auto w-full ${className}`} style={{ colorScheme: 'light' }}>
      <defs>
        <filter id={`${uid}-edge`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="4" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="3.5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={`${uid}-soft`} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="2.6" result="blur" />
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="9" result="noise" />
          <feDisplacementMap in="blur" in2="noise" scale="6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={`${uid}-grain`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="4" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="3.5" xChannelSelector="R" yChannelSelector="G" result="shape" />
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="12" result="fine" />
          <feColorMatrix in="fine" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.6 0 0 0 -1.25" result="speck" />
          <feComposite in="speck" in2="shape" operator="in" result="grains" />
          <feComponentTransfer in="grains" result="soft-grains">
            <feFuncA type="linear" slope="0.3" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode in="shape" />
            <feMergeNode in="soft-grains" />
          </feMerge>
        </filter>
        <filter id={`${uid}-paper`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed="2" />
          <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0 0.33  0 0 0 0.5 0" />
        </filter>
        {painted.map((s, i) =>
          s.kind === 'graded' ? (
            <linearGradient key={i} id={`${uid}-g${i}`} x1="0" y1={s.upward ? '1' : '0'} x2="0" y2={s.upward ? '0' : '1'}>
              <stop offset="0" stopColor={colourOf(s.paint, s.strength, paints)} />
              <stop offset="1" stopColor={colourOf(s.paint, s.to ?? 0, paints)} />
            </linearGradient>
          ) : null,
        )}
      </defs>

      <rect width="240" height="180" fill={PAPER_HEX} />

      {step >= 2 && (
        <g style={{ isolation: 'isolate' }}>
          {painted.map((s, i) => {
            const colour = colourOf(s.paint, s.strength, paints);
            const role = s.paint === 'white' || s.paint === 'ink' ? null : paints[s.paint];
            const blend = s.paint === 'white' ? 'normal' : 'multiply';
            if (s.kind === 'line') {
              return (
                <path
                  key={i}
                  d={s.d}
                  fill="none"
                  stroke={colour}
                  strokeWidth={s.width ?? 1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={s.paint === 'ink' ? 0.85 : 0.9}
                  filter={url('edge')}
                  style={{ mixBlendMode: blend }}
                />
              );
            }
            if (s.kind === 'soft') {
              return <path key={i} d={s.d} fill={colour} opacity={0.85} filter={url('soft')} style={{ mixBlendMode: blend }} />;
            }
            const fill = s.kind === 'graded' ? url(`g${i}`) : colour;
            // Graded washes are full-bleed skies and water: no edge wobble, so no paper peeks in at the border.
            const filter = s.kind === 'graded' ? undefined : s.grain || role?.grainy ? url('grain') : url('edge');
            return (
              <path
                key={i}
                d={s.d}
                fill={fill}
                fillOpacity={s.paint === 'white' ? 0.96 : 0.88}
                // Pigment collects at the edge of a drying wash, leaving a slightly darker rim.
                stroke={s.paint === 'white' || s.kind === 'graded' ? 'none' : colourOf(s.paint, Math.min(1, s.strength + 0.2), paints)}
                strokeWidth={0.9}
                strokeOpacity={0.45}
                filter={filter}
                style={{ mixBlendMode: blend }}
              />
            );
          })}
        </g>
      )}

      <g fill="none" stroke={PENCIL} strokeWidth={0.6} opacity={step === 1 ? 0.9 : 0.28} filter={url('edge')}>
        {strokes
          .filter((s) => s.sketch)
          .map((s, i) => (
            <path key={i} d={s.d} />
          ))}
      </g>

      <rect width="240" height="180" filter={url('paper')} opacity={0.18} style={{ mixBlendMode: 'multiply' }} />
    </svg>
  );
}
