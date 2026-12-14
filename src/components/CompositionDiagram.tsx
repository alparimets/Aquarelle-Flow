import { useId } from 'react';
import { Focus, FormatSpec, Layout, Region } from '../data/studies';
import { washAt } from '../lib/colorMixing';
import { PaintSet } from '../lib/paletteEngine';

interface Props {
  layout: Layout;
  format: FormatSpec;
  paints: PaintSet;
  focus: Focus | null;
}

const BOX_W = 240;
const BOX_H = 170;
const PAD = 14;
const GRAPHITE = '#5E5850';

/** A clean, schematic thumbnail of the framing rule, in the shape of the chosen format. */
export default function CompositionDiagram({ layout, format, paints, focus }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const pageW = Math.min(BOX_W - PAD * 2, (BOX_H - PAD * 2) * format.aspect);
  const pageH = pageW / format.aspect;
  const ox = (BOX_W - pageW) / 2;
  const oy = (BOX_H - pageH) / 2;
  const X = (x: number) => ox + x * pageW;
  const Y = (y: number) => oy + y * pageH;
  const fill = (paint: Region['paint']) => washAt(paints[paint].mass, paints[paint].under, paint === 'base' ? 0.32 : 0.5);

  const shape = (r: Region, i: number) => {
    const common = { fill: fill(r.paint), stroke: GRAPHITE, strokeWidth: 0.6, strokeOpacity: 0.5, opacity: 0.9 };
    if (r.shape === 'rect') return <rect key={i} x={X(r.x)} y={Y(r.y)} width={r.w * pageW} height={r.h * pageH} {...common} />;
    if (r.shape === 'ellipse') return <ellipse key={i} cx={X(r.cx)} cy={Y(r.cy)} rx={r.rx * pageW} ry={r.ry * pageH} {...common} />;
    return <polygon key={i} points={r.points.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')} {...common} />;
  };
  // Labels sit inside their shape, except when the focal marker is there too: then just below it.
  const labelPos = (r: Region): [number, number] => {
    if (r.shape === 'rect') return [X(r.x + r.w / 2), Y(r.y + Math.min(r.h / 2, 0.12))];
    if (r.shape === 'poly') return [X(0.4), Y(0.62)];
    const holdsFocal = Math.hypot((layout.focal[0] - r.cx) / r.rx, (layout.focal[1] - r.cy) / r.ry) < 1;
    return holdsFocal ? [X(r.cx), Y(r.cy + r.ry) + 8] : [X(r.cx), Y(r.cy)];
  };

  const [fx, fy] = [X(layout.focal[0]), Y(layout.focal[1])];
  const text = { fontSize: 7.5, fill: GRAPHITE, fontFamily: 'Plus Jakarta Sans, system-ui, sans-serif', textAnchor: 'middle' as const };
  const description = `${layout.name} on a ${format.label.toLowerCase()} (${format.size}). ${layout.rule}`;

  return (
    <svg viewBox={`0 0 ${BOX_W} ${BOX_H}`} role="img" aria-label={description} className="block h-auto w-full" style={{ colorScheme: 'light' }}>
      <defs>
        <clipPath id={`${uid}-page`}>
          {format.circle ? (
            <circle cx={BOX_W / 2} cy={BOX_H / 2} r={pageH / 2} />
          ) : (
            <rect x={ox} y={oy} width={pageW} height={pageH} />
          )}
        </clipPath>
        <marker id={`${uid}-arrow`} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L8 4 L0 8 Z" fill={GRAPHITE} />
        </marker>
      </defs>

      {format.circle ? (
        <circle cx={BOX_W / 2} cy={BOX_H / 2} r={pageH / 2} fill="#FAF8F5" stroke={GRAPHITE} strokeWidth={1} />
      ) : (
        <rect x={ox} y={oy} width={pageW} height={pageH} fill="#FAF8F5" stroke={GRAPHITE} strokeWidth={1} />
      )}

      <g clipPath={`url(#${uid}-page)`}>
        {layout.regions.map(shape)}
        {[1, 2].map((k) => (
          <g key={k} stroke={GRAPHITE} strokeOpacity={0.35} strokeDasharray="2 3" strokeWidth={0.6}>
            <line x1={X(k / 3)} y1={oy} x2={X(k / 3)} y2={oy + pageH} />
            <line x1={ox} y1={Y(k / 3)} x2={ox + pageW} y2={Y(k / 3)} />
          </g>
        ))}
        {layout.horizon !== undefined && (
          <line x1={ox} y1={Y(layout.horizon)} x2={ox + pageW} y2={Y(layout.horizon)} stroke={GRAPHITE} strokeWidth={0.9} />
        )}
        {layout.regions.map((r, i) =>
          r.label && pageW > 70 ? (
            <text key={i} x={labelPos(r)[0]} y={labelPos(r)[1] + 2.5} {...text}>
              {r.label}
            </text>
          ) : null,
        )}
        {layout.arrow && (
          <line
            x1={X(layout.arrow[0][0])}
            y1={Y(layout.arrow[0][1])}
            x2={X(layout.arrow[1][0])}
            y2={Y(layout.arrow[1][1])}
            stroke={GRAPHITE}
            strokeWidth={0.9}
            strokeDasharray="3 2"
            markerEnd={`url(#${uid}-arrow)`}
          />
        )}
        <text x={X(layout.paper[0])} y={Y(layout.paper[1])} {...text} fontStyle="italic" fontWeight={focus?.overlay === 'paper' ? 700 : 400}>
          {focus?.overlay === 'paper' ? '≈40% paper' : 'paper'}
        </text>
      </g>

      {focus?.overlay === 'dark-focal' && <circle cx={fx} cy={fy} r={5} fill={paints.shadow.mass} />}
      {focus?.overlay === 'hard-edge' && <line x1={fx - 10} y1={fy + 8} x2={fx + 10} y2={fy - 8} stroke={GRAPHITE} strokeWidth={1.8} />}
      <circle cx={fx} cy={fy} r={8} fill="none" stroke={GRAPHITE} strokeWidth={1} />
      <line x1={fx - 11} y1={fy} x2={fx + 11} y2={fy} stroke={GRAPHITE} strokeWidth={0.6} />
      <line x1={fx} y1={fy - 11} x2={fx} y2={fy + 11} stroke={GRAPHITE} strokeWidth={0.6} />
      <text x={Math.min(fx, BOX_W - 30)} y={Math.max(fy - 13, 9)} {...text} fontWeight={600}>
        {focus?.overlay === 'dark-focal' ? 'darkest dark' : 'focal point'}
      </text>
    </svg>
  );
}
