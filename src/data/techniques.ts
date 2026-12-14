import { Stroke, dots, graded, ink, line, scatter, soft, wash, white } from '../illustrations/archetypes';
import { blob, circle, leaf, polygon, rect, smoothOpen, wave } from '../illustrations/shapes';
import { ArchetypeId } from '../illustrations/types';

export interface Technique {
  id: string;
  name: string;
  /** One line: what it is. */
  summary: string;
  steps: readonly string[];
  useFor: string;
  watchOut: string;
  related: readonly string[];
  /** A small painted demo, drawn on the 240 × 180 canvas in the current palette. */
  demo: (rnd: () => number) => Stroke[];
}

export const TECHNIQUES: readonly Technique[] = [
  {
    id: 'graded-wash',
    name: 'Graded wash',
    summary: 'One even wash that fades smoothly from strong colour to bare paper.',
    steps: [
      'Tilt the board slightly and mix more paint than you think you need.',
      'Lay a strong stripe across the top, then add a little water to the brush for each stripe below.',
      'Pick up the bead of paint at the bottom edge with a damp brush and let it dry flat.',
    ],
    useFor: 'Skies, water and calm backgrounds.',
    watchOut: 'Going back into a drying wash leaves cauliflower blooms. Finish it in one pass.',
    related: ['wet-on-wet', 'glazing'],
    demo: () => [graded(rect(0, 0, 240, 180), 'base', 2, 0.85, 0.02)],
  },
  {
    id: 'wet-on-wet',
    name: 'Wet-on-wet bloom',
    summary: 'Colour dropped into wet paper spreads into soft, feathery shapes on its own.',
    steps: [
      'Wet the area with clean water until it has an even sheen, with no puddles.',
      'Touch a loaded brush to the paper and let the colour bloom without pushing it around.',
      'Drop a second colour next to the first and tilt the paper so they mingle.',
    ],
    useFor: 'Soft skies, distant trees, fur, petals and blurry backgrounds.',
    watchOut: 'If the paper is too wet the colour drains away; if it is too dry you get hard edges.',
    related: ['soft-hard-edges', 'graded-wash', 'salt-texture'],
    demo: (rnd) => [
      soft(blob(120, 90, 96, 66, rnd, { wobble: 0.15 }), 'base', 2, 0.35),
      soft(blob(96, 82, 46, 36, rnd, { wobble: 0.2 }), 'mid', 3, 0.65),
      soft(blob(150, 102, 40, 30, rnd, { wobble: 0.2 }), 'accent', 3, 0.6),
      soft(blob(124, 92, 18, 14, rnd), 'shadow', 4, 0.55),
    ],
  },
  {
    id: 'wet-on-dry',
    name: 'Wet-on-dry shapes',
    summary: 'Paint on dry paper for crisp, controlled edges with a slight darker rim.',
    steps: [
      'Make sure the paper is completely dry: the back of your hand should feel no coolness.',
      'Load the brush well and paint the shape in one go, keeping a wet edge moving.',
      'Let it dry untouched so pigment settles into a fine rim at the edge.',
    ],
    useFor: 'Leaves, petals, berries and anything that needs a clear silhouette.',
    watchOut: 'A half-loaded brush gives streaks. Recharge before the stroke runs dry.',
    related: ['glazing', 'soft-hard-edges'],
    demo: (rnd) => [
      wash(leaf([40, 140], -35, 120, 50, 8), 'mid', 2, 0.6),
      wash(circle(170, 64, 26), 'accent', 2, 0.6),
      wash(blob(176, 136, 34, 22, rnd), 'base', 3, 0.7),
    ],
  },
  {
    id: 'glazing',
    name: 'Glazing',
    summary: 'Thin transparent layers painted over dry washes, building depth like stained glass.',
    steps: [
      'Let the first wash dry completely, until the shine has gone and the paper is flat.',
      'Paint a thin, transparent layer over part of it with a soft, single pass.',
      'Repeat once or twice, each time covering a smaller area, to build the darks.',
    ],
    useFor: 'Shadows, depth and rich colour without mud.',
    watchOut: 'Scrubbing lifts the layer underneath. Use transparent pigments and touch each glaze once.',
    related: ['wet-on-dry', 'lifting'],
    demo: () => [
      wash(rect(30, 30, 110, 110), 'base', 2, 0.45),
      wash(rect(70, 50, 110, 100), 'accent', 3, 0.45),
      wash(rect(110, 70, 100, 90), 'shadow', 4, 0.45),
    ],
  },
  {
    id: 'lifting',
    name: 'Lifting out',
    summary: 'Remove paint with a damp brush or tissue to bring back soft lights.',
    steps: [
      'While the wash is damp, or rewetted if it has dried, rinse and squeeze out your brush.',
      'Stroke it over the area to lift; the thirsty brush pulls up the pigment.',
      'Blot with a tissue, rinse, and repeat until it is as light as you want.',
    ],
    useFor: 'Clouds, mist, veins in leaves, highlights and steam.',
    watchOut: 'Staining pigments such as phthalos and quinacridones barely lift. Plan those lights first.',
    related: ['glazing', 'graded-wash'],
    demo: (rnd) => [
      wash(rect(0, 0, 240, 180), 'base', 2, 0.65, { sketch: false }),
      soft([blob(70, 60, 40, 14, rnd), blob(160, 46, 52, 16, rnd), blob(120, 120, 60, 12, rnd)].join(' '), 'white', 3, 0.7),
      line([0, 1, 2].map((i) => smoothOpen(wave(40, 200, 150 + i * 8, 2, 4, rnd, i))).join(' '), 'white', 4, 2.4),
    ],
  },
  {
    id: 'negative-painting',
    name: 'Negative painting',
    summary: 'Paint the space around a shape, so the shape appears out of the background.',
    steps: [
      'Lightly draw the shapes you want to keep, such as leaves or trunks.',
      'Paint a wash everywhere except inside those shapes.',
      'Once it is dry, draw a second layer of shapes behind the first and paint around those too.',
    ],
    useFor: 'Pale leaves, birch trunks, daisies and layered foliage.',
    watchOut: 'Work in small sections so the wash edge never dries in the middle of a shape.',
    related: ['wet-on-dry', 'glazing'],
    demo: () => [
      wash(rect(0, 0, 240, 180), 'mid', 2, 0.5, { sketch: false }),
      white([leaf([34, 160], -70, 100, 36), leaf([112, 172], -95, 120, 42), leaf([196, 160], -112, 100, 36)].join(' '), 2),
      wash(leaf([72, 176], -80, 70, 24) + ' ' + leaf([156, 176], -100, 70, 24), 'shadow', 3, 0.55),
    ],
  },
  {
    id: 'dry-brush',
    name: 'Dry brush',
    summary: 'A nearly dry brush dragged across the paper leaves broken, sparkling texture.',
    steps: [
      'Load the brush, then dab most of the water out on a tissue.',
      'Hold it low and drag it quickly across the paper so it skips over the tooth.',
      'Use it sparingly, mostly in the foreground and on the lit side.',
    ],
    useFor: 'Grass, bark, sparkle on water, rough rocks and wood.',
    watchOut: 'It only works on textured (cold-press) paper and on a dry surface.',
    related: ['splatter', 'lifting'],
    demo: (rnd) => [
      wash(rect(0, 120, 240, 60), 'base', 2, 0.35, { sketch: false }),
      // A dry brush skips over the paper: short, broken marks with gaps between them.
      line(
        Array.from({ length: 8 }, (_, row) => {
          let x = 10 + rnd() * 20;
          const marks: string[] = [];
          while (x < 220) {
            const len = 6 + rnd() * 26;
            const y = 34 + row * 11 + (rnd() - 0.5) * 3;
            marks.push(smoothOpen([[x, y], [x + len / 2, y + (rnd() - 0.5) * 2], [x + len, y + (rnd() - 0.5) * 2]]));
            x += len + 2 + rnd() * 10;
          }
          return marks.join(' ');
        }).join(' '),
        'mid',
        3,
        3.2,
        0.8,
        { grain: true, sketch: false },
      ),
      line(Array.from({ length: 16 }, (_, i) => smoothOpen([[10 + i * 14, 180], [16 + i * 14, 130 - rnd() * 20]])).join(' '), 'shadow', 4, 1.4, 0.7),
    ],
  },
  {
    id: 'salt-texture',
    name: 'Salt texture',
    summary: 'Salt sprinkled into a damp wash pulls the pigment into starry speckles.',
    steps: [
      'Lay a fairly strong wash and wait until the shine just begins to fade.',
      'Sprinkle a few grains of coarse salt and leave the paper flat.',
      'Let it dry completely, then brush the salt away.',
    ],
    useFor: 'Snow, night skies, lichen, rocks and abstract backgrounds.',
    watchOut: 'Too wet and the effect vanishes; too dry and nothing happens. Timing is everything.',
    related: ['wet-on-wet', 'splatter'],
    demo: (rnd) => [
      soft(blob(120, 90, 110, 80, rnd), 'shadow', 2, 0.7),
      soft(blob(90, 70, 50, 40, rnd), 'mid', 3, 0.6),
      white(dots(scatter(rnd, 70, 20, 220, 20, 160), (i) => 0.7 + (i % 4) * 0.5), 4),
    ],
  },
  {
    id: 'splatter',
    name: 'Splatter',
    summary: 'Tapping a loaded brush sends lively dots across the page.',
    steps: [
      'Cover the areas you want to protect with scrap paper.',
      'Load a brush with fairly runny paint and hold it over the page.',
      'Tap the handle against a finger or a pencil to throw a fine spray of dots.',
    ],
    useFor: 'Sea spray, snow, falling leaves, stars and a loose, playful finish.',
    watchOut: 'A little goes a long way. Stop before it covers the focal point.',
    related: ['dry-brush', 'salt-texture'],
    demo: (rnd) => [
      wash(dots(scatter(rnd, 60, 10, 230, 10, 170), (i) => 0.8 + (i % 5) * 0.8), 'accent', 2, 0.75, { sketch: false }),
      wash(dots(scatter(rnd, 40, 10, 230, 10, 170), (i) => 0.6 + (i % 4) * 0.7), 'base', 3, 0.8, { sketch: false }),
      wash(dots(scatter(rnd, 8, 40, 200, 30, 150), 4), 'shadow', 4, 0.7, { sketch: false }),
    ],
  },
  {
    id: 'soft-hard-edges',
    name: 'Soft and hard edges',
    summary: 'Mix crisp and blurred edges to lead the eye: hard edges attract, soft ones recede.',
    steps: [
      'Paint a shape wet-on-dry, so all its edges start out crisp.',
      'Before it dries, run a clean, damp brush along the edges you want to soften.',
      'Keep the hardest edge and strongest contrast at the focal point.',
    ],
    useFor: 'Focus, depth and a painterly, unfussy look.',
    watchOut: 'Softening with a dripping brush causes blooms. Use a damp, not wet, brush.',
    related: ['wet-on-wet', 'wet-on-dry'],
    demo: (rnd) => [
      soft(blob(80, 90, 56, 46, rnd), 'mid', 2, 0.6),
      wash(polygon([[120, 40], [200, 60], [190, 140], [130, 150]]), 'accent', 3, 0.6),
      soft(blob(160, 140, 40, 10, rnd), 'shadow', 4, 0.5),
    ],
  },
  {
    id: 'granulation',
    name: 'Granulation',
    summary: 'Heavy pigments settle into the paper texture, giving speckled, grainy washes.',
    steps: [
      'Choose a granulating pigment such as ultramarine, cerulean, burnt sienna or a mix of two.',
      'Use plenty of water and lay the wash on textured paper.',
      'Leave the paper flat and do not touch it while the pigment settles.',
    ],
    useFor: 'Stone, sand, stormy skies, fur and atmospheric shadows.',
    watchOut: 'Stirring or brushing the wash again stops the particles settling.',
    related: ['wet-on-wet', 'glazing'],
    demo: (rnd) => [
      wash(blob(120, 90, 100, 70, rnd, { wobble: 0.12 }), 'shadow', 2, 0.65, { grain: true }),
      wash(blob(150, 110, 50, 30, rnd, { wobble: 0.15 }), 'mid', 3, 0.55, { grain: true }),
    ],
  },
  {
    id: 'ink-and-wash',
    name: 'Ink and wash',
    summary: 'Loose ink lines over dry colour add structure without stiffness.',
    steps: [
      'Let the painting dry completely.',
      'Draw with a waterproof fine liner, letting the line wander slightly off the colour.',
      'Add only the lines that help: outlines at the focal point, a few details and textures.',
    ],
    useFor: 'Botanicals, critters, cozy scenes and urban sketches.',
    watchOut: 'Non-waterproof ink smears under later washes. Test your pen first.',
    related: ['wet-on-dry'],
    demo: (rnd) => [
      soft(blob(100, 96, 60, 44, rnd), 'base', 2, 0.55),
      soft(blob(150, 80, 40, 34, rnd), 'accent', 3, 0.5),
      ink(`${smoothOpen(wave(40, 200, 96, 18, 3, rnd))} ${circle(150, 80, 32)}`, 4, 1),
    ],
  },
];

export const TECHNIQUES_BY_ID: ReadonlyMap<string, Technique> = new Map(TECHNIQUES.map((t) => [t.id, t]));

type StageTechniques = readonly [readonly string[], readonly string[], readonly string[], readonly string[], readonly string[]];

/** The techniques each step of a drawing calls for, by archetype and stage. */
export const STEP_TECHNIQUES: Record<ArchetypeId, StageTechniques> = {
  mountains: [[], ['graded-wash'], ['wet-on-dry'], ['glazing'], ['lifting', 'dry-brush']],
  lake: [[], ['graded-wash'], ['wet-on-wet'], ['glazing'], ['lifting']],
  meadow: [[], ['graded-wash'], ['wet-on-wet'], ['dry-brush'], ['splatter']],
  tree: [[], ['wet-on-wet'], ['wet-on-wet'], ['glazing'], ['negative-painting']],
  night: [[], ['wet-on-wet', 'graded-wash'], ['wet-on-wet'], ['glazing'], ['splatter']],
  sea: [[], ['graded-wash'], ['wet-on-dry'], ['glazing'], ['splatter', 'dry-brush']],
  berries: [[], ['wet-on-dry'], ['wet-on-wet'], ['glazing'], ['lifting']],
  mushroom: [[], ['wet-on-wet'], ['wet-on-wet'], ['glazing'], ['dry-brush']],
  leaf: [[], ['wet-on-wet'], ['wet-on-wet'], ['lifting'], ['soft-hard-edges']],
  flowers: [[], ['wet-on-dry'], ['wet-on-wet'], ['glazing'], ['soft-hard-edges']],
  critter: [[], ['wet-on-dry'], ['wet-on-wet'], ['soft-hard-edges'], ['lifting']],
  house: [[], ['graded-wash'], ['wet-on-dry'], ['glazing'], ['lifting']],
  cup: [[], ['wet-on-dry'], ['wet-on-wet'], ['glazing'], ['lifting']],
  blobs: [[], ['wet-on-wet'], ['wet-on-wet'], ['glazing'], ['ink-and-wash', 'splatter']],
  bands: [[], ['graded-wash'], ['wet-on-wet'], ['glazing'], ['ink-and-wash']],
};

/** Challenges ("twists") that are themselves a technique. */
export const TWIST_TECHNIQUES: Record<string, string> = {
  salt: 'salt-texture',
  negative: 'negative-painting',
  glazes: 'glazing',
  'wet-only': 'wet-on-wet',
  granulation: 'granulation',
  'lost-found': 'soft-hard-edges',
  'ink-wash': 'ink-and-wash',
};

export function techniquesForStep(archetype: ArchetypeId, stageIndex: number): Technique[] {
  const ids = STEP_TECHNIQUES[archetype]?.[stageIndex] ?? [];
  return ids.map((id) => TECHNIQUES_BY_ID.get(id)).filter((t): t is Technique => !!t);
}
