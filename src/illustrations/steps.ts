import { ArchetypeId } from './types';

export const STAGE_TITLES = ['Sketch and set up', 'First wash', 'Build the forms', 'Shadows and depth', 'Details'] as const;

/**
 * What to do at each of stages 2–5 for every kind of drawing. {base}, {mid}, {shadow} and
 * {accent} become the pigment (or mix) names from the current palette.
 */
type StageText = readonly [sketch: string, wash: string, forms: string, shadows: string, details: string];

export const STEP_TEXT: Record<ArchetypeId, StageText> = {
  mountains: [
    'Lightly pencil the horizon and the ridge lines, keeping the far ones higher and simpler.',
    'Wet the sky and float in a graded wash of {base}, strongest at the top and fading to almost nothing at the horizon.',
    'Once the sky is dry, paint the far shapes pale and cool, then the middle layer in {mid}. Each layer should touch the one behind only when that one is dry.',
    'Paint the nearest layer darkest with {shadow}. Strong darks at the front push everything else into the distance.',
    'Add the small things last: trees, a roof, a sun or a few birds. Leave some of the paper white for light.',
  ],
  lake: [
    'Draw a straight horizon line a little above the middle, then the far shoreline. Mark where the reflection will sit.',
    'Grade the sky with {base} down to the horizon. Turn the paper upside down and grade the water the same way.',
    'Paint the shoreline in {mid}, then its reflection directly underneath, slightly paler and with softer edges.',
    'Darken the foreground bank with {shadow} so the eye travels back over the water.',
    'Lift or paint thin horizontal lines across the water for ripples, and add a few reeds or a glint of {accent}.',
  ],
  meadow: [
    'Draw the horizon and a soft line for the distant trees. Mark one or two paths or rows for the eye to follow.',
    'Wash {base} over the sky and let it run lightly into the land so everything feels connected.',
    'While it is still damp, touch {mid} into the tree line so it blurs. Then lay the field in, deeper towards the front.',
    'Flick up blades of grass or the shadow sides of the rows with {shadow}, larger and darker near you.',
    'Dot in flowers with {accent}: tiny and pale far away, bigger and brighter at the front.',
  ],
  tree: [
    'Sketch the ground line and the outer shape of the crown as one big soft cloud. Do not draw every leaf.',
    'Paint the sky and the lit side of the crown with {base}, leaving a few gaps for the sky to show through.',
    'Drop {mid} into the crown while it is damp, mostly on the shaded side, and paint the ground.',
    'Add the trunk, the darkest part under the crown, and the long cast shadow with {shadow}.',
    'Finish with a few dots of {accent} for fruit or leaves, and keep a couple of sky holes bright.',
  ],
  night: [
    'Mark the moon or the brightest area, and the line of the hills or trees along the bottom.',
    'Wet the whole sky and drop in {shadow}, darkest at the top. Paint carefully around the moon so it stays bare paper.',
    'While the sky is damp, float in the glow or the soft ribbons, then paint the far hills in {mid}.',
    'Paint the closest hills or tree line in a strong, dark {shadow}. They should be the darkest shapes on the page.',
    'Add stars and a few moonlit edges with white gouache or a white gel pen.',
  ],
  sea: [
    'Draw the horizon dead level, then the outline of the cliffs or the wave crests.',
    'Grade the sky with {base}, keeping it pale near the horizon.',
    'Paint the sea in {mid}, a little stronger towards you, and leave the crests and the foam as bare paper.',
    'Put the darkest {shadow} right under the foam and on the shaded side of the rocks. That contrast makes the white sparkle.',
    'Spatter a few drops of white for spray, and add one or two tiny details like birds or a sail.',
  ],
  berries: [
    'Lightly draw the stem and circles for the fruit. Mark a small highlight spot on each one.',
    'Paint each fruit with a light wash of {accent} or {base}, going around the highlights. Let neighbours dry before painting next to them.',
    'Paint the leaves and the stem with {mid}, letting a little colour bleed into the leaf tips.',
    'Add a deeper crescent on the shadow side of each fruit and a soft cast shadow with {shadow}.',
    'Finish with tiny dark tips, a few crisp highlights and maybe a vein or two in the leaves.',
  ],
  mushroom: [
    'Sketch the caps as domes or funnels, then the stems and the ground line. Vary the heights.',
    'Wash the stems very pale and float {base} or {accent} into the caps, letting the colour pool at the edges.',
    'Paint the moss or ground with {mid}, dropping two greens in side by side.',
    'Paint the shadow under each cap and the shaded side of the stems with {shadow}.',
    'Add spots, gills, needles and grass with the tip of the brush or a fine pen.',
  ],
  leaf: [
    'Draw the outer shape and the main vein. Keep the line very light so it disappears under the paint.',
    'Wet the leaf shape only and float in {base}. Let it dry a little until the shine has gone.',
    'Drop {mid} into one side of the leaf while it is damp, so the colours meet softly in the middle.',
    'Pull out the veins with a clean, damp brush, and darken one edge with {shadow}.',
    'Add the midrib, the stem and a soft shadow underneath to lift the leaf off the page.',
  ],
  flowers: [
    'Draw the flower heads as simple shapes first, then the stems flowing down to one point.',
    'Paint the petals with a light, juicy wash of {accent} or {base}, leaving a little white on the edges that catch the light.',
    'Paint the stems and leaves in {mid}, then add the second colour into the petals while damp.',
    'Darken the centres, the folds of the petals and the shadow under the bunch with {shadow}.',
    'Finish with stamens, tiny buds and dots. Stop before it gets busy.',
  ],
  critter: [
    'Sketch the body as one big round shape and the head as a smaller circle. Add ears, tail and where the eyes go.',
    'Paint the whole body in one light wash of the main colour, leaving the chest or belly as bare paper.',
    'While it is damp, drop in a second colour on the back and the ears, and paint the ground or perch.',
    'Add the shadow side of the body and a soft shadow underneath with {shadow}, so it sits on the ground.',
    'Paint the eyes, nose and small marks with a fine brush. One tiny white highlight in each eye brings it to life.',
  ],
  house: [
    'Draw the walls as a simple box, the roof as a triangle, and the window and door. Use a ruler if you like, then wobble it.',
    'Paint the sky and the walls with light washes, going carefully around the window so it stays bright.',
    'Paint the roof in {accent} or {mid} and the ground around the house.',
    'Shade the side wall, the door and the eaves with {shadow}. Light coming from one side makes it look solid.',
    'Add a warm glow around the window, a curl of smoke and a few plants or trees.',
  ],
  cup: [
    'Draw the object with its ellipses: the opening is an oval, never a straight line. Mark the table line.',
    'Paint the object with a light wash of {base}, leaving a narrow highlight strip as bare paper.',
    'Drop {mid} into the shaded side while damp, and paint the drink, pattern or flame.',
    'Paint the dark side, the inside of the rim and the cast shadow on the table with {shadow}.',
    'Add steam, a pattern band or a crisp highlight. Lift the steam out with a damp brush for softness.',
  ],
  blobs: [
    'Plan where the biggest shapes go. Overlap a few so the colours get a chance to mix.',
    'Wet the paper in patches and drop in {base} and {accent}, letting them spread on their own.',
    'Add the remaining shapes in {mid} while some of the first ones are still damp, so a few edges bleed.',
    'Once dry, glaze a darker shape or two with {shadow} over the overlaps.',
    'Doodle lines, dots and loops with a pen. Keep them loose and let them wander off the colour.',
  ],
  bands: [
    'Lightly mark the bands, the arc or the grid with pencil, very faintly.',
    'Paint the first shapes with {base}, keeping the wash wet and moving the bead of water along.',
    'Add {mid} and {accent} next, touching the wet edges so the colours blend.',
    'Deepen the last shapes with {shadow} for contrast.',
    'Finish with one fine ink line or a few white clouds. One small detail is enough.',
  ],
};

/** Drawings that need different words from the rest of their group, by "archetype/variant" and stage (0–4). */
export const VARIANT_TEXT: Record<string, Partial<Record<0 | 1 | 2 | 3 | 4, string>>> = {
  'house/lighthouse': {
    0: 'Draw a tall, slightly tapering tower, the lamp room on top, the rocks at its foot and a level horizon.',
    1: 'Grade the sky with {base}, then leave the tower and the beam of light as bare paper.',
    2: 'Paint the stripes in {accent} and the sea in {mid}, keeping a little white where the waves break.',
    3: 'Paint the rocks and the shaded side of the tower with {shadow}. Dark rocks make the white tower glow.',
  },
  'house/mushroom': {
    0: 'Draw a fat stem with a round door and window, and a big domed cap on top like a roof.',
    1: 'Wash the stem very pale with {base}, going around the window so it stays bright.',
    2: 'Paint the cap in {accent}, stronger on one side, and the grass around the base in {mid}.',
  },
  'cup/candle': {
    0: 'Draw the candle as a cylinder with an oval top, and the flame as a small teardrop above the wick.',
    1: 'Wet around the flame and drop in a soft halo of {accent} and {base}, letting it fade outwards.',
    2: 'Paint the flame with {accent}, leaving its core as bare paper, and darken the background away from the light.',
  },
  'cup/lantern': {
    0: 'Draw the string, a round lantern shape, and the small caps at the top and bottom.',
    1: 'Paint the lantern with a warm wash of {accent}, then soften a glow around it.',
  },
  'cup/plant': {
    0: 'Draw the pot as a tapering shape with a thick rim, and the rosette as pointed leaves radiating from the centre.',
    1: 'Paint the pot in {accent} and the outer leaves with a fresh wash of {mid}.',
    2: 'Paint the inner leaves with {base} so the rosette looks layered.',
  },
  'cup/books': {
    0: 'Draw three books stacked slightly askew, with a small mug on top. Keep the ellipse of the mug rim oval.',
    1: 'Paint the top book and the mug with light washes, leaving the page edges as bare paper.',
    2: 'Paint the other two books in {accent} and {mid}, and leave thin white lines for the pages.',
  },
  'critter/bee': {
    0: 'Draw an oval body, two wings above it and a simple five-petal flower nearby.',
    1: 'Paint the body with {base}, leaving a small highlight on the back.',
    3: 'Paint the stripes with {shadow} while the yellow is fully dry, so they stay crisp.',
  },
  'critter/hedgehog': {
    0: 'Draw a half-dome body and a pointed face on one side. Mark the nose and the eye.',
    3: 'Flick the spines with {shadow}, starting inside the body and lifting the brush as you flick outwards.',
  },
  'critter/frog': {
    0: 'Draw a wide, round body with two eye bumps on top, sitting on a flat lily pad.',
    2: 'Paint the lily pad and a paler belly while the body is still damp.',
  },
  'berries/apple': {
    0: 'Draw one round fruit with a small dip at the top for the stem, and a leaf. Mark a highlight.',
    1: 'Paint the whole fruit with {base}, going around the highlight.',
    2: 'While it is damp, drop {accent} into one side and let it blend into a rounded form. Paint the leaf with {mid}.',
  },
  'berries/pear': {
    0: 'Draw a pear as a small circle on top of a bigger one, joined by soft curves, with a stem and a leaf.',
    1: 'Paint the whole pear with {base}, going around a small highlight.',
    2: 'While it is damp, drop {accent} into the lower half so it blends softly. Paint the leaf with {mid}.',
  },
};
