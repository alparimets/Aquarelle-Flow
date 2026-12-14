import {
  H,
  Pt,
  W,
  blob,
  circle,
  hill,
  jaggedHill,
  leaf,
  lerp,
  petal,
  pine,
  polar,
  polygon,
  polyline,
  rect,
  smoothClosed,
  smoothOpen,
  wave,
} from './shapes';
import { ArchetypeId } from './types';

/** Which colour a stroke is painted in: one of the palette roles, bare paper (white) or ink. */
export type Paint = 'base' | 'mid' | 'shadow' | 'accent' | 'white' | 'ink';
/** 2 first wash · 3 forms · 4 shadows · 5 details. Stage 1 is the pencil sketch of everything. */
export type Stage = 2 | 3 | 4 | 5;

export interface Stroke {
  d: string;
  paint: Paint;
  stage: Stage;
  /** 0 bare paper → 0.5 pale undertone → 1 full masstone. */
  strength: number;
  /** wash: crisp edge · soft: wet-in-wet · graded: fades from `strength` to `to` · line: a brush line. */
  kind: 'wash' | 'soft' | 'graded' | 'line';
  to?: number;
  width?: number;
  /** Graded washes run top-to-bottom unless they run bottom-to-top. */
  upward?: boolean;
  /** Include in the pencil sketch. */
  sketch: boolean;
  /** Force the granulating texture regardless of the pigment. */
  grain?: boolean;
}

type Opt = Partial<Omit<Stroke, 'd' | 'paint' | 'stage'>>;

export const wash = (d: string, paint: Paint, stage: Stage, strength = 0.6, opt: Opt = {}): Stroke => ({
  d,
  paint,
  stage,
  strength,
  kind: 'wash',
  sketch: paint !== 'white',
  ...opt,
});
export const soft = (d: string, paint: Paint, stage: Stage, strength = 0.5, opt: Opt = {}): Stroke =>
  wash(d, paint, stage, strength, { kind: 'soft', sketch: false, ...opt });
export const graded = (d: string, paint: Paint, stage: Stage, from: number, to: number, opt: Opt = {}): Stroke =>
  wash(d, paint, stage, from, { kind: 'graded', to, sketch: false, ...opt });
export const line = (d: string, paint: Paint, stage: Stage, width = 1.5, strength = 0.8, opt: Opt = {}): Stroke =>
  wash(d, paint, stage, strength, { kind: 'line', width, sketch: paint !== 'ink' && paint !== 'white', ...opt });
export const white = (d: string, stage: Stage, opt: Opt = {}): Stroke => wash(d, 'white', stage, 1, { sketch: false, ...opt });
export const ink = (d: string, stage: Stage = 5, width = 1): Stroke => line(d, 'ink', stage, width, 1);

export const dots = (pts: readonly Pt[], r: number | ((i: number) => number)) =>
  pts.map((p, i) => circle(p[0], p[1], typeof r === 'number' ? r : r(i))).join(' ');

const sky = (paint: Paint = 'base', bottom = H, from = 0.55, to = 0.05) => graded(rect(0, 0, W, bottom), paint, 2, from, to);

export function scatter(rnd: () => number, count: number, x0: number, x1: number, y0: number, y1: number): Pt[] {
  return Array.from({ length: count }, () => [lerp(x0, x1, rnd()), lerp(y0, y1, rnd())] as Pt);
}

function mirror(ridge: readonly Pt[], axis: number): Pt[] {
  return ridge.map(([x, y]) => [x, axis * 2 - y] as Pt);
}

// ————— Landscapes —————

function mountains(variant: string, rnd: () => number): Stroke[] {
  if (variant === 'pines') {
    const ridge: Pt[] = wave(0, W, 118, 6, 6, rnd, 1);
    const trees = [30, 52, 70, 98, 120, 150, 176, 204, 222].map((x, i) =>
      pine(x + rnd() * 6, 124 + Math.sin(i) * 4, 38 + rnd() * 26, rnd),
    );
    const farTrees = [14, 44, 84, 134, 166, 196, 232].map((x) => pine(x, 108, 16 + rnd() * 8, rnd));
    return [
      sky('base', H, 0.6, 0.08),
      soft(hill(wave(0, W, 100, 5, 5, rnd)), 'shadow', 3, 0.3),
      wash(hill(ridge), 'mid', 3, 0.55),
      wash(farTrees.join(' '), 'shadow', 4, 0.45, { sketch: false }),
      wash(trees.join(' '), 'shadow', 4, 0.85),
      soft(circle(186, 40, 13), 'accent', 5, 0.35),
      ink(`${polyline([[60, 40], [64, 37], [68, 40]])} ${polyline([[74, 33], [78, 30], [82, 33]])}`, 5, 0.9),
    ];
  }
  if (variant === 'hills') {
    return [
      sky('base', H, 0.5, 0.05),
      soft(hill(wave(0, W, 78, 8, 3, rnd, 0.5)), 'shadow', 3, 0.28),
      wash(hill(wave(0, W, 96, 10, 3, rnd, 2)), 'mid', 3, 0.42),
      wash(hill(wave(0, W, 120, 12, 2, rnd, 4)), 'mid', 4, 0.62),
      wash(hill(wave(0, W, 146, 10, 2, rnd, 1)), 'shadow', 4, 0.6),
      white(rect(150, 99, 12, 8), 5),
      wash(polygon([[148, 100], [156, 93], [164, 100]]), 'accent', 5, 0.75, { sketch: false }),
      wash(dots(scatter(rnd, 14, 10, 230, 124, 140), 2.2), 'shadow', 5, 0.7, { sketch: false }),
    ];
  }
  if (variant === 'dunes') {
    const crest1: Pt[] = [[0, 112], [60, 96], [130, 70], [190, 92], [W, 104]];
    const crest2: Pt[] = [[0, 150], [70, 128], [140, 118], [200, 138], [W, 140]];
    return [
      sky('base', H, 0.5, 0.08),
      soft(circle(62, 44, 16), 'accent', 2, 0.45),
      wash(hill(crest1), 'mid', 3, 0.45),
      wash(polygon([[130, 70], [190, 92], [W, 104], [W, 140], [150, 118]]), 'shadow', 4, 0.45, { sketch: false }),
      wash(hill(crest2), 'mid', 3, 0.6),
      wash(polygon([[140, 118], [200, 138], [W, 140], [W, H], [170, H]]), 'shadow', 4, 0.55, { sketch: false }),
      wash(dots(Array.from({ length: 7 }, (_, i) => [80 + i * 9, 140 - i * 2.5] as Pt), 1.3), 'shadow', 5, 0.8, { sketch: false }),
    ];
  }
  // peaks
  const far: Pt[] = [[0, 96], [34, 70], [58, 84], [96, 52], [128, 78], [160, 60], [200, 86], [W, 72]];
  const mid: Pt[] = [[0, 118], [40, 96], [86, 112], [124, 90], [170, 116], [210, 100], [W, 110]];
  const near: Pt[] = wave(0, W, 142, 7, 4, rnd, 3);
  return [
    sky('base', H, 0.55, 0.05),
    wash(jaggedHill(far), 'shadow', 3, 0.32),
    white(polygon([[96, 52], [88, 62], [96, 60], [103, 64]]), 5),
    white(polygon([[160, 60], [153, 68], [161, 66], [168, 70]]), 5),
    wash(jaggedHill(mid), 'mid', 3, 0.5),
    soft(rect(0, 104, W, 10), 'white', 4, 0.6),
    wash(hill(near), 'shadow', 4, 0.75),
    wash([pine(30, 146, 24, rnd), pine(44, 148, 18, rnd), pine(206, 144, 26, rnd)].join(' '), 'shadow', 5, 0.95, { sketch: false }),
  ];
}

function lake(variant: string, rnd: () => number): Stroke[] {
  const horizon = 96;
  if (variant === 'island') {
    const island: Pt[] = [[92, horizon], [104, 90], [122, 86], [140, 89], [154, horizon]];
    const treeBlob = [blob(112, 80, 7, 9, rnd), blob(124, 76, 8, 11, rnd), blob(136, 81, 6, 8, rnd)].join(' ');
    return [
      sky('base', horizon, 0.55, 0.12),
      graded(rect(0, horizon, W, H - horizon), 'base', 2, 0.2, 0.55),
      soft(circle(180, 52, 14), 'accent', 2, 0.35),
      wash(hill(island, horizon + 1), 'mid', 3, 0.6),
      wash(treeBlob, 'shadow', 4, 0.75),
      soft(hill(mirror(island, horizon), horizon) + ' ' + rect(96, horizon, 56, 8), 'shadow', 4, 0.35),
      line(polyline([[0, horizon], [W, horizon]]), 'white', 5, 1.2),
      line(
        [0, 1, 2, 3].map((i) => polyline([[150 + i * 6, 118 + i * 12], [200 - i * 4, 118 + i * 12]])).join(' '),
        'white',
        5,
        1.4,
      ),
      line([0, 1, 2].map((i) => polyline([[170 + i * 4, 102 + i * 6], [190 - i * 3, 102 + i * 6]])).join(' '), 'accent', 5, 1.4, 0.5),
    ];
  }
  const shore: Pt[] = [[0, 70], [40, 62], [80, 76], [130, 58], [180, 74], [W, 66]];
  const shoreFull: Pt[] = [...shore];
  return [
    sky('base', horizon, 0.55, 0.12),
    graded(rect(0, horizon, W, H - horizon), 'base', 2, 0.15, 0.5),
    soft(circle(70, 40, 12), 'accent', 2, 0.4),
    wash(hill(shoreFull, horizon + 1), 'mid', 3, 0.55),
    soft(hill(mirror(shoreFull, horizon), horizon) + ` L 0 ${horizon} Z`, 'mid', 3, 0.42),
    wash(smoothClosed([[0, 150], [40, 140], [70, 152], [90, H], [0, H]]), 'shadow', 4, 0.75),
    line(Array.from({ length: 7 }, (_, i) => smoothOpen([[14 + i * 9, 152], [16 + i * 9, 132 - rnd() * 10]])).join(' '), 'shadow', 5, 1.2, 0.85),
    line([0, 1, 2, 3].map((i) => polyline([[110 + i * 8, 112 + i * 14], [200 - i * 6, 112 + i * 14]])).join(' '), 'white', 5, 1.3),
    line([0, 1, 2].map((i) => polyline([[62 + i * 3, 104 + i * 8], [80 - i * 3, 104 + i * 8]])).join(' '), 'accent', 5, 1.5, 0.55),
  ];
}

function meadow(variant: string, rnd: () => number): Stroke[] {
  const horizon = 92;
  const treeLine = Array.from({ length: 9 }, (_, i) => blob(i * 30 + 6, horizon - 4, 18, 9, rnd)).join(' ');
  if (variant === 'rows') {
    const vp: Pt = [132, horizon];
    const rows = Array.from({ length: 7 }, (_, i) => {
      const x0 = -60 + i * 56;
      return polygon([vp, [x0, H], [x0 + 30, H]]);
    });
    return [
      sky('base', horizon, 0.5, 0.1),
      wash(rect(0, horizon, W, H - horizon), 'mid', 2, 0.35, { sketch: false }),
      soft(treeLine, 'mid', 3, 0.45),
      wash(rows.join(' '), 'accent', 3, 0.55),
      wash(rows.map((_, i) => polygon([vp, [-60 + i * 56 + 22, H], [-60 + i * 56 + 30, H]])).join(' '), 'shadow', 4, 0.5, { sketch: false }),
      wash(blob(196, horizon - 10, 10, 9, rnd) + ' ' + rect(195, horizon - 4, 2, 6), 'shadow', 4, 0.8),
      wash(dots(scatter(rnd, 40, 0, W, 150, 178), (i) => 1.5 + (i % 3)), 'accent', 5, 0.85, { sketch: false }),
    ];
  }
  if (variant === 'field') {
    return [
      sky('base', horizon + 10, 0.5, 0.05),
      wash(hill(wave(0, W, horizon, 4, 3, rnd)), 'mid', 2, 0.35),
      soft(treeLine, 'shadow', 3, 0.35),
      wash(hill(wave(0, W, 128, 6, 2, rnd, 1)), 'mid', 3, 0.55),
      line(
        Array.from({ length: 26 }, (_, i) => {
          const x = 4 + i * 9 + rnd() * 4;
          return smoothOpen([[x, H], [x + 4, 158], [x + 10, 140 - rnd() * 12]]);
        }).join(' '),
        'shadow',
        4,
        1.3,
        0.6,
      ),
      wash(dots(scatter(rnd, 16, 0, W, 132, 150), 2), 'accent', 5, 0.7, { sketch: false }),
      ink(`${polyline([[150, 40], [154, 37], [158, 40]])} ${polyline([[164, 32], [168, 29], [172, 32]])}`, 5, 0.9),
    ];
  }
  // flowers
  return [
    sky('base', horizon, 0.5, 0.08),
    wash(rect(0, horizon, W, H - horizon), 'base', 2, 0.3, { sketch: false }),
    soft(treeLine, 'mid', 3, 0.55),
    graded(rect(0, horizon + 6, W, H - horizon - 6), 'mid', 3, 0.3, 0.65),
    line(
      Array.from({ length: 30 }, (_, i) => {
        const x = i * 8 + rnd() * 5;
        return smoothOpen([[x, H], [x + 2, 160], [x + 5 - rnd() * 8, 146 - rnd() * 10]]);
      }).join(' '),
      'shadow',
      4,
      1.2,
      0.6,
    ),
    wash(dots(scatter(rnd, 30, 0, W, 104, 126), 1.4), 'accent', 5, 0.7, { sketch: false }),
    wash(dots(scatter(rnd, 18, 0, W, 130, 172), (i) => 2.5 + (i % 3)), 'accent', 5, 0.85, { sketch: false }),
    white(dots(scatter(rnd, 10, 0, W, 130, 172), 2.2), 5),
  ];
}

function tree(variant: string, rnd: () => number): Stroke[] {
  if (variant === 'birch') {
    const trunks = [
      [52, 9],
      [92, 6],
      [150, 11],
      [196, 7],
    ] as const;
    const trunkPaths = trunks.map(([x, w]) => polygon([[x - w / 2 + 2, 0], [x + w / 2 + 1, 0], [x + w / 2, H - 20], [x - w / 2, H - 20]]));
    return [
      graded(rect(0, 0, W, H), 'base', 2, 0.45, 0.2),
      soft([blob(40, 50, 40, 26, rnd), blob(130, 36, 46, 24, rnd), blob(210, 58, 36, 30, rnd)].join(' '), 'mid', 3, 0.55),
      wash(rect(0, H - 26, W, 26), 'mid', 3, 0.5, { sketch: false }),
      white(trunkPaths.join(' '), 3, { sketch: true }),
      wash(trunks.map(([x, w]) => rect(x + w / 2 - 2.5, 0, 2.5, H - 20)).join(' '), 'shadow', 4, 0.3, { sketch: false }),
      wash(
        trunks.flatMap(([x, w]) => Array.from({ length: 6 }, (_, i) => rect(x - w / 2, 14 + i * 24 + rnd() * 10, w * (0.4 + rnd() * 0.5), 2))).join(' '),
        'shadow',
        5,
        0.9,
        { sketch: false },
      ),
      wash(dots(scatter(rnd, 26, 0, W, 6, 90), 2.2), 'accent', 5, 0.7, { sketch: false }),
      wash(dots(scatter(rnd, 10, 0, W, H - 22, H - 4), 2.5), 'accent', 5, 0.6, { sketch: false }),
    ];
  }
  const crown = blob(120, 74, 54, 42, rnd, { wobble: 0.1, points: 11 });
  return [
    sky('base', H, 0.5, 0.05),
    wash(hill([[0, 136], [80, 124], [160, 128], [W, 138]]), 'mid', 3, 0.45),
    wash(crown, 'base', 2, 0.55),
    wash(blob(130, 84, 44, 32, rnd, { wobble: 0.12, points: 10 }), 'mid', 3, 0.6, { sketch: false }),
    wash(blob(140, 98, 30, 18, rnd), 'shadow', 4, 0.6, { sketch: false }),
    wash(polygon([[114, 104], [126, 104], [124, 130], [130, 136], [110, 136], [116, 130]]), 'shadow', 4, 0.85),
    soft(blob(158, 138, 46, 5, rnd), 'shadow', 4, 0.5),
    white(dots([[96, 60], [150, 52], [108, 88]], 3), 5),
    wash(dots(scatter(rnd, 12, 84, 160, 50, 100), 2.4), 'accent', 5, 0.75, { sketch: false }),
  ];
}

function night(variant: string, rnd: () => number): Stroke[] {
  const stars = white(dots(scatter(rnd, 26, 0, W, 4, 90), (i) => 0.6 + (i % 3) * 0.4), 5);
  if (variant === 'aurora') {
    const ribbon = (y: number, amp: number, phase: number) => {
      const top = wave(-10, W + 10, y, amp, 6, rnd, phase);
      const bottom = wave(W + 10, -10, y + 22, amp, 6, rnd, phase + 0.6);
      return smoothClosed([...top, ...bottom]);
    };
    return [
      graded(rect(0, 0, W, H), 'shadow', 2, 0.95, 0.55),
      soft(ribbon(34, 12, 0), 'mid', 3, 0.5),
      soft(ribbon(56, 10, 2), 'accent', 3, 0.45),
      soft(ribbon(46, 8, 4), 'base', 3, 0.4),
      white(hill(wave(0, W, 150, 4, 3, rnd)), 3),
      soft(hill(wave(0, W, 158, 3, 3, rnd, 2)), 'shadow', 4, 0.25),
      wash([16, 38, 56, 86, 110, 146, 172, 196, 224].map((x) => pine(x, 154, 26 + rnd() * 26, rnd)).join(' '), 'shadow', 4, 0.95),
      stars,
    ];
  }
  return [
    graded(rect(0, 0, W, H), 'shadow', 2, 0.9, 0.5),
    soft(circle(164, 50, 30), 'base', 2, 0.25),
    white(circle(164, 50, 17), 2, { sketch: true }),
    wash(hill(wave(0, W, 116, 10, 2, rnd, 1)), 'mid', 3, 0.6),
    wash(hill(wave(0, W, 144, 8, 2, rnd, 3)), 'shadow', 4, 0.95),
    line(smoothOpen(wave(100, 220, 112, 6, 3, rnd, 1).slice(0, 3)), 'white', 5, 1.2),
    stars,
  ];
}

function sea(variant: string, rnd: () => number): Stroke[] {
  const horizon = 88;
  if (variant === 'cliff') {
    const cliff: Pt[] = [[150, H], [146, 120], [154, 86], [176, 70], [210, 64], [W, 66], [W, H]];
    return [
      sky('base', horizon, 0.55, 0.1),
      graded(rect(0, horizon, W, H - horizon), 'mid', 3, 0.45, 0.75),
      wash(polygon(cliff), 'shadow', 4, 0.8),
      wash(polygon([[154, 86], [176, 70], [210, 64], [W, 66], [W, 74], [200, 74], [170, 82]]), 'mid', 3, 0.6, { sketch: false }),
      line(
        [0, 1, 2, 3, 4].map((i) => smoothOpen(wave(10 + i * 14, 130 - i * 4, 110 + i * 14, 2, 3, rnd, i))).join(' '),
        'white',
        5,
        1.4,
      ),
      white([blob(148, 162, 18, 7, rnd), blob(136, 150, 10, 5, rnd)].join(' '), 5),
      white(dots(scatter(rnd, 14, 126, 168, 126, 158), 1.2), 5),
      ink(`${polyline([[60, 40], [64, 37], [68, 40]])} ${polyline([[80, 30], [84, 27], [88, 30]])}`, 5, 0.9),
    ];
  }
  const waveShape = (y: number, x0: number, x1: number) => {
    const crest = (x0 + x1) / 2;
    return smoothClosed([[x0, y + 18], [crest - 24, y + 6], [crest, y - 6], [crest + 14, y + 2], [crest + 8, y + 10], [x1, y + 18]]);
  };
  return [
    sky('base', horizon, 0.45, 0.08),
    wash(rect(0, horizon, W, H - horizon), 'mid', 2, 0.4, { sketch: false }),
    wash(waveShape(112, 0, 150), 'mid', 3, 0.7),
    wash(waveShape(140, 90, W), 'mid', 3, 0.75),
    wash(smoothClosed([[50, 128], [86, 118], [96, 124], [70, 132]]) + ' ' + smoothClosed([[140, 156], [176, 146], [186, 152], [160, 160]]), 'shadow', 4, 0.8, { sketch: false }),
    white(smoothClosed([[60, 108], [76, 104], [90, 110], [84, 114], [72, 112]]) + ' ' + smoothClosed([[150, 136], [166, 132], [180, 138], [172, 142], [160, 140]]), 5),
    line([0, 1, 2].map((i) => smoothOpen(wave(0, W, horizon + 6 + i * 6, 1, 4, rnd, i))).join(' '), 'white', 5, 1),
    white(dots(scatter(rnd, 16, 40, 200, 100, 150), 1.1), 5),
  ];
}

// ————— Botanicals —————

function berries(variant: string, rnd: () => number): Stroke[] {
  const back = soft(blob(124, 92, 92, 70, rnd, { wobble: 0.12 }), 'base', 2, 0.18);
  if (variant === 'apple' || variant === 'pear') {
    const body =
      variant === 'apple'
        ? blob(120, 102, 50, 44, rnd, { wobble: 0.04 })
        : smoothClosed([[120, 46], [134, 58], [138, 82], [160, 108], [156, 140], [120, 152], [84, 140], [80, 108], [102, 82], [106, 58]]);
    const stemTop: Pt = variant === 'apple' ? [124, 58] : [120, 46];
    return [
      back,
      wash(body, 'base', 2, 0.55),
      soft(variant === 'apple' ? blob(104, 98, 30, 32, rnd) : blob(116, 124, 30, 22, rnd), 'accent', 3, 0.55),
      soft(blob(150, 114, 14, 30, rnd, { rotate: 10 }), 'shadow', 4, 0.4),
      soft(blob(132, 156, 54, 6, rnd), 'shadow', 4, 0.5),
      wash(leaf(polar(stemTop, -80, 10), -20, 34, 14, -8), 'mid', 3, 0.6),
      ink(smoothOpen([stemTop, polar(stemTop, -80, 6), polar(stemTop, -70, 14)]), 5, 2),
      white(blob(100, 82, 7, 4, rnd, { rotate: -30 }), 5),
      wash(dots(scatter(rnd, 8, 108, 146, 96, 132), 0.9), 'shadow', 5, 0.7, { sketch: false }),
    ];
  }
  if (variant === 'blackberry') {
    const stem: Pt[] = [[20, 40], [80, 60], [140, 70], [220, 120]];
    const berry = (cx: number, cy: number, paint: Paint, strength: number) =>
      wash(dots(Array.from({ length: 12 }, (_, i) => polar([cx, cy], i * 30 + rnd() * 10, i < 6 ? 6 : 11)).concat([[cx, cy]]), 5.5), paint, 3, strength);
    return [
      back,
      line(smoothOpen(stem), 'shadow', 3, 2.5, 0.6),
      wash(leaf([150, 72], -50, 46, 24, 10) + ' ' + leaf([110, 66], -120, 40, 22, -10), 'mid', 3, 0.55),
      berry(70, 92, 'mid', 0.6),
      berry(116, 108, 'accent', 0.7),
      berry(172, 118, 'shadow', 0.85),
      line(smoothOpen([[70, 70], [70, 80]]) + ' ' + smoothOpen([[116, 80], [116, 96]]) + ' ' + smoothOpen([[170, 96], [172, 106]]), 'shadow', 4, 1.4, 0.7),
      wash(blob(176, 124, 12, 8, rnd), 'shadow', 4, 0.6, { sketch: false }),
      white(dots(scatter(rnd, 14, 60, 190, 84, 126), 1), 5),
      ink(Array.from({ length: 8 }, (_, i) => polyline([polar(stem[1], 0, i * 12), polar(polar(stem[1], 0, i * 12), -110, 4)])).join(' '), 5, 0.8),
    ];
  }
  if (variant === 'blueberry') {
    const centres: Pt[] = [[92, 104], [126, 96], [112, 130], [150, 122], [78, 136]];
    return [
      back,
      wash(leaf([150, 70], -30, 50, 24, 8) + ' ' + leaf([140, 74], -150, 44, 22, -10), 'mid', 3, 0.55),
      wash(dots(centres, 17), 'shadow', 2, 0.45),
      soft(dots(centres.map(([x, y]) => [x - 4, y - 4] as Pt), 10), 'accent', 3, 0.35),
      wash(dots(centres.map(([x, y]) => [x + 5, y + 6] as Pt), 10), 'shadow', 4, 0.8, { sketch: false }),
      white(dots(centres.map(([x, y]) => [x - 7, y - 7] as Pt), 2.5), 5),
      ink(centres.map(([x, y]) => polygon([[x + 4, y - 14], [x + 7, y - 9], [x + 12, y - 11], [x + 9, y - 6]])).join(' '), 5, 0.8),
    ];
  }
  if (variant === 'rowan') {
    const twig: Pt[] = [[30, 30], [80, 44], [118, 60], [126, 76]];
    const cluster: Pt[] = [];
    [6, 5, 4].forEach((count, row) => {
      for (let i = 0; i < count; i++) cluster.push([126 + (i - (count - 1) / 2) * 15 + rnd() * 3, 92 + row * 14 + rnd() * 3]);
    });
    const pinnate = (start: Pt, angle: number) => {
      const end = polar(start, angle, 70);
      const leaflets = Array.from({ length: 6 }, (_, i) => {
        const p = polar(start, angle, 12 + i * 11);
        return `${leaf(p, angle - 55, 20, 7)} ${leaf(p, angle + 55, 20, 7)}`;
      });
      return { spine: polyline([start, end]), leaflets: `${leaflets.join(' ')} ${leaf(end, angle, 18, 7)}` };
    };
    const leaves = [pinnate([84, 46], -20), pinnate([100, 52], 150)];
    return [
      back,
      wash(leaves.map((l) => l.leaflets).join(' '), 'mid', 3, 0.55),
      line(smoothOpen(twig) + ' ' + leaves.map((l) => l.spine).join(' ') + ' ' + cluster.map((b) => polyline([[126, 78], b])).join(' '), 'shadow', 3, 1.2, 0.7),
      wash(dots(cluster, 7.5), 'accent', 2, 0.6),
      wash(dots(cluster.map(([x, y]) => [x + 2, y + 2.5] as Pt), 4.5), 'accent', 4, 0.9, { sketch: false }),
      white(dots(cluster.map(([x, y]) => [x - 2.6, y - 2.6] as Pt), 1.6), 5),
      ink(cluster.map(([x, y]) => `${polyline([[x + 1, y + 4], [x + 3, y + 6]])} ${polyline([[x + 3, y + 4], [x + 1, y + 6]])}`).join(' '), 5, 0.7),
    ];
  }
  // currant
  const stem: Pt[] = [[120, 14], [124, 50], [118, 90], [126, 134]];
  const berriesAt: Pt[] = Array.from({ length: 8 }, (_, i) => [124 + (i % 2 ? 12 : -12) + rnd() * 4, 58 + i * 11] as Pt);
  const r = 8;
  return [
    back,
    wash(leaf([122, 32], 200, 52, 32, 10) + ' ' + leaf([124, 40], -20, 46, 28, -12), 'mid', 3, 0.6),
    line(smoothOpen(stem) + ` ${berriesAt.map((b) => polyline([[stem[2][0], b[1] - 8], b])).join(' ')}`, 'shadow', 3, 1.4, 0.7),
    wash(dots(berriesAt, r), 'accent', 2, 0.55),
    wash(dots(berriesAt.map(([x, y]) => [x + 2.5, y + 2.5] as Pt), r * 0.62), 'accent', 4, 0.9, { sketch: false }),
    white(dots(berriesAt.map(([x, y]) => [x - r * 0.35, y - r * 0.35] as Pt), 1.8), 5),
    wash(dots(berriesAt.map(([x, y]) => [x + r * 0.45, y + r * 0.5] as Pt), 1), 'shadow', 5, 0.9, { sketch: false }),
  ];
}

function mushroom(variant: string, rnd: () => number): Stroke[] {
  const ground = wash(smoothClosed([[10, 150], [60, 136], [120, 140], [180, 134], [232, 150], [220, 172], [20, 172]]), 'mid', 3, 0.5);
  const back = soft(blob(120, 96, 100, 70, rnd, { wobble: 0.1 }), 'base', 2, 0.18);
  if (variant === 'moss') {
    const mounds = [blob(84, 124, 50, 30, rnd), blob(146, 116, 58, 38, rnd), blob(186, 136, 36, 22, rnd)];
    return [
      back,
      wash(mounds.join(' '), 'mid', 2, 0.5),
      soft(blob(130, 104, 40, 18, rnd), 'base', 3, 0.5),
      wash([blob(96, 140, 40, 12, rnd), blob(156, 140, 48, 14, rnd)].join(' '), 'shadow', 4, 0.6, { sketch: false }),
      wash(dots(scatter(rnd, 40, 50, 210, 96, 150), 1.6), 'mid', 4, 0.8, { sketch: false }),
      ink(Array.from({ length: 9 }, (_, i) => polyline([[90 + i * 12, 96 - (i % 3) * 3], [92 + i * 12, 76 - (i % 4) * 4]])).join(' '), 5, 0.7),
      wash(dots(Array.from({ length: 9 }, (_, i) => [92 + i * 12, 75 - (i % 4) * 4] as Pt), 1.6), 'accent', 5, 0.8, { sketch: false }),
    ];
  }
  if (variant === 'chanterelle') {
    const trumpet = (x: number, y: number, s: number, tilt: number) =>
      smoothClosed([
        polar([x, y], tilt - 90, 42 * s),
        polar([x - 30 * s, y - 40 * s], tilt, 1),
        [x - 22 * s, y - 34 * s],
        [x - 4 * s, y - 32 * s],
        [x + 18 * s, y - 36 * s],
        [x + 30 * s, y - 42 * s],
        [x + 8 * s, y - 20 * s],
        [x + 4 * s, y + 6 * s],
        [x - 4 * s, y + 6 * s],
        [x - 8 * s, y - 20 * s],
      ]);
    const shrooms = [trumpet(90, 148, 1, 0), trumpet(132, 150, 1.2, 0), trumpet(176, 152, 0.85, 0)];
    return [
      back,
      ground,
      wash(shrooms.join(' '), 'base', 2, 0.6),
      soft([blob(90, 112, 22, 6, rnd), blob(132, 106, 28, 7, rnd), blob(176, 120, 18, 5, rnd)].join(' '), 'accent', 3, 0.4),
      wash([blob(92, 120, 14, 4, rnd), blob(134, 116, 18, 5, rnd), blob(178, 126, 10, 3, rnd)].join(' '), 'shadow', 4, 0.45, { sketch: false }),
      ink(
        [90, 132, 176].flatMap((x, k) => Array.from({ length: 5 }, (_, i) => polyline([[x - 10 + i * 5, 118 - k * 2], [x - 3 + i * 1.5, 140]]))).join(' '),
        5,
        0.6,
      ),
      ink(polyline([[40, 160], [110, 150]]) + ' ' + polyline([[150, 164], [214, 154]]), 5, 0.8),
    ];
  }
  const shroom = (x: number, groundY: number, h: number, capW: number, tilt: number, toadstool: boolean) => {
    const capY = groundY - h;
    const cap = toadstool
      ? smoothClosed([[x - capW, capY + 4], [x - capW * 0.7, capY - capW * 0.55], [x, capY - capW * 0.75], [x + capW * 0.7, capY - capW * 0.55], [x + capW, capY + 4], [x, capY + 8]])
      : smoothClosed([[x - capW, capY + 2], [x - capW * 0.5, capY - capW * 0.5], [x + capW * 0.3, capY - capW * 0.6], [x + capW, capY + 2], [x, capY + 6]]);
    const stemPath = polygon([[x - capW * 0.22, capY + 4], [x + capW * 0.22, capY + 4], [x + capW * 0.28 + tilt, groundY], [x - capW * 0.28 + tilt, groundY]]);
    return { cap, stem: stemPath, gill: blob(x, capY + 6, capW * 0.75, 3, rnd), capY, capW };
  };
  const toad = variant === 'toadstool';
  const xs = toad ? [100, 160] : [74, 110, 150, 182];
  const set = toad
    ? [shroom(xs[0], 150, 72, 40, 2, true), shroom(xs[1], 154, 40, 24, -2, true)]
    : [shroom(xs[0], 150, 44, 22, 3, false), shroom(xs[1], 152, 66, 30, -2, false), shroom(xs[2], 150, 36, 18, 2, false), shroom(xs[3], 154, 50, 24, -3, false)];
  const spots = toad
    ? set.flatMap(({ capY, capW }, k) => Array.from({ length: 6 }, (_, i) => [xs[k] + (i - 2.5) * capW * 0.28, capY - capW * (0.15 + (i % 2) * 0.28)] as Pt))
    : [];
  return [
    back,
    ground,
    wash(set.map((s) => s.stem).join(' '), 'base', 2, 0.18),
    wash(set.map((s) => s.cap).join(' '), toad ? 'accent' : 'mid', toad ? 2 : 3, 0.6),
    wash(
      set.map((s, i) => blob(xs[i] + s.capW * 0.35, s.capY - s.capW * 0.2, s.capW * 0.45, s.capW * 0.25, rnd)).join(' '),
      toad ? 'accent' : 'mid',
      4,
      0.85,
      { sketch: false },
    ),
    wash(set.map((s) => s.gill).join(' '), 'shadow', 4, 0.55, { sketch: false }),
    spots.length ? white(dots(spots, 3.2), 5) : white(dots(scatter(rnd, 6, 60, 190, 100, 120), 1.2), 5),
    line(Array.from({ length: 12 }, (_, i) => smoothOpen([[30 + i * 16, 158], [33 + i * 16, 146 - rnd() * 8]])).join(' '), 'mid', 5, 1.2, 0.8),
    ...(toad ? [] : [wash([leaf([44, 156], -150, 22, 10), leaf([204, 160], -30, 24, 10)].join(' '), 'accent', 5, 0.65, { sketch: false })]),
  ];
}

function leafArt(variant: string, rnd: () => number): Stroke[] {
  const back = soft(blob(120, 90, 96, 72, rnd, { wobble: 0.12 }), 'base', 2, 0.16);
  if (variant === 'fan') {
    const fan = (base: Pt, angle: number, size: number) => {
      const hinge = polar(base, angle, size * 0.45);
      const rim = Array.from({ length: 9 }, (_, i) => {
        const a = angle - 62 + i * 15.5;
        const notch = i === 4 ? 0.82 : 1;
        return polar(hinge, a, size * 0.55 * notch);
      });
      return {
        shape: `M ${hinge[0]} ${hinge[1]} L ${rim[0][0]} ${rim[0][1]} ${smoothOpen(rim).replace(/^M [^C]+/, '')} Z`,
        stem: smoothOpen([base, polar(base, angle + 8, size * 0.22), hinge]),
        veins: rim.map((p) => polyline([hinge, [lerp(hinge[0], p[0], 0.92), lerp(hinge[1], p[1], 0.92)]])).join(' '),
        edge: smoothOpen(rim),
      };
    };
    const fans = [fan([96, 172], -100, 100), fan([150, 170], -62, 84), fan([70, 160], -150, 70)];
    return [
      back,
      wash(fans.map((f) => f.shape).join(' '), 'base', 2, 0.6),
      line(fans.map((f) => f.edge).join(' '), 'accent', 3, 4, 0.45, { sketch: false }),
      soft(blob(...polar([96, 172], -100, 62), 18, 10, rnd), 'shadow', 4, 0.3),
      line(fans.map((f) => f.stem).join(' '), 'shadow', 4, 1.6, 0.7),
      line(fans.map((f) => f.veins).join(' '), 'shadow', 5, 0.5, 0.45),
    ];
  }
  if (variant === 'fern' || variant === 'sprig') {
    const spine: Pt[] = variant === 'fern' ? [[60, 170], [90, 120], [130, 78], [176, 50], [204, 46]] : [[50, 166], [96, 120], [130, 84], [170, 40]];
    const leaflets: string[] = [];
    const shaded: string[] = [];
    const count = variant === 'fern' ? 11 : 6;
    for (let i = 0; i < count; i++) {
      const t = (i + 0.6) / (count + 0.5);
      const seg = Math.min(spine.length - 2, Math.floor(t * (spine.length - 1)));
      const local = t * (spine.length - 1) - seg;
      const p: Pt = [lerp(spine[seg][0], spine[seg + 1][0], local), lerp(spine[seg][1], spine[seg + 1][1], local)];
      const dir = (Math.atan2(spine[seg + 1][1] - spine[seg][1], spine[seg + 1][0] - spine[seg][0]) * 180) / Math.PI;
      const size = variant === 'fern' ? lerp(42, 14, t) : 22;
      const shape = (side: number) =>
        variant === 'fern' ? leaf(p, dir + side * 65, size, size * 0.36, side * -6) : blob(...polar(p, dir + side * 70, 14), 12, 11, rnd);
      leaflets.push(shape(-1), shape(1));
      if (i % 3 === 1) shaded.push(shape(1));
    }
    return [
      back,
      wash(leaflets.filter((_, i) => i % 2 === 0).join(' '), 'base', 2, 0.6),
      wash(leaflets.filter((_, i) => i % 2 === 1).join(' '), 'mid', 3, 0.6),
      wash(shaded.join(' '), 'shadow', 4, 0.5, { sketch: false }),
      line(smoothOpen(spine), 'shadow', 4, 1.8, 0.75),
      variant === 'sprig'
        ? wash(dots(scatter(rnd, 5, 110, 190, 40, 90), 3), 'accent', 5, 0.8, { sketch: false })
        : white(leaflets.slice(4, 6).join(' '), 5, { strength: 0.35 }),
    ];
  }
  // oval leaf
  const base: Pt = [64, 150];
  const body = leaf(base, -38, 150, 80, 6);
  const tip = polar(base, -35, 150);
  const midrib = smoothOpen([base, polar(base, -36, 75), tip]);
  const veins = Array.from({ length: 6 }, (_, i) => {
    const p = polar(base, -36, 24 + i * 19);
    return `${smoothOpen([p, polar(p, -82, 22 - i * 2)])} ${smoothOpen([p, polar(p, 8, 22 - i * 2)])}`;
  }).join(' ');
  return [
    back,
    wash(body, 'base', 2, 0.55),
    soft(blob(150, 72, 50, 36, rnd, { rotate: -38 }), 'mid', 3, 0.6),
    wash(leaf(polar(base, -40, 4), -30, 140, 22, 10), 'shadow', 4, 0.4, { sketch: false }),
    line(veins, 'white', 4, 1.2),
    line(midrib + ` M ${base[0]} ${base[1]} L ${base[0] - 18} ${base[1] + 16}`, 'shadow', 5, 1.6, 0.85),
    soft(blob(110, 168, 60, 5, rnd), 'shadow', 5, 0.3),
  ];
}

function flowers(variant: string, rnd: () => number): Stroke[] {
  const back = soft(blob(120, 88, 100, 72, rnd, { wobble: 0.12 }), 'base', 2, 0.16);
  if (variant === 'poppy') {
    const c: Pt = [116, 78];
    const petals = [0, 90, 180, 270].map((a) => petal(c, a + 20, 44 + rnd() * 6, 56));
    return [
      back,
      line(smoothOpen([[118, 96], [124, 130], [112, 176]]) + ' ' + smoothOpen([[120, 140], [160, 136], [176, 118]]), 'mid', 3, 2.4, 0.6),
      wash(blob(180, 114, 7, 11, rnd, { rotate: 30 }), 'mid', 3, 0.6),
      wash(petals.join(' '), 'accent', 2, 0.55),
      wash([0, 90, 180, 270].map((a) => leaf(polar(c, a + 40, 8), a + 40, 34, 12)).join(' '), 'accent', 4, 0.85, { sketch: false }),
      wash(circle(c[0], c[1], 12), 'shadow', 4, 0.9),
      ink(Array.from({ length: 12 }, (_, i) => polyline([polar(c, i * 30, 12), polar(c, i * 30 + 6, 20)])).join(' '), 5, 0.9),
      wash(dots(Array.from({ length: 12 }, (_, i) => polar(c, i * 30 + 6, 20)), 1.3), 'shadow', 5, 1, { sketch: false }),
    ];
  }
  if (variant === 'daisy') {
    const heads: [Pt, number][] = [[[84, 70], 26], [[150, 60], 30], [[128, 118], 22]];
    return [
      soft(blob(120, 90, 104, 76, rnd), 'base', 2, 0.32),
      line(heads.map(([[x, y]]) => smoothOpen([[x, y], [x + 4, y + 50], [120, 176]])).join(' '), 'mid', 3, 2, 0.6),
      white(heads.map(([c, r]) => Array.from({ length: 12 }, (_, i) => petal(c, i * 30, r, r * 0.34)).join(' ')).join(' '), 3, { sketch: true }),
      wash(heads.map(([c, r]) => Array.from({ length: 6 }, (_, i) => leaf(polar(c, i * 60 + 15, r * 0.3), i * 60 + 15, r * 0.6, 3)).join(' ')).join(' '), 'shadow', 4, 0.22, { sketch: false }),
      wash(heads.map(([[x, y], r]) => circle(x, y, r * 0.28)).join(' '), 'base', 3, 0.85),
      wash(heads.map(([[x, y], r]) => circle(x + 2, y + 2, r * 0.16)).join(' '), 'accent', 5, 0.7, { sketch: false }),
    ];
  }
  if (variant === 'blossom') {
    const twig: Pt[] = [[20, 150], [70, 118], [120, 96], [170, 64], [224, 40]];
    const side: Pt[] = [[120, 96], [140, 120], [176, 130]];
    const flowersAt: Pt[] = [[64, 112], [96, 96], [132, 84], [160, 70], [200, 50], [146, 118], [176, 128], [110, 110]];
    return [
      back,
      line(smoothOpen(twig) + ' ' + smoothOpen(side), 'shadow', 3, 4, 0.85),
      wash(flowersAt.map((c) => Array.from({ length: 5 }, (_, i) => petal(c, i * 72 + rnd() * 20, 11, 10)).join(' ')).join(' '), 'accent', 4, 0.4),
      wash(dots(flowersAt, 3), 'accent', 4, 0.85, { sketch: false }),
      wash(dots([[48, 128], [186, 60], [214, 44], [190, 132]], 4), 'accent', 5, 0.75),
      ink(flowersAt.map((c) => Array.from({ length: 5 }, (_, i) => polyline([c, polar(c, i * 72 + 36, 6)])).join(' ')).join(' '), 5, 0.6),
    ];
  }
  if (variant === 'jar') {
    const jar = smoothClosed([[84, 104], [156, 104], [160, 120], [158, 166], [150, 172], [90, 172], [82, 166], [80, 120]]);
    const heads: Pt[] = [[96, 54], [126, 40], [164, 74]];
    const tulip = ([x, y]: Pt) => smoothClosed([[x - 12, y - 10], [x - 6, y - 2], [x, y - 12], [x + 6, y - 2], [x + 12, y - 10], [x + 11, y + 8], [x, y + 14], [x - 11, y + 8]]);
    return [
      back,
      soft(jar, 'base', 2, 0.25),
      wash(rect(84, 130, 74, 40), 'base', 3, 0.3, { sketch: false }),
      line(heads.map(([x, y]) => smoothOpen([[x, y + 12], [x + (120 - x) * 0.5, y + 60], [120 + (x - 120) * 0.2, 168]])).join(' '), 'mid', 3, 2.4, 0.65),
      wash(leaf([112, 104], -110, 50, 16, 10) + ' ' + leaf([130, 104], -60, 46, 14, -12), 'mid', 3, 0.55),
      wash(heads.map(tulip).join(' '), 'accent', 2, 0.6),
      wash(heads.map(([x, y]) => blob(x + 5, y + 4, 5, 8, rnd)).join(' '), 'accent', 4, 0.9, { sketch: false }),
      soft(blob(130, 174, 60, 5, rnd), 'shadow', 4, 0.45),
      line(smoothOpen([[150, 112], [153, 140], [150, 162]]), 'white', 5, 2.4),
      line(smoothOpen([[84, 104], [120, 108], [156, 104]]), 'shadow', 5, 1, 0.45),
    ];
  }
  // posy
  const heads: [Pt, Paint, number][] = [
    [[90, 58], 'accent', 12],
    [[122, 46], 'base', 14],
    [[150, 62], 'accent', 11],
    [[108, 76], 'mid', 9],
    [[138, 84], 'base', 10],
    [[72, 82], 'shadow', 7],
    [[166, 44], 'shadow', 6],
  ];
  const knot: Pt = [120, 128];
  return [
    back,
    line(heads.map(([[x, y]]) => smoothOpen([[x, y], [lerp(x, knot[0], 0.6), lerp(y, knot[1], 0.7)], knot, [120 + (x - 120) * 0.3, 172]])).join(' '), 'mid', 3, 1.6, 0.65),
    line(smoothOpen([[118, 128], [90, 30]]) + ' ' + smoothOpen([[124, 128], [176, 26]]), 'mid', 3, 1, 0.55),
    ...(['accent', 'base', 'mid', 'shadow'] as const).map((paint, k) =>
      wash(
        heads.filter(([, p]) => p === paint).map(([[x, y], , r]) => blob(x, y, r, r * 0.9, rnd)).join(' '),
        paint,
        k < 2 ? 2 : 3,
        paint === 'shadow' ? 0.6 : 0.55,
      ),
    ),
    wash(heads.map(([[x, y], , r]) => circle(x + 2, y + 2, r * 0.35)).join(' '), 'shadow', 4, 0.55, { sketch: false }),
    wash(smoothClosed([[108, 122], [120, 132], [132, 122], [140, 140], [124, 134], [116, 134], [100, 142]]), 'accent', 4, 0.75),
    wash(dots(scatter(rnd, 16, 70, 170, 30, 96), 1.5), 'accent', 5, 0.8, { sketch: false }),
  ];
}

// ————— Critters —————

interface CritterParts {
  body: Paint;
  bodyStrength: number;
  ears: 'pointy' | 'long' | 'round' | 'tufts' | 'none';
  head: boolean;
  tail: 'fox' | 'curl' | 'thin' | 'puff' | 'none';
  belly: boolean;
  beak: boolean;
}

const CRITTERS: Record<string, CritterParts> = {
  fox: { body: 'accent', bodyStrength: 0.6, ears: 'pointy', head: true, tail: 'fox', belly: true, beak: false },
  cat: { body: 'mid', bodyStrength: 0.55, ears: 'pointy', head: true, tail: 'curl', belly: true, beak: false },
  bunny: { body: 'base', bodyStrength: 0.4, ears: 'long', head: true, tail: 'puff', belly: true, beak: false },
  mouse: { body: 'mid', bodyStrength: 0.45, ears: 'round', head: true, tail: 'thin', belly: true, beak: false },
  bear: { body: 'mid', bodyStrength: 0.7, ears: 'round', head: true, tail: 'none', belly: true, beak: false },
  robin: { body: 'mid', bodyStrength: 0.55, ears: 'none', head: false, tail: 'none', belly: true, beak: true },
  owl: { body: 'mid', bodyStrength: 0.55, ears: 'tufts', head: false, tail: 'none', belly: true, beak: true },
  hummingbird: { body: 'mid', bodyStrength: 0.55, ears: 'none', head: false, tail: 'none', belly: true, beak: true },
  duck: { body: 'base', bodyStrength: 0.5, ears: 'none', head: false, tail: 'none', belly: false, beak: true },
  penguin: { body: 'shadow', bodyStrength: 0.8, ears: 'none', head: false, tail: 'none', belly: true, beak: true },
  frog: { body: 'mid', bodyStrength: 0.6, ears: 'none', head: false, tail: 'none', belly: true, beak: false },
  hedgehog: { body: 'base', bodyStrength: 0.4, ears: 'none', head: false, tail: 'none', belly: false, beak: false },
  bee: { body: 'base', bodyStrength: 0.6, ears: 'none', head: false, tail: 'none', belly: false, beak: false },
  sheep: { body: 'white', bodyStrength: 1, ears: 'none', head: false, tail: 'none', belly: false, beak: false },
};

function critter(variant: string, rnd: () => number): Stroke[] {
  const parts = CRITTERS[variant] ?? CRITTERS.cat;
  const cx = 120;
  const back = soft(blob(120, 92, 100, 72, rnd, { wobble: 0.12 }), 'base', 2, 0.15);
  const groundShadow = soft(blob(124, 160, 66, 8, rnd), 'shadow', 4, 0.45);
  const eyes = (y: number, gap: number, r = 2.6) => wash(dots([[cx - gap, y], [cx + gap, y]], r), 'ink', 5, 1, { sketch: true });
  const eyeShine = (y: number, gap: number) => white(dots([[cx - gap + 0.9, y - 0.9], [cx + gap + 0.9, y - 0.9]], 0.8), 5);

  if (variant === 'bee') {
    const body = blob(120, 96, 46, 34, rnd, { wobble: 0.04 });
    return [
      back,
      wash(blob(190, 140, 20, 18, rnd) + ' ' + Array.from({ length: 6 }, (_, i) => petal([190, 140], i * 60, 22, 18)).join(' '), 'accent', 3, 0.55),
      line(smoothOpen([[190, 150], [196, 176]]), 'mid', 3, 2, 0.6),
      white([leaf([110, 66], -120, 40, 22), leaf([128, 66], -70, 40, 22)].join(' '), 5),
      line([leaf([110, 66], -120, 40, 22), leaf([128, 66], -70, 40, 22)].join(' '), 'shadow', 5, 0.8, 0.45),
      wash(body, 'base', 2, 0.6),
      wash([100, 122, 144].map((x) => smoothClosed([[x - 6, 66], [x + 6, 64], [x + 8, 128], [x - 4, 130]])).join(' '), 'shadow', 4, 0.85, { sketch: false }),
      soft(blob(104, 84, 18, 10, rnd), 'white', 4, 0.5),
      wash(dots([[84, 92]], 3), 'ink', 5, 1),
      ink(smoothOpen([[80, 82], [70, 62], [62, 58]]) + ' ' + smoothOpen([[86, 78], [82, 58], [76, 52]]), 5, 0.9),
      groundShadow,
    ];
  }
  if (variant === 'hedgehog') {
    const body = smoothClosed([[60, 150], [62, 112], [96, 82], [140, 80], [172, 104], [180, 150]]);
    const face = smoothClosed([[166, 110], [190, 126], [204, 140], [196, 150], [168, 152]]);
    return [
      back,
      wash(body, 'mid', 2, 0.45),
      wash(face, 'base', 2, 0.35),
      wash(smoothClosed([[20, 164], [120, 152], [220, 164], [200, 176], [40, 176]]), 'mid', 3, 0.35),
      line(
        Array.from({ length: 46 }, (_, i) => {
          const a = 190 + (i / 46) * 150;
          const p = polar([118, 150], a, 50 + rnd() * 16);
          return polyline([polar([118, 150], a, 30), polar(p, a - 20, 10)]);
        }).join(' '),
        'shadow',
        4,
        1.3,
        0.85,
      ),
      wash(blob(176, 140, 10, 8, rnd), 'shadow', 4, 0.35, { sketch: false }),
      wash(dots([[204, 140]], 3.5) + ' ' + dots([[184, 124]], 2.2), 'ink', 5, 1),
      wash([leaf([30, 160], -20, 30, 14), leaf([206, 164], 200, 28, 12), leaf([60, 168], 10, 24, 10)].join(' '), 'accent', 5, 0.7),
      groundShadow,
    ];
  }
  if (variant === 'sheep') {
    const wool = [blob(120, 104, 54, 38, rnd), ...Array.from({ length: 10 }, (_, i) => circle(...polar([120, 104], i * 36, 46), 13))].join(' ');
    return [
      soft(blob(120, 96, 110, 76, rnd), 'base', 2, 0.18),
      wash(rect(0, 140, W, 40), 'mid', 2, 0.4, { sketch: false }),
      line([96, 108, 134, 146].map((x) => polyline([[x, 132], [x + 1, 160]])).join(' '), 'shadow', 3, 4, 0.85),
      white(wool, 3, { sketch: true }),
      soft(blob(126, 128, 50, 12, rnd), 'shadow', 4, 0.22),
      wash(blob(176, 92, 16, 20, rnd, { rotate: 20 }), 'shadow', 3, 0.8),
      wash(blob(166, 76, 8, 4, rnd, { rotate: -20 }) + ' ' + blob(190, 80, 8, 4, rnd, { rotate: 30 }), 'shadow', 3, 0.85, { sketch: false }),
      white(dots([[172, 90], [184, 92]], 1.2), 5),
      groundShadow,
    ];
  }
  if (variant === 'frog') {
    const body = smoothClosed([[70, 140], [76, 108], [100, 92], [140, 92], [164, 108], [170, 140], [120, 150]]);
    return [
      back,
      wash(blob(120, 156, 88, 18, rnd), 'mid', 3, 0.4),
      wash(body + ' ' + circle(96, 92, 14) + ' ' + circle(144, 92, 14), 'mid', 2, 0.6),
      wash(blob(120, 132, 34, 14, rnd), 'base', 3, 0.35, { sketch: false }),
      wash(blob(150, 124, 18, 16, rnd), 'shadow', 4, 0.45, { sketch: false }),
      white(circle(96, 90, 8) + ' ' + circle(144, 90, 8), 4),
      wash(dots([[97, 91], [145, 91]], 4), 'ink', 5, 1),
      ink(smoothOpen([[100, 118], [120, 124], [140, 118]]), 5, 1.2),
      line(Array.from({ length: 8 }, (_, i) => polyline([[20 + i * 28, 12 + (i % 3) * 20], [16 + i * 28, 26 + (i % 3) * 20]])).join(' '), 'base', 5, 1.2, 0.6),
    ];
  }

  const birdLike = !parts.head;
  const body = birdLike
    ? variant === 'penguin'
      ? smoothClosed([[120, 36], [148, 60], [156, 110], [146, 150], [94, 150], [84, 110], [92, 60]])
      : variant === 'hummingbird'
        ? blob(110, 92, 38, 26, rnd, { rotate: -24 })
        : blob(120, 104, variant === 'duck' ? 40 : 44, variant === 'owl' ? 52 : 42, rnd, { wobble: 0.05 })
    : blob(cx, 120, 52, 36, rnd, { wobble: 0.05 });
  const headY = 74;
  const head = parts.head ? blob(cx, headY, 34, 30, rnd, { wobble: 0.04 }) : '';
  const earPaths =
    parts.ears === 'pointy'
      ? polygon([[cx - 30, headY - 12], [cx - 24, headY - 46], [cx - 6, headY - 26]]) + ' ' + polygon([[cx + 30, headY - 12], [cx + 24, headY - 46], [cx + 6, headY - 26]])
      : parts.ears === 'long'
        ? blob(cx - 16, headY - 46, 9, 28, rnd, { rotate: -12 }) + ' ' + blob(cx + 16, headY - 46, 9, 28, rnd, { rotate: 12 })
        : parts.ears === 'round'
          ? circle(cx - 26, headY - 24, variant === 'mouse' ? 15 : 10) + ' ' + circle(cx + 26, headY - 24, variant === 'mouse' ? 15 : 10)
          : parts.ears === 'tufts'
            ? polygon([[92, 64], [88, 44], [106, 58]]) + ' ' + polygon([[148, 64], [152, 44], [134, 58]])
            : '';
  const innerEars =
    parts.ears === 'pointy'
      ? polygon([[cx - 26, headY - 16], [cx - 23, headY - 38], [cx - 12, headY - 24]]) + ' ' + polygon([[cx + 26, headY - 16], [cx + 23, headY - 38], [cx + 12, headY - 24]])
      : parts.ears === 'long'
        ? blob(cx - 16, headY - 46, 4, 20, rnd, { rotate: -12 }) + ' ' + blob(cx + 16, headY - 46, 4, 20, rnd, { rotate: 12 })
        : parts.ears === 'round'
          ? circle(cx - 26, headY - 24, variant === 'mouse' ? 9 : 5) + ' ' + circle(cx + 26, headY - 24, variant === 'mouse' ? 9 : 5)
          : '';
  const tail =
    parts.tail === 'fox'
      ? smoothClosed([[160, 140], [196, 132], [214, 104], [206, 86], [196, 110], [170, 124], [150, 128]])
      : parts.tail === 'curl'
        ? ''
        : parts.tail === 'puff'
          ? blob(170, 140, 12, 10, rnd)
          : '';
  const bellyPath = birdLike
    ? variant === 'penguin'
      ? smoothClosed([[120, 64], [140, 90], [142, 140], [98, 140], [100, 90]])
      : blob(variant === 'hummingbird' ? 112 : 120, variant === 'hummingbird' ? 100 : 118, 26, 26, rnd)
    : blob(cx, 128, 26, 22, rnd) + ' ' + blob(cx, headY + 12, 16, 11, rnd);
  const eyeY = parts.head ? headY - 2 : variant === 'penguin' ? 62 : variant === 'hummingbird' ? 80 : 86;
  const eyeGap = parts.head ? 13 : variant === 'owl' ? 16 : variant === 'hummingbird' ? 6 : 12;
  const beak =
    variant === 'hummingbird'
      ? polygon([[94, 80], [44, 70], [94, 84]])
      : variant === 'duck'
        ? blob(120, eyeY + 12, 12, 6, rnd)
        : polygon([[cx - 5, eyeY + 6], [cx + 5, eyeY + 6], [cx, eyeY + 14]]);
  const perch =
    variant === 'robin' || variant === 'owl' || variant === 'hummingbird'
      ? line(smoothOpen([[10, 160], [90, 150], [170, 154], [236, 144]]), 'shadow', 3, 6, 0.75)
      : variant === 'penguin'
        ? white(rect(0, 150, W, 30), 3)
        : variant === 'duck'
          ? wash(blob(150, 162, 80, 12, rnd), 'base', 3, 0.3)
          : wash(smoothClosed([[20, 162], [120, 150], [220, 162], [200, 176], [40, 176]]), 'mid', 3, 0.35);
  const wing =
    birdLike && variant !== 'penguin'
      ? leaf([variant === 'hummingbird' ? 116 : 148, variant === 'hummingbird' ? 84 : 98], variant === 'hummingbird' ? -60 : 110, variant === 'hummingbird' ? 50 : 48, 20, 10)
      : variant === 'penguin'
        ? leaf([92, 84], 115, 44, 12) + ' ' + leaf([148, 84], 65, 44, 12)
        : '';
  const bellyPaint: Paint = variant === 'robin' || variant === 'hummingbird' ? 'accent' : 'white';

  const strokes: (Stroke | false)[] = [
    back,
    perch,
    wash([body, head, earPaths, tail].filter(Boolean).join(' '), parts.body, 2, parts.bodyStrength),
    parts.belly ? wash(bellyPath, bellyPaint, 2, bellyPaint === 'accent' ? 0.6 : 1, { sketch: true }) : false,
    innerEars ? wash(innerEars, 'accent', 3, 0.45, { sketch: false }) : false,
    wing ? wash(wing, variant === 'penguin' ? 'shadow' : 'mid', 3, 0.75) : false,
    parts.tail === 'fox' ? white(blob(208, 94, 8, 10, rnd), 3) : false,
    parts.tail === 'curl' ? line(smoothOpen([[160, 140], [196, 140], [204, 120], [192, 112]]), parts.body, 3, 7, parts.bodyStrength) : false,
    parts.tail === 'thin' ? line(smoothOpen([[160, 140], [200, 150], [216, 130], [206, 118]]), 'shadow', 3, 1.4, 0.55) : false,
    soft(parts.head ? blob(cx + 34, 128, 18, 26, rnd) : blob(cx + 30, 112, 12, 30, rnd), 'shadow', 4, 0.35),
    groundShadow,
    eyes(eyeY, eyeGap, variant === 'owl' ? 4.5 : 2.6),
    variant === 'owl' ? white(dots([[cx - eyeGap, eyeY], [cx + eyeGap, eyeY]], 8.5), 4) : false,
    variant === 'owl' ? eyes(eyeY, eyeGap, 4.5) : false,
    eyeShine(eyeY, eyeGap),
    parts.beak ? wash(beak, variant === 'penguin' || variant === 'duck' ? 'accent' : 'ink', 5, variant === 'penguin' || variant === 'duck' ? 0.75 : 1) : false,
    parts.head ? wash(dots([[cx, headY + 8]], 3), 'ink', 5, 1) : false,
    parts.head ? wash(dots([[cx - 20, headY + 8], [cx + 20, headY + 8]], 4.5), 'accent', 5, 0.35, { sketch: false }) : false,
    variant === 'cat' || variant === 'mouse'
      ? line([-1, 1].flatMap((s) => [0, 1, 2].map((i) => polyline([[cx + s * 10, headY + 10 + i * 2], [cx + s * 34, headY + 6 + i * 5]]))).join(' '), 'white', 5, 0.7)
      : false,
  ];
  return strokes.filter((s): s is Stroke => s !== false);
}

// ————— Cozy miniatures —————

function house(variant: string, rnd: () => number): Stroke[] {
  const smokeFrom = ([x, y]: Pt) => line(smoothOpen([[x, y], [x - 6, y - 12], [x + 4, y - 24], [x - 4, y - 38], [x + 8, y - 50]]), 'shadow', 5, 3, 0.25);
  if (variant === 'lighthouse') {
    const tower = polygon([[110, 56], [130, 56], [138, 140], [102, 140]]);
    return [
      sky('base', 110, 0.55, 0.1),
      wash(rect(0, 110, W, 70), 'mid', 3, 0.55, { sketch: false }),
      white(polygon([[128, 50], [240, 20], [240, 62]]), 5, { strength: 0.6 }),
      white(tower, 2, { sketch: true }),
      wash([0, 1, 2].map((i) => polygon([[110 + i * 2.7 - 0.6, 66 + i * 26], [130 - i * 2.7 + 0.6, 66 + i * 26], [131 - i * 2.7 + 2.4, 78 + i * 26], [109 + i * 2.7 - 2.4, 78 + i * 26]])).join(' '), 'accent', 3, 0.7),
      wash(polygon([[124, 56], [130, 56], [138, 140], [128, 140]]), 'shadow', 4, 0.3, { sketch: false }),
      wash(rect(106, 40, 28, 16) + ' ' + polygon([[104, 40], [120, 26], [136, 40]]), 'shadow', 4, 0.85),
      white(rect(112, 43, 16, 10), 5),
      wash(smoothClosed([[60, 150], [90, 130], [150, 128], [190, 146], [210, 170], [40, 172]]), 'shadow', 4, 0.8),
      white(blob(70, 162, 18, 5, rnd) + ' ' + blob(196, 164, 16, 5, rnd), 5),
    ];
  }
  if (variant === 'hut') {
    const walls = polygon([[96, 96], [148, 96], [148, 150], [96, 150]]);
    return [
      sky('base', 100, 0.5, 0.08),
      wash(rect(0, 92, W, 34), 'mid', 3, 0.55, { sketch: false }),
      wash(rect(0, 122, W, 58), 'mid', 2, 0.22, { sketch: false }),
      white(walls, 2, { sketch: true }),
      wash([0, 1, 2].map((i) => rect(100 + i * 16, 96, 8, 54)).join(' '), 'accent', 3, 0.65),
      wash(polygon([[88, 98], [122, 66], [156, 98]]), 'shadow', 4, 0.7),
      wash(rect(114, 118, 16, 32), 'shadow', 4, 0.8),
      soft(blob(160, 154, 40, 6, rnd), 'shadow', 4, 0.45),
      line(polyline([[122, 66], [122, 52]]), 'ink', 5, 1),
      wash(polygon([[122, 52], [134, 56], [122, 60]]), 'accent', 5, 0.85),
      line(smoothOpen(wave(0, W, 108, 1.5, 5, rnd)), 'white', 5, 1.2),
    ];
  }
  if (variant === 'mushroom') {
    const stem = smoothClosed([[96, 92], [146, 92], [154, 152], [88, 152]]);
    const cap = smoothClosed([[56, 96], [74, 56], [120, 34], [168, 56], [186, 96], [120, 104]]);
    return [
      soft(blob(120, 90, 104, 74, rnd), 'base', 2, 0.18),
      wash(smoothClosed([[10, 160], [120, 146], [232, 160], [220, 178], [20, 178]]), 'mid', 3, 0.5),
      wash(stem, 'base', 2, 0.22),
      wash(cap, 'accent', 3, 0.65),
      wash(blob(150, 66, 26, 16, rnd), 'accent', 4, 0.9, { sketch: false }),
      wash(blob(121, 101, 52, 5, rnd), 'shadow', 4, 0.55, { sketch: false }),
      wash(smoothClosed([[108, 152], [108, 128], [120, 118], [132, 128], [132, 152]]), 'shadow', 4, 0.8),
      white(circle(140, 118, 6), 4, { sketch: true }),
      line(circle(140, 118, 6), 'accent', 5, 1.6, 0.6),
      white(dots([[88, 74], [112, 54], [140, 50], [164, 70], [100, 86]], 6), 5),
      wash(dots([[118, 164], [104, 172], [134, 174]], 4), 'shadow', 5, 0.35, { sketch: false }),
    ];
  }
  const cabin = variant === 'cabin';
  const walls = polygon([[74, 96], [166, 96], [166, 150], [74, 150]]);
  const roof = polygon([[64, 100], [120, 54], [176, 100]]);
  const chimney = rect(146, 60, 10, 24);
  const strokes: (Stroke | false)[] = [
    cabin ? graded(rect(0, 0, W, 130), 'base', 2, 0.5, 0.1) : sky('base', 130, 0.45, 0.05),
    cabin ? white(rect(0, 140, W, 40), 2) : wash(smoothClosed([[0, 146], [120, 138], [W, 146], [W, H], [0, H]]), 'mid', 3, 0.45),
    wash(walls, cabin ? 'mid' : 'base', 2, cabin ? 0.6 : 0.3),
    wash(chimney + ' ' + (cabin ? '' : roof), cabin ? 'shadow' : 'accent', 3, cabin ? 0.6 : 0.65),
    cabin ? white(smoothClosed([[58, 104], [120, 48], [182, 104], [176, 110], [120, 64], [64, 110]]), 3, { sketch: true }) : false,
    wash(polygon([[120, 96], [166, 96], [166, 150], [120, 150]]), 'shadow', 4, cabin ? 0.4 : 0.3, { sketch: false }),
    cabin ? line([0, 1, 2, 3, 4].map((i) => polyline([[74, 104 + i * 10], [166, 104 + i * 10]])).join(' '), 'shadow', 4, 1, 0.7) : false,
    wash(rect(88, 116, 16, 34), 'shadow', 4, 0.85),
    white(rect(126, 110, 22, 18), 2, { sketch: true }),
    soft(rect(124, 108, 26, 22), 'accent', 5, 0.3),
    line(polyline([[137, 110], [137, 128]]) + ' ' + polyline([[126, 119], [148, 119]]), 'shadow', 5, 1.2, 0.7),
    smokeFrom([151, 58]),
    cabin
      ? wash([pine(30, 150, 50, rnd), pine(200, 150, 44, rnd), pine(224, 152, 30, rnd)].join(' '), 'shadow', 4, 0.8)
      : wash([blob(66, 146, 14, 9, rnd), blob(180, 146, 16, 10, rnd)].join(' '), 'mid', 4, 0.75),
    cabin ? white(dots(scatter(rnd, 24, 0, W, 0, 140), 1.1), 5) : false,
  ];
  return strokes.filter((s): s is Stroke => s !== false);
}

function cup(variant: string, rnd: () => number): Stroke[] {
  const back = soft(blob(120, 86, 104, 76, rnd, { wobble: 0.12 }), 'base', 2, 0.18);
  const table = line(polyline([[0, 150], [W, 150]]), 'shadow', 4, 1, 0.3);
  const steam = line(
    [100, 120, 138].map((x, i) => smoothOpen([[x, 60 - i * 4], [x - 8, 46 - i * 4], [x + 6, 32 - i * 4], [x - 4, 18 - i * 4]])).join(' '),
    'shadow',
    5,
    2.2,
    0.25,
  );
  if (variant === 'candle') {
    return [
      graded(rect(0, 0, W, H), 'shadow', 3, 0.75, 0.5),
      soft(circle(120, 62, 46), 'accent', 2, 0.35),
      soft(circle(120, 62, 26), 'base', 2, 0.2),
      white(rect(96, 80, 48, 74), 2, { sketch: true }),
      wash(rect(128, 80, 16, 74), 'shadow', 4, 0.3, { sketch: false }),
      white(blob(120, 80, 24, 4, rnd), 4),
      wash(smoothClosed([[120, 38], [128, 58], [124, 70], [116, 70], [112, 58]]), 'accent', 3, 0.7),
      white(smoothClosed([[120, 52], [123, 62], [120, 68], [117, 62]]), 5),
      ink(polyline([[120, 68], [120, 76]]), 5, 1.2),
      line(smoothOpen([[100, 80], [101, 92], [100, 100]]), 'white', 5, 3),
      soft(blob(124, 156, 56, 5, rnd), 'shadow', 4, 0.7),
    ];
  }
  if (variant === 'lantern') {
    const body = blob(120, 92, 46, 40, rnd, { wobble: 0.03 });
    return [
      graded(rect(0, 0, W, H), 'shadow', 3, 0.7, 0.4),
      soft(circle(120, 92, 66), 'accent', 2, 0.3),
      ink(polyline([[120, 0], [120, 50]]), 5, 1.2),
      wash(body, 'accent', 2, 0.45),
      soft(blob(120, 94, 22, 20, rnd), 'base', 3, 0.25),
      wash(rect(104, 48, 32, 8) + ' ' + rect(108, 130, 24, 8), 'shadow', 4, 0.85),
      line([-30, -15, 0, 15, 30].map((dx) => smoothOpen([[120 + dx * 0.3, 54], [120 + dx * 1.45, 92], [120 + dx * 0.3, 130]])).join(' '), 'shadow', 5, 0.8, 0.5),
      line(polyline([[120, 138], [120, 156]]), 'accent', 5, 3, 0.8),
    ];
  }
  if (variant === 'teapot') {
    const body = blob(116, 104, 54, 40, rnd, { wobble: 0.03 });
    return [
      back,
      table,
      wash(body + ' ' + smoothClosed([[164, 104], [196, 70], [204, 72], [176, 120]]) + ' ' + blob(116, 62, 22, 8, rnd), 'mid', 2, 0.5),
      line(smoothOpen([[66, 90], [44, 96], [48, 124], [70, 124]]), 'mid', 2, 7, 0.5),
      wash(blob(116, 56, 5, 5, rnd), 'accent', 3, 0.8),
      line(smoothOpen([[66, 104], [116, 112], [166, 104]]), 'accent', 3, 3, 0.65),
      wash(blob(140, 116, 28, 24, rnd), 'shadow', 4, 0.45, { sketch: false }),
      soft(blob(124, 148, 64, 6, rnd), 'shadow', 4, 0.5),
      white(blob(92, 90, 9, 5, rnd, { rotate: -30 }), 5),
    ];
  }
  if (variant === 'plant') {
    const pot = polygon([[88, 110], [152, 110], [144, 160], [96, 160]]);
    const rosette = Array.from({ length: 9 }, (_, i) => leaf([120, 104], 180 + i * 22.5, 30 + (i % 2) * 8, 16));
    const inner = Array.from({ length: 6 }, (_, i) => leaf([120, 102], 195 + i * 30, 20, 11));
    return [
      back,
      table,
      wash(pot + ' ' + rect(84, 104, 72, 10), 'accent', 2, 0.55),
      wash(rosette.join(' '), 'mid', 2, 0.5),
      wash(inner.join(' '), 'base', 3, 0.55),
      wash(rect(136, 104, 20, 56), 'shadow', 4, 0.35, { sketch: false }),
      wash(blob(120, 112, 30, 3, rnd), 'shadow', 4, 0.6, { sketch: false }),
      wash(dots(Array.from({ length: 9 }, (_, i) => polar([120, 104], 180 + i * 22.5, 30 + (i % 2) * 8)), 2.2), 'accent', 5, 0.7, { sketch: false }),
      soft(blob(130, 160, 50, 4, rnd), 'shadow', 4, 0.5),
    ];
  }
  if (variant === 'books') {
    const stack = [
      { d: polygon([[56, 132], [184, 128], [186, 150], [58, 154]]), paint: 'mid' as Paint },
      { d: polygon([[66, 112], [176, 114], [175, 130], [65, 132]]), paint: 'accent' as Paint },
      { d: polygon([[74, 94], [168, 90], [170, 110], [76, 114]]), paint: 'base' as Paint },
    ];
    return [
      back,
      table,
      ...stack.map((b, i) => wash(b.d, b.paint, i === 2 ? 2 : 3, 0.6)),
      line(polyline([[64, 140], [180, 137]]) + ' ' + polyline([[72, 121], [170, 122]]) + ' ' + polyline([[80, 101], [164, 98]]), 'white', 4, 1.4),
      wash(polygon([[106, 60], [134, 60], [132, 90], [108, 90]]), 'base', 2, 0.3),
      line(smoothOpen([[134, 66], [146, 70], [144, 82], [132, 84]]), 'base', 2, 3, 0.35),
      wash(rect(124, 60, 10, 30), 'shadow', 4, 0.35, { sketch: false }),
      soft(blob(124, 156, 72, 5, rnd), 'shadow', 4, 0.5),
      line(
        [100, 116, 132].map((x) => smoothOpen([[x, 54], [x - 5, 44], [x + 4, 34], [x - 2, 24]])).join(' '),
        'shadow',
        5,
        1.8,
        0.25,
      ),
    ];
  }
  if (variant === 'teacup') {
    const saucer = blob(120, 140, 70, 14, rnd, { wobble: 0.02 });
    const bowl = smoothClosed([[72, 92], [168, 92], [160, 122], [140, 138], [100, 138], [80, 122]]);
    return [
      back,
      wash(saucer, 'base', 2, 0.22),
      wash(bowl, 'base', 2, 0.32),
      line(smoothOpen([[166, 100], [186, 102], [184, 118], [162, 120]]), 'base', 2, 5, 0.35),
      wash(blob(120, 92, 46, 8, rnd, { wobble: 0.02 }), 'mid', 3, 0.7),
      line(smoothOpen([[76, 104], [120, 110], [164, 104]]), 'accent', 5, 3, 0.65),
      wash(blob(146, 118, 16, 14, rnd), 'shadow', 4, 0.35, { sketch: false }),
      soft(blob(124, 146, 52, 4, rnd), 'shadow', 4, 0.45),
      steam,
    ];
  }
  // mug
  const mug = smoothClosed([[80, 64], [154, 64], [156, 140], [146, 150], [88, 150], [78, 140]]);
  return [
    back,
    table,
    wash(mug, 'base', 2, 0.45),
    line(smoothOpen([[154, 80], [182, 82], [184, 116], [156, 124]]), 'base', 2, 9, 0.45),
    soft(blob(100, 108, 18, 36, rnd), 'mid', 3, 0.35),
    wash(blob(117, 64, 37, 7, rnd, { wobble: 0.02 }), 'shadow', 4, 0.7),
    wash(rect(136, 66, 18, 84), 'shadow', 4, 0.35, { sketch: false }),
    soft(blob(126, 152, 60, 5, rnd), 'shadow', 4, 0.55),
    line(smoothOpen([[90, 80], [90, 132]]), 'white', 5, 4),
    steam,
  ];
}

// ————— Abstracts —————

function blobsArt(variant: string, rnd: () => number): Stroke[] {
  const paints: Paint[] = ['base', 'accent', 'mid', 'shadow'];
  if (variant === 'rings') {
    return [
      soft(circle(120, 90, 80), 'base', 2, 0.18),
      line(circle(120, 90, 66), 'base', 2, 12, 0.5),
      line(circle(120, 90, 46), 'mid', 3, 12, 0.55),
      line(circle(120, 90, 26), 'shadow', 4, 10, 0.6),
      soft(circle(120, 90, 8), 'mid', 3, 0.7),
      line(circle(138, 98, 56), 'accent', 5, 4, 0.65),
    ];
  }
  if (variant === 'confetti') {
    return [
      ...paints.map((paint, i) =>
        wash(dots(scatter(rnd, 4, 20, 220, 20, 160), (k) => 8 + ((k + i) % 3) * 4), paint, 2, 0.45, { kind: 'soft', sketch: true }),
      ),
      ...paints.map((paint) => wash(dots(scatter(rnd, 40, 0, W, 0, H), (k) => 0.8 + (k % 4) * 0.7), paint, 3, 0.75, { sketch: false })),
      wash(dots(scatter(rnd, 6, 30, 210, 30, 150), (k) => 3 + (k % 3)), 'shadow', 4, 0.8, { sketch: false }),
      ink(dots(scatter(rnd, 5, 30, 210, 30, 150), 9), 5, 0.8),
    ];
  }
  if (variant === 'drops') {
    const drops: [Pt, number][] = [[[70, 70], 32], [[118, 96], 38], [[170, 70], 30], [[92, 130], 26], [[156, 132], 28]];
    return [
      ...drops.map(([[x, y], r], i) => wash(circle(x, y, r), paints[i % 4], i < 3 ? 2 : 3, 0.5)),
      ...drops.map(([[x, y], r], i) => wash(blob(x + r * 0.3, y + r * 0.35, r * 0.55, r * 0.45, rnd), paints[i % 4], 4, 0.75, { sketch: false })),
      white(drops.map(([[x, y], r]) => blob(x - r * 0.4, y - r * 0.45, r * 0.18, r * 0.11, rnd, { rotate: -35 })).join(' '), 5),
    ];
  }
  const spots: [Pt, number, number][] = [[[60, 60], 30, 24], [[120, 50], 26, 22], [[180, 66], 34, 26], [[80, 124], 34, 26], [[150, 118], 32, 30], [[206, 140], 20, 18]];
  return [
    ...spots.map(([[x, y], rx, ry], i) => soft(blob(x, y, rx, ry, rnd, { wobble: 0.14 }), paints[i % 4], i % 2 ? 3 : 2, 0.55, { sketch: true })),
    wash(blob(150, 118, 14, 12, rnd), 'shadow', 4, 0.55, { sketch: false }),
    ink(
      [
        smoothOpen(wave(30, 110, 60, 6, 4, rnd)),
        circle(180, 66, 20),
        smoothOpen([[60, 124], [80, 108], [100, 124], [80, 140], [64, 128]]),
        dots(scatter(rnd, 12, 120, 230, 100, 170), 1.1),
      ].join(' '),
      5,
      1,
    ),
  ];
}

function bands(variant: string, rnd: () => number): Stroke[] {
  if (variant === 'grid') {
    const cells: [number, number, Paint, number, Stage][] = [
      [24, 14, 'base', 0.55, 2],
      [126, 14, 'accent', 0.5, 2],
      [24, 96, 'mid', 0.6, 3],
      [126, 96, 'shadow', 0.6, 3],
    ];
    return [
      ...cells.map(([x, y, paint, s, stage]) => wash(blob(x + 45, y + 35, 44, 34, rnd, { wobble: 0.04, points: 4, rotate: 45 }), paint, stage, s)),
      ...cells.map(([x, y, paint]) => soft(blob(x + 60, y + 50, 22, 16, rnd), paint, 4, 0.85)),
      line(cells.map(([x, y]) => polyline([[x + 20, y + 76], [x + 70, y + 76]])).join(' '), 'shadow', 5, 0.8, 0.35),
    ];
  }
  if (variant === 'arc') {
    const arc = (r: number) => smoothOpen(Array.from({ length: 9 }, (_, i) => polar([120, 160], 180 + i * 22.5, r)));
    return [
      soft(blob(120, 100, 110, 70, rnd), 'base', 2, 0.15),
      line(arc(96), 'accent', 2, 13, 0.55),
      line(arc(82), 'base', 2, 13, 0.6),
      line(arc(68), 'mid', 3, 13, 0.6),
      line(arc(54), 'shadow', 4, 13, 0.55),
      white([blob(26, 150, 16, 9, rnd), blob(40, 144, 12, 9, rnd), blob(214, 150, 16, 9, rnd), blob(200, 144, 12, 9, rnd)].join(' '), 5),
    ];
  }
  const paints: [Paint, number, Stage][] = [
    ['base', 0.35, 2],
    ['base', 0.6, 2],
    ['accent', 0.55, 3],
    ['mid', 0.6, 3],
    ['shadow', 0.75, 4],
  ];
  return [
    ...paints.map(([paint, s, stage], i) => soft(rect(0, i * 36 - 4, W, 44), paint, stage, s, { sketch: i > 0 })),
    ink(smoothOpen(wave(0, W, 108, 2.5, 6, rnd)), 5, 0.9),
  ];
}

export const BUILDERS: Record<ArchetypeId, (variant: string, rnd: () => number) => Stroke[]> = {
  mountains,
  lake,
  meadow,
  tree,
  night,
  sea,
  berries,
  mushroom,
  leaf: leafArt,
  flowers,
  critter,
  house,
  cup,
  blobs: blobsArt,
  bands,
};

export const ARCHETYPE_IDS = Object.keys(BUILDERS) as ArchetypeId[];
