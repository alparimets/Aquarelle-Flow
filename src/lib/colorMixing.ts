import { Pigment, hexToRgb, srgbToLinear } from '../data/pigments';

export type Linear = readonly [number, number, number];

/** Cold-press paper: the white every wash is laid over. */
export const PAPER_HEX = '#FAF8F5';

export function hexToLinear(hex: string): Linear {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear);
  return [r, g, b];
}

function linearToSrgb(channel: number): number {
  const c = Math.min(1, Math.max(0, channel));
  const v = c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
  return Math.round(v * 255);
}

export function linearToHex([r, g, b]: Linear): string {
  return `#${[r, g, b].map((c) => linearToSrgb(c).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

/**
 * Subtractive approximation: pigments multiply each other's reflectance, so a weighted
 * geometric mean in linear light behaves far more like paint than RGB averaging does.
 * Cyan-leaning blue + lemon yellow gives a clean green rather than a grey.
 */
export function mixLinear(a: Linear, b: Linear, ratio = 0.5): Linear {
  const t = Math.min(1, Math.max(0, ratio));
  const floor = 0.002; // keeps near-zero channels from collapsing the whole mix to black
  return [0, 1, 2].map((i) => Math.max(a[i], floor) ** (1 - t) * Math.max(b[i], floor) ** t) as unknown as Linear;
}

export function mixHex(a: string, b: string, ratio = 0.5): string {
  return linearToHex(mixLinear(hexToLinear(a), hexToLinear(b), ratio));
}

/** Plain interpolation in linear light: how a wash thins out towards the paper. */
export function lerpHex(a: string, b: string, t: number): string {
  const la = hexToLinear(a);
  const lb = hexToLinear(b);
  return linearToHex([0, 1, 2].map((i) => la[i] + (lb[i] - la[i]) * t) as unknown as Linear);
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToLinear(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Hue in degrees and a 0–1 chroma, from the sRGB values. */
export function hueChroma(hex: string): { hue: number; chroma: number; lightness: number } {
  const [r, g, b] = hexToRgb(hex).map((c) => c / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const chroma = max - min;
  let hue = 0;
  if (chroma > 0) {
    if (max === r) hue = ((g - b) / chroma + 6) % 6;
    else if (max === g) hue = (b - r) / chroma + 2;
    else hue = (r - g) / chroma + 4;
  }
  return { hue: hue * 60, chroma, lightness: (max + min) / 2 };
}

export function hueDistance(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

/**
 * The colour of a wash at a given strength: 0 is bare paper, ~0.5 the diluted undertone,
 * 1 the full masstone.
 */
export function washAt(masstoneHex: string, undertoneHex: string, strength: number): string {
  const s = Math.min(1, Math.max(0, strength));
  return s <= 0.5 ? lerpHex(PAPER_HEX, undertoneHex, s / 0.5) : lerpHex(undertoneHex, masstoneHex, (s - 0.5) / 0.5);
}

export interface Mix {
  masstoneHex: string;
  undertoneHex: string;
  /** A granulating pigment in the pair separates out into a speckled, two-tone texture. */
  separating: boolean;
  name: string;
}

export function mixPigments(a: Pigment, b: Pigment, ratio = 0.5): Mix {
  const masstoneHex = linearToHex(mixLinear(a.linearRgb, b.linearRgb, ratio));
  const undertoneHex = mixHex(a.undertoneHex, b.undertoneHex, ratio);
  const separating = a.granulation === 'high' || b.granulation === 'high';
  return { masstoneHex, undertoneHex, separating, name: nameMix(masstoneHex, separating) };
}

const HUE_NAMES: readonly [number, string, string][] = [
  // [upper bound of the hue band, name when vivid, name when greyed]
  [12, 'Red', 'Rosewood'],
  [35, 'Orange', 'Rust'],
  [52, 'Gold', 'Umber'],
  [70, 'Ochre', 'Olive Gray'],
  [100, 'Olive', 'Olive Gray'],
  [155, 'Green', 'Sage Gray'],
  [190, 'Teal', 'Sea Gray'],
  [250, 'Blue', 'Slate Gray'],
  [290, 'Violet', 'Dusk Gray'],
  [335, 'Magenta', 'Mauve Gray'],
  [361, 'Crimson', 'Rosewood'],
];

/** A friendly name for a mixed colour, judged on its masstone, e.g. "Granulating Slate Gray" or "Deep Green". */
export function nameMix(hex: string, separating = false): string {
  const { hue, chroma, lightness } = hueChroma(hex);
  const saturation = chroma / Math.max(0.001, 1 - Math.abs(2 * lightness - 1));
  const [, vivid, greyed] = HUE_NAMES.find(([upper]) => hue < upper) ?? HUE_NAMES[HUE_NAMES.length - 1];
  let name: string;
  if (saturation < 0.08) name = lightness < 0.2 ? 'Neutral Dark' : 'Neutral Gray';
  else if (saturation < 0.22) name = greyed;
  else name = `${lightness < 0.22 ? 'Deep ' : lightness > 0.75 ? 'Soft ' : ''}${vivid}`;
  return separating ? `Granulating ${name}` : name;
}
