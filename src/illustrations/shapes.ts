/** Tiny path toolkit for hand-painted looking shapes. All drawings use a 240 × 180 canvas. */

export type Pt = readonly [number, number];
export const W = 240;
export const H = 180;

const n = (v: number) => Math.round(v * 10) / 10;
const pt = ([x, y]: Pt) => `${n(x)} ${n(y)}`;

/** Catmull-Rom spline through the points, as cubic Béziers. */
function segments(pts: readonly Pt[], closed: boolean): string {
  const count = pts.length;
  const at = (i: number): Pt => (closed ? pts[(i + count) % count] : pts[Math.min(count - 1, Math.max(0, i))]);
  let d = '';
  const last = closed ? count : count - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${pt(c1)} ${pt(c2)} ${pt(p2)}`;
  }
  return d;
}

export function smoothClosed(pts: readonly Pt[]): string {
  return `M ${pt(pts[0])}${segments(pts, true)} Z`;
}

export function smoothOpen(pts: readonly Pt[]): string {
  return `M ${pt(pts[0])}${segments(pts, false)}`;
}

export function polygon(pts: readonly Pt[]): string {
  return `M ${pts.map(pt).join(' L ')} Z`;
}

export function polyline(pts: readonly Pt[]): string {
  return `M ${pts.map(pt).join(' L ')}`;
}

/** An organic, slightly irregular ellipse. */
export function blob(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rnd: () => number,
  { wobble = 0.08, points = 9, rotate = 0 }: { wobble?: number; points?: number; rotate?: number } = {},
): string {
  const rot = (rotate * Math.PI) / 180;
  const pts: Pt[] = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const k = 1 + (rnd() * 2 - 1) * wobble;
    const x = Math.cos(a) * rx * k;
    const y = Math.sin(a) * ry * k;
    pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return smoothClosed(pts);
}

export function circle(cx: number, cy: number, r: number): string {
  return `M ${n(cx - r)} ${n(cy)} a ${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0 a ${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0 Z`;
}

export function rect(x: number, y: number, w: number, h: number): string {
  return polygon([
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ]);
}

/** A ridge line through the points, filled down to `bottom`. */
export function hill(ridge: readonly Pt[], bottom = H): string {
  const first = ridge[0];
  const last = ridge[ridge.length - 1];
  return `${smoothOpen(ridge)} L ${pt([last[0], bottom])} L ${pt([first[0], bottom])} Z`;
}

/** A jagged ridge (mountains, pines): straight segments instead of curves. */
export function jaggedHill(ridge: readonly Pt[], bottom = H): string {
  const first = ridge[0];
  const last = ridge[ridge.length - 1];
  return polygon([...ridge, [last[0], bottom], [first[0], bottom]]);
}

export function polar([x, y]: Pt, angleDeg: number, dist: number): Pt {
  const a = (angleDeg * Math.PI) / 180;
  return [x + Math.cos(a) * dist, y + Math.sin(a) * dist];
}

/** A pointed leaf or petal from `base`, pointing at `angleDeg` (0 = right, 90 = down). */
export function leaf(base: Pt, angleDeg: number, length: number, width: number, bend = 0): string {
  const tip = polar(base, angleDeg + bend, length);
  const mid = polar(base, angleDeg + bend / 2, length * 0.5);
  const left = polar(mid, angleDeg - 90, width / 2);
  const right = polar(mid, angleDeg + 90, width / 2);
  return `M ${pt(base)} Q ${pt(polar(left, angleDeg - 180, length * 0.15))} ${pt(left)} Q ${pt(polar(left, angleDeg, length * 0.3))} ${pt(tip)} Q ${pt(polar(right, angleDeg, length * 0.3))} ${pt(right)} Q ${pt(polar(right, angleDeg - 180, length * 0.15))} ${pt(base)} Z`;
}

/** A rounded petal (wider tip), used for poppies, blossoms and daisies. */
export function petal(base: Pt, angleDeg: number, length: number, width: number): string {
  const tip = polar(base, angleDeg, length);
  const l1 = polar(polar(base, angleDeg, length * 0.55), angleDeg - 90, width / 2);
  const r1 = polar(polar(base, angleDeg, length * 0.55), angleDeg + 90, width / 2);
  const lt = polar(polar(base, angleDeg, length * 1.05), angleDeg - 90, width * 0.32);
  const rt = polar(polar(base, angleDeg, length * 1.05), angleDeg + 90, width * 0.32);
  return `M ${pt(base)} Q ${pt(polar(l1, angleDeg - 180, length * 0.3))} ${pt(l1)} Q ${pt(lt)} ${pt(tip)} Q ${pt(rt)} ${pt(r1)} Q ${pt(polar(r1, angleDeg - 180, length * 0.3))} ${pt(base)} Z`;
}

/** A pine tree silhouette: stacked, slightly ragged tiers. */
export function pine(x: number, groundY: number, height: number, rnd: () => number): string {
  const tiers = 4;
  const width = height * 0.42;
  const tier = (i: number) => {
    const y = groundY - height + (height * 0.88 * i) / tiers;
    const w = (width * i) / tiers;
    return { y, w, jitter: rnd() * 2 };
  };
  const levels = Array.from({ length: tiers }, (_, i) => tier(i + 1));
  const right: Pt[] = levels.flatMap(({ y, w, jitter }) => [[x + w / 2 + jitter, y], [x + w * 0.2, y - 1]] as Pt[]);
  const left: Pt[] = [...levels].reverse().flatMap(({ y, w, jitter }) => [[x - w * 0.2, y - 1], [x - w / 2 - jitter, y]] as Pt[]);
  return polygon([[x, groundY - height], ...right.slice(0, -1), [x + 1.5, groundY], [x - 1.5, groundY], ...left.slice(1)]);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Points along a gentle wave, for horizons, ripples and ribbons. */
export function wave(x0: number, x1: number, y: number, amp: number, count: number, rnd: () => number, phase = 0): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    pts.push([lerp(x0, x1, t), y + Math.sin(t * Math.PI * 2 + phase) * amp + (rnd() - 0.5) * amp * 0.6]);
  }
  return pts;
}
