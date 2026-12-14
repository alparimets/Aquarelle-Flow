import { ArchetypeId } from '../illustrations/types';
import type { Idea } from './ideas';
import { FORMATS } from './ideaParts';

/** Quick Study cards: a framing rule, a format, a timebox and one focus, so a prompt becomes a finished mini-study. */

type Paint = 'base' | 'mid' | 'shadow' | 'accent';

/** Shapes in a composition diagram, in 0–1 coordinates of the page so they fit any format. */
export type Region =
  | { shape: 'rect'; x: number; y: number; w: number; h: number; paint: Paint; label?: string }
  | { shape: 'ellipse'; cx: number; cy: number; rx: number; ry: number; paint: Paint; label?: string }
  | { shape: 'poly'; points: readonly (readonly [number, number])[]; paint: Paint; label?: string };

export interface Layout {
  id: string;
  name: string;
  rule: string;
  regions: readonly Region[];
  focal: readonly [number, number];
  /** Where the quiet, unpainted paper is, for the label. */
  paper: readonly [number, number];
  horizon?: number;
  arrow?: readonly [readonly [number, number], readonly [number, number]];
}

export const LAYOUTS: readonly Layout[] = [
  {
    id: 'central-specimen',
    name: 'Central specimen',
    rule: 'Keep one subject in the middle third and leave at least half the page as quiet paper around it.',
    regions: [
      { shape: 'ellipse', cx: 0.5, cy: 0.5, rx: 0.2, ry: 0.22, paint: 'mid', label: 'subject' },
      { shape: 'ellipse', cx: 0.53, cy: 0.75, rx: 0.2, ry: 0.035, paint: 'shadow' },
    ],
    focal: [0.5, 0.42],
    paper: [0.16, 0.16],
  },
  {
    id: 'low-horizon',
    name: 'Low horizon',
    rule: 'Put the horizon on the lower third: two-thirds sky for an atmospheric wash, one-third land.',
    regions: [
      { shape: 'rect', x: 0, y: 0, w: 1, h: 0.67, paint: 'base', label: 'sky wash' },
      { shape: 'poly', points: [[0, 0.67], [0.3, 0.6], [0.55, 0.66], [0.8, 0.58], [1, 0.64], [1, 1], [0, 1]], paint: 'mid', label: 'land' },
      { shape: 'ellipse', cx: 0.66, cy: 0.62, rx: 0.06, ry: 0.06, paint: 'shadow' },
    ],
    focal: [0.66, 0.6],
    paper: [0.3, 0.25],
    horizon: 0.67,
  },
  {
    id: 'high-horizon',
    name: 'High horizon',
    rule: 'Lift the horizon to the top third and give the foreground room for texture and detail.',
    regions: [
      { shape: 'rect', x: 0, y: 0, w: 1, h: 0.33, paint: 'base', label: 'sky' },
      { shape: 'rect', x: 0, y: 0.33, w: 1, h: 0.42, paint: 'mid', label: 'middle ground' },
      { shape: 'poly', points: [[0, 0.8], [0.5, 0.74], [1, 0.82], [1, 1], [0, 1]], paint: 'shadow', label: 'foreground' },
    ],
    focal: [0.33, 0.55],
    paper: [0.78, 0.16],
    horizon: 0.33,
  },
  {
    id: 'corner-cluster',
    name: 'Corner cluster',
    rule: 'Gather everything into one corner and let the opposite corner stay as empty paper.',
    regions: [
      { shape: 'ellipse', cx: 0.27, cy: 0.7, rx: 0.13, ry: 0.13, paint: 'mid', label: 'cluster' },
      { shape: 'ellipse', cx: 0.4, cy: 0.78, rx: 0.08, ry: 0.08, paint: 'accent' },
      { shape: 'ellipse', cx: 0.18, cy: 0.52, rx: 0.07, ry: 0.07, paint: 'base' },
    ],
    focal: [0.33, 0.7],
    paper: [0.72, 0.24],
    arrow: [[0.42, 0.6], [0.72, 0.3]],
  },
  {
    id: 'thirds',
    name: 'Off-centre focal point',
    rule: 'Place the focal point where the thirds lines cross, not in the middle.',
    regions: [
      { shape: 'rect', x: 0, y: 0, w: 1, h: 1, paint: 'base', label: 'soft background' },
      { shape: 'ellipse', cx: 0.66, cy: 0.36, rx: 0.14, ry: 0.16, paint: 'mid', label: 'subject' },
      { shape: 'ellipse', cx: 0.7, cy: 0.42, rx: 0.06, ry: 0.07, paint: 'shadow' },
    ],
    focal: [0.66, 0.33],
    paper: [0.25, 0.75],
  },
  {
    id: 'diagonal',
    name: 'Diagonal sweep',
    rule: 'Run the subject along a diagonal from one corner towards the other, ending at the focal point.',
    regions: [
      { shape: 'poly', points: [[0.1, 0.92], [0.22, 0.8], [0.6, 0.4], [0.8, 0.2], [0.86, 0.26], [0.66, 0.48], [0.28, 0.88]], paint: 'mid', label: 'subject' },
      { shape: 'ellipse', cx: 0.8, cy: 0.22, rx: 0.06, ry: 0.06, paint: 'accent' },
    ],
    focal: [0.8, 0.22],
    paper: [0.22, 0.25],
  },
  {
    id: 'vignette',
    name: 'Soft vignette',
    rule: 'Let the background wash fade out well before the edges, so the study floats on the paper.',
    regions: [
      { shape: 'ellipse', cx: 0.5, cy: 0.52, rx: 0.38, ry: 0.34, paint: 'base', label: 'fading wash' },
      { shape: 'ellipse', cx: 0.5, cy: 0.52, rx: 0.17, ry: 0.18, paint: 'mid', label: 'subject' },
      { shape: 'ellipse', cx: 0.55, cy: 0.58, rx: 0.07, ry: 0.07, paint: 'shadow' },
    ],
    focal: [0.5, 0.46],
    paper: [0.1, 0.1],
  },
  {
    id: 'bands',
    name: 'Unequal bands',
    rule: 'Divide the page into three or four bands of different heights, with one clearly the biggest.',
    regions: [
      { shape: 'rect', x: 0, y: 0, w: 1, h: 0.5, paint: 'base', label: 'big band' },
      { shape: 'rect', x: 0, y: 0.5, w: 1, h: 0.18, paint: 'accent' },
      { shape: 'rect', x: 0, y: 0.68, w: 1, h: 0.12, paint: 'mid' },
      { shape: 'rect', x: 0, y: 0.8, w: 1, h: 0.2, paint: 'shadow' },
    ],
    focal: [0.66, 0.58],
    paper: [0.5, 0.5],
  },
  {
    id: 'framed',
    name: 'Clean border',
    rule: 'Leave a 1 cm paper border all round, so the study looks finished the moment you stop.',
    regions: [{ shape: 'rect', x: 0.1, y: 0.1, w: 0.8, h: 0.8, paint: 'base', label: 'painted area' }, { shape: 'ellipse', cx: 0.6, cy: 0.42, rx: 0.12, ry: 0.12, paint: 'accent' }],
    focal: [0.6, 0.42],
    paper: [0.05, 0.5],
  },
];

export const LAYOUTS_BY_ID: ReadonlyMap<string, Layout> = new Map(LAYOUTS.map((l) => [l.id, l]));

/** Layouts that suit each kind of drawing; the first matches the step illustrations. */
export const ARCHETYPE_LAYOUTS: Record<ArchetypeId, readonly string[]> = {
  mountains: ['low-horizon', 'bands', 'high-horizon'],
  lake: ['low-horizon', 'high-horizon', 'thirds'],
  meadow: ['high-horizon', 'low-horizon', 'thirds'],
  tree: ['thirds', 'low-horizon', 'central-specimen'],
  night: ['low-horizon', 'thirds', 'vignette'],
  sea: ['low-horizon', 'diagonal', 'thirds'],
  berries: ['central-specimen', 'corner-cluster', 'diagonal'],
  mushroom: ['central-specimen', 'corner-cluster', 'thirds'],
  leaf: ['diagonal', 'central-specimen', 'corner-cluster'],
  flowers: ['central-specimen', 'corner-cluster', 'thirds'],
  critter: ['central-specimen', 'vignette', 'thirds'],
  house: ['vignette', 'central-specimen', 'low-horizon'],
  cup: ['central-specimen', 'vignette', 'thirds'],
  blobs: ['corner-cluster', 'framed', 'thirds'],
  bands: ['bands', 'framed', 'diagonal'],
};

export interface FormatSpec {
  id: string;
  label: string;
  size: string;
  /** Width / height. */
  aspect: number;
  circle?: boolean;
}

export const FORMAT_SPECS: readonly FormatSpec[] = [
  { id: 'a5', label: 'A5 Study Sheet', size: '21 × 14.8 cm', aspect: 210 / 148 },
  { id: 'a6', label: 'A6 Sketchbook Page', size: '14.8 × 10.5 cm', aspect: 148 / 105 },
  { id: 'postcard', label: 'Postcard', size: '14.8 × 10.5 cm', aspect: 148 / 105 },
  { id: 'circle', label: 'Circle Vignette', size: '12 cm circle', aspect: 1, circle: true },
  { id: 'square', label: 'Square Tile', size: '10 × 10 cm', aspect: 1 },
  { id: 'atc', label: 'Artist Trading Card', size: '6.4 × 8.9 cm', aspect: 64 / 89 },
  { id: 'panorama', label: 'Panorama Strip', size: '30 × 10 cm', aspect: 3 },
  { id: 'bookmark', label: 'Bookmark Strip', size: '5 × 18 cm', aspect: 50 / 180 },
];

export const FORMAT_SPECS_BY_ID: ReadonlyMap<string, FormatSpec> = new Map(FORMAT_SPECS.map((f) => [f.id, f]));

/** Classic ideas name their format in words; map them onto a spec. */
export function formatForIdea(idea: Idea): FormatSpec {
  const byLabel = FORMAT_SPECS.find((f) => f.label === idea.format);
  if (byLabel) return byLabel;
  if (/grid|square/i.test(idea.format)) return FORMAT_SPECS_BY_ID.get('square')!;
  if (/bookmark/i.test(idea.format)) return FORMAT_SPECS_BY_ID.get('bookmark')!;
  return FORMAT_SPECS_BY_ID.get('a5')!;
}

/** Formats offered for an idea: those the generator allows for its category. */
export function formatsForIdea(idea: Idea): FormatSpec[] {
  const allowed = FORMATS.filter((f) => !f.categories || f.categories.includes(idea.category)).map((f) => f.id);
  return FORMAT_SPECS.filter((f) => allowed.includes(f.id));
}

export interface Phase {
  /** Which step of the step-by-step guide this phase works on (1–5). */
  step: number;
  title: string;
  minutes: number;
}

export interface Timebox {
  id: string;
  label: string;
  description: string;
  /** Empty for open-ended sessions. */
  phases: readonly Phase[];
}

export const TIMEBOXES: readonly Timebox[] = [
  {
    id: 'value-10',
    label: '10-min value test',
    description: 'A quick wash and value test: one light, one dark, no details.',
    phases: [
      { step: 1, title: 'Quick sketch', minutes: 1 },
      { step: 2, title: 'One light wash', minutes: 4 },
      { step: 4, title: 'One dark value', minutes: 4 },
      { step: 5, title: 'Stop and look', minutes: 1 },
    ],
  },
  {
    id: 'study-20',
    label: '20-min study',
    description: 'A single-subject study from sketch to a few details.',
    phases: [
      { step: 1, title: 'Sketch and set up', minutes: 2 },
      { step: 2, title: 'First wash', minutes: 6 },
      { step: 3, title: 'Build the forms', minutes: 6 },
      { step: 4, title: 'Shadows and depth', minutes: 4 },
      { step: 5, title: 'Details', minutes: 2 },
    ],
  },
  {
    id: 'study-40',
    label: '40-min mini-study',
    description: 'More time for drying between layers and one or two glazes.',
    phases: [
      { step: 1, title: 'Sketch and set up', minutes: 4 },
      { step: 2, title: 'First wash, then let it dry', minutes: 10 },
      { step: 3, title: 'Build the forms', minutes: 12 },
      { step: 4, title: 'Shadows and glazes', minutes: 9 },
      { step: 5, title: 'Details', minutes: 5 },
    ],
  },
  {
    id: 'open',
    label: 'Open-ended',
    description: 'No countdown. A gentle clock just keeps you company.',
    phases: [],
  },
];

export const TIMEBOXES_BY_ID: ReadonlyMap<string, Timebox> = new Map(TIMEBOXES.map((t) => [t.id, t]));

export function totalMinutes(timebox: Timebox): number {
  return timebox.phases.reduce((n, p) => n + p.minutes, 0);
}

/** Which phase a running timer is in. `done` once the last phase has ended. */
export function phaseAt(timebox: Timebox, elapsedMs: number): { index: number; remainingMs: number; done: boolean } {
  let start = 0;
  for (let i = 0; i < timebox.phases.length; i++) {
    const end = start + timebox.phases[i].minutes * 60_000;
    if (elapsedMs < end) return { index: i, remainingMs: end - elapsedMs, done: false };
    start = end;
  }
  return { index: Math.max(0, timebox.phases.length - 1), remainingMs: 0, done: timebox.phases.length > 0 };
}

export interface Focus {
  id: string;
  title: string;
  text: string;
  /** Extra marks on the composition diagram. */
  overlay?: 'paper' | 'dark-focal' | 'hard-edge';
  technique?: string;
}

export const FOCUSES: readonly Focus[] = [
  { id: 'paper-40', title: 'Keep 40% paper', overlay: 'paper', technique: 'negative-painting',
    text: 'Keep about 40% of the page as unpainted paper. Decide where it goes before you wet the brush.' },
  { id: 'dark-focal', title: 'Darkest dark at the focal point', overlay: 'dark-focal', technique: 'glazing',
    text: 'Save your darkest mix for the focal point only; everything else stays at least a step lighter.' },
  { id: 'three-values', title: 'Three values only',
    text: 'Plan a light, a middle and a dark value, and nothing in between. Squint to check.' },
  { id: 'one-hard-edge', title: 'One hard edge', overlay: 'hard-edge', technique: 'soft-hard-edges',
    text: 'Soften every edge except one crisp edge at the focal point.' },
  { id: 'two-puddles', title: 'Two puddles',
    text: 'Mix just two puddles from the palette before you start and paint the whole study with them.' },
  { id: 'big-shapes', title: 'Big shapes first',
    text: 'Paint the three biggest shapes before anything smaller than your thumbnail.' },
  { id: 'hands-off', title: 'Hands off one wash', technique: 'wet-on-wet',
    text: 'Drop colour into one wet area and do not touch it again until it is completely dry.' },
];

export const FOCUSES_BY_ID: ReadonlyMap<string, Focus> = new Map(FOCUSES.map((f) => [f.id, f]));
