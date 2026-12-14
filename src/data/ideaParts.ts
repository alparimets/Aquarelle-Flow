import type { HarmonyId } from './harmonyTemplates';
import type { CategoryId } from './ideas';

/** Building blocks that combine into thousands of distinct painting ideas. */

export interface Subject {
  id: string;
  category: CategoryId;
  /** Short noun phrase used in titles, e.g. "Sleepy Fox". */
  name: string;
  hook: string;
  prompt: string;
  tip: string;
  tags: readonly string[];
  /** Drawing used for the step illustrations, as "archetype/variant". */
  art: string;
  harmonies: readonly HarmonyId[];
  difficulty: 1 | 2 | 3;
  /** Moods that make sense for this subject; all moods when absent. */
  moods?: readonly string[];
}

type SubjectRow = [
  id: string,
  name: string,
  hook: string,
  prompt: string,
  tip: string,
  tags: string,
  art: string,
  harmonies: string,
  difficulty: 1 | 2 | 3,
];

/** Subjects that only make sense in some light or season (no penguins on a summer afternoon). */
const SUBJECT_MOODS: Record<string, readonly string[]> = {
  'snow-cabin': ['snowy-hush', 'moonlit', 'lamplight', 'misty-morning', 'stormy'],
  penguin: ['snowy-hush', 'moonlit', 'misty-morning', 'stormy', 'dreamy-pastel', 'golden-hour'],
  aurora: ['snowy-hush', 'moonlit', 'dreamy-pastel', 'stormy'],
  'moon-hills': ['moonlit', 'snowy-hush', 'misty-morning', 'dreamy-pastel', 'autumn-glow', 'stormy'],
  candle: ['lamplight', 'moonlit', 'autumn-glow', 'snowy-hush', 'dreamy-pastel', 'rainy-day'],
  lantern: ['lamplight', 'moonlit', 'autumn-glow', 'dreamy-pastel', 'rainy-day', 'snowy-hush'],
  'cherry-blossom': ['spring-bloom', 'misty-morning', 'golden-hour', 'dreamy-pastel', 'rainy-day', 'moonlit'],
};

function subjects(category: CategoryId, rows: SubjectRow[]): Subject[] {
  return rows.map(([id, name, hook, prompt, tip, tags, art, harmonies, difficulty]) => ({
    moods: SUBJECT_MOODS[id],
    id,
    category,
    name,
    hook,
    prompt,
    tip,
    tags: tags.split(' '),
    art,
    harmonies: harmonies.split(' ') as HarmonyId[],
    difficulty,
  }));
}

export const SUBJECTS: readonly Subject[] = [
  ...subjects('botanicals', [
    ['red-currants', 'Red Currant Sprig', 'Tiny glowing jewels on a thread.',
      'Hang a single sprig of currants from the top of the page with two leaves. Paint each berry as one round drop and leave a white highlight in every one.',
      'Add a dark dot opposite each highlight so the berries look round.', 'berries botanical', 'berries/currant', 'earthy_botanical analogous_accent', 1],
    ['blackberries', 'Blackberry Bramble', 'Ripe, inky and a little bit thorny.',
      'Paint a curving bramble stem with three blackberries at different stages: one green, one red, one deep purple-black. Build each berry from small overlapping dots.',
      'Lift a tiny highlight from each dark drupelet with a damp brush.', 'berries botanical autumn', 'berries/blackberry', 'earthy_botanical split_primary_triad', 2],
    ['rowan', 'Rowan Berry Cluster', 'Bright clusters for the birds.',
      'Paint a heavy cluster of round orange-red berries hanging from a twig, with a fan of narrow, toothed leaves behind it.',
      'Dot a tiny dark star at the end of each berry.', 'berries botanical autumn', 'berries/rowan', 'analogous_accent earthy_botanical', 2],
    ['blueberries', 'Wild Blueberries', 'Dusty blue, picked by the handful.',
      'Scatter a small handful of blueberries with two leaves. Let a soft violet bloom into the blue while each berry is still wet.',
      'Leave a pale, dusty ring on each berry and add a small star-shaped crown.', 'berries botanical summer', 'berries/blueberry', 'analogous_accent split_primary_triad', 1],
    ['windfall-apple', 'Windfall Apple', 'One round fruit, lots of glow.',
      'Paint one apple sitting on the page with a short stem and a leaf. Drop warm and cool colour into the wet shape so it blends into a rounded form.',
      'Add a crisp cast shadow under the apple to sit it on the table.', 'berries botanical food autumn', 'berries/apple', 'split_primary_triad analogous_accent', 1],
    ['pear', 'Pear on a Linen Cloth', 'A soft shape with a sunny side.',
      'Paint a single pear with its stem tilted, letting yellow on the lit side melt into green and rust on the shadow side.',
      'A few freckles on the skin make it feel real.', 'berries botanical food', 'berries/pear', 'earthy_botanical split_primary_triad', 1],
    ['fly-agaric', 'Fly Agaric Toadstools', 'Red caps, white spots, a fairytale.',
      'Paint two toadstools, one tall and one small, with domed red caps and pale stems standing in a little patch of moss.',
      'Keep the spots as bare paper, or add them at the end with white gouache.', 'fungi botanical autumn', 'mushroom/toadstool', 'split_primary_triad earthy_botanical', 1],
    ['chanterelles', 'Golden Chanterelles', 'Forest gold in a little cluster.',
      'Paint three trumpet-shaped chanterelles leaning together, with wavy rims and soft gills running down the stems.',
      'Add a dry pine needle or two across the front.', 'fungi botanical autumn golden', 'mushroom/chanterelle', 'earthy_botanical analogous_accent', 2],
    ['brown-caps', 'Little Brown Mushrooms', 'Quiet forest-floor friends.',
      'Paint a family of small brown mushrooms of different heights, caps tilted in different directions, popping out of fallen leaves.',
      'Use a fine liner for the gills under one cap.', 'fungi botanical misty', 'mushroom/brown', 'complementary_duo earthy_botanical', 1],
    ['moss', 'Moss Cushion', 'A whole forest in a hand-sized mound.',
      'Paint a soft dome of moss with tiny upright stalks. Drop several greens into the wet shape and let them mingle.',
      'Stipple the top edge with the tip of a nearly dry brush.', 'foliage botanical misty', 'mushroom/moss', 'earthy_botanical analogous_accent', 1],
    ['beech-leaf', 'Single Beech Leaf', 'One leaf, studied closely.',
      'Paint one large leaf at an angle, wet-in-wet, letting two colours meet in the middle. Pull the veins out with a damp brush once it has dulled.',
      'Add a slightly curled-up edge with a darker line.', 'foliage botanical autumn', 'leaf/oval', 'analogous_accent earthy_botanical', 1],
    ['ginkgo', 'Ginkgo Leaf Fan', 'Golden, graceful and very old.',
      'Paint three fan-shaped ginkgo leaves with long stems, fanned out at different angles. Let the colour pool at the outer edge.',
      'Draw fine lines radiating from the stem with a rigger brush.', 'foliage botanical autumn golden', 'leaf/fan', 'analogous_accent earthy_botanical', 1],
    ['fern', 'Fern Frond', 'One stroke, repeated, makes a fern.',
      'Paint a curving fern frond with pairs of leaflets that get smaller towards the tip. Press and lift the brush for each leaflet.',
      'Make one leaflet catch the light by leaving it paler.', 'foliage botanical misty', 'leaf/fern', 'earthy_botanical complementary_duo', 2],
    ['eucalyptus', 'Eucalyptus Sprig', 'Round, silvery leaves on a long stem.',
      'Paint a long, gently curving stem with pairs of round leaves. Mix a soft blue-green and vary the strength from leaf to leaf.',
      'Paint a few leaves overlapping so the darker one sits behind.', 'foliage botanical calm', 'leaf/sprig', 'analogous_accent earthy_botanical', 1],
    ['poppy', 'Single Red Poppy', 'Crumpled silk petals and a dark heart.',
      'Paint one large poppy facing you with four loose petals, a dark centre and a slim curving stem. Let the petal edges stay loose and wrinkled.',
      'Dot dark stamens around the centre while the petals are still damp.', 'floral botanical summer', 'flowers/poppy', 'split_primary_triad analogous_accent', 2],
    ['tulips', 'Tulips in a Jar', 'Spring in a glass of water.',
      'Paint three tulips in a simple glass jar, one bent over the rim. Keep the jar as a few transparent strokes with the stems visible through it.',
      'Add a reflection line on the jar with white gouache.', 'floral botanical spring', 'flowers/jar', 'split_primary_triad earthy_botanical', 2],
    ['wildflower-posy', 'Wildflower Posy', 'A loose little handful from a walk.',
      'Paint a small posy of mixed wildflowers tied with a ribbon: round blooms, tiny dots and a few long grasses.',
      'Let a couple of stems stray outside the bunch.', 'floral botanical spring', 'flowers/posy', 'earthy_botanical split_primary_triad', 1],
    ['daisies', 'Daisy Cluster', 'White petals painted with shadows.',
      'Paint three daisies by painting only the shadows between and under the white petals, then add sunny centres.',
      'Paint the centres last with a dot of darker colour on one side.', 'floral botanical summer', 'flowers/daisy', 'earthy_botanical analogous_accent', 2],
    ['cherry-blossom', 'Cherry Blossom Twig', 'A pink cloud on a dark branch.',
      'Paint a dark, angular twig first, then press soft pink five-petal blossoms along it, some open and some still buds.',
      'Touch a deeper pink into the centre of each blossom while it is wet.', 'floral botanical spring', 'flowers/blossom', 'analogous_accent split_primary_triad', 1],
  ]),
  ...subjects('critters', [
    ['fox', 'Sleepy Fox', 'Curled up, nose tucked in the tail.',
      'Paint a fox curled into a round shape with a big fluffy tail wrapped around. Keep the chest and tail tip pale.',
      'Add tiny dark lashes for the closed eyes.', 'fur autumn', 'critter/fox', 'complementary_duo split_primary_triad', 2],
    ['cat', 'Loaf Cat', 'Paws tucked in, perfectly round.',
      'Paint a cat sitting as a round "loaf" with pointed ears and a curled tail. Let the colour stay lighter on the back where light hits.',
      'Add a few whiskers with a white gel pen.', 'fur cozy', 'critter/cat', 'complementary_duo analogous_accent', 1],
    ['bunny', 'Snoozing Bunny', 'Soft ears, softer edges.',
      'Paint a round bunny with long ears laid back, sitting in a patch of grass. Keep the edges soft by painting into damp paper.',
      'Paint a little pink inside the ears.', 'fur spring', 'critter/bunny', 'complementary_duo analogous_accent', 1],
    ['mouse', 'Field Mouse', 'Tiny, round and very curious.',
      'Paint a small round mouse with big round ears and a long curling tail, sitting up next to a seed head.',
      'A single bright highlight in the eye brings it to life.', 'fur autumn botanical', 'critter/mouse', 'complementary_duo earthy_botanical', 1],
    ['bear-cub', 'Bear Cub', 'Round as a dumpling.',
      'Paint a chubby bear cub sitting with its feet out, small round ears and a pale muzzle.',
      'Add a soft shadow under it so it sits on the ground.', 'fur cozy', 'critter/bear', 'complementary_duo split_primary_triad', 1],
    ['robin', 'Little Robin', 'A round bird with a bright chest.',
      'Paint a round robin perched on a twig, with an orange-red breast that fades into a soft brown back.',
      'A tiny white ring around the eye makes it pop.', 'feathers winter', 'critter/robin', 'split_primary_triad complementary_duo', 1],
    ['owl', 'Owl on a Branch', 'Big eyes, quiet wings.',
      'Paint a round owl sitting on a branch with ear tufts, big eyes and soft wing shapes. Build the feathers with small curved strokes.',
      'Leave white rings around the eyes.', 'feathers night', 'critter/owl', 'complementary_duo split_primary_triad', 2],
    ['frog', 'Rainy Day Frog', 'Wet, green and delighted about it.',
      'Paint a round little frog sitting on a lily pad with big eyes on top of its head. Let a few raindrops fall around it.',
      'Add a white highlight on each eye.', 'water foliage', 'critter/frog', 'earthy_botanical analogous_accent', 1],
    ['hedgehog', 'Hedgehog in the Leaves', 'Prickly outside, soft inside.',
      'Paint a hedgehog with a pale face and a rounded back of quick, flicked strokes for the spines, walking through autumn leaves.',
      'Add a shiny black dot for the nose.', 'fur autumn', 'critter/hedgehog', 'complementary_duo earthy_botanical', 2],
    ['bumblebee', 'Chubby Bumblebee', 'Fuzzy stripes on a summer breeze.',
      'Paint a round bumblebee with yellow and dark stripes and two small translucent wings, flying past a flower.',
      'Paint the wings as pale grey washes with a fine outline.', 'summer floral', 'critter/bee', 'split_primary_triad analogous_accent', 1],
    ['duckling', 'Duckling', 'A puff of yellow fluff.',
      'Paint a fluffy round duckling with a small orange bill, standing at the edge of a puddle.',
      'Soften the outline everywhere except the bill.', 'feathers spring water', 'critter/duck', 'split_primary_triad analogous_accent', 1],
    ['sheep', 'Woolly Sheep', 'A cloud with legs.',
      'Paint a sheep as a soft, lumpy cloud of wool with a dark face and thin legs, standing in a green field.',
      'Leave most of the wool as bare paper and paint only its shadows.', 'fur spring calm', 'critter/sheep', 'complementary_duo earthy_botanical', 1],
    ['penguin', 'Little Penguin', 'Tuxedo, waddle, snow.',
      'Paint a round penguin standing on snow, with a dark back, a white front and small flippers held out.',
      'A soft blue shadow on the snow makes the white front glow.', 'snow winter', 'critter/penguin', 'complementary_duo split_primary_triad', 1],
  ]),
  ...subjects('miniature', [
    ['cottage', 'Tiny Cottage', 'A little house with a glowing window.',
      'Paint a small cottage with a steep roof, one lit window, a door and a chimney with a curl of smoke.',
      'Keep the lit window as bare paper with a warm wash only at the edges.', 'cozy wood', 'house/cottage', 'split_primary_triad complementary_duo', 2],
    ['snow-cabin', 'Log Cabin', 'Snow on the roof, smoke from the chimney.',
      'Paint a wooden cabin with a thick blanket of snow on the roof and a lit window, surrounded by a few small pines.',
      'Spatter a little white gouache for falling snow.', 'snow winter cozy', 'house/cabin', 'complementary_duo split_primary_triad', 2],
    ['mushroom-house', 'Mushroom House', 'Where the forest gnomes live.',
      'Paint a big mushroom with a tiny round door and window in its stem and a spotted cap for a roof.',
      'Add a small path of stepping stones leading to the door.', 'fungi cozy botanical', 'house/mushroom', 'split_primary_triad earthy_botanical', 1],
    ['lighthouse', 'Little Lighthouse', 'Stripes, rocks and a beam of light.',
      'Paint a striped lighthouse on a rocky point with a small lamp room on top and a few waves at its base.',
      'Leave a pale beam of light as unpainted paper.', 'sea stone', 'house/lighthouse', 'complementary_duo split_primary_triad', 2],
    ['beach-hut', 'Beach Hut', 'Bright paint and sea air.',
      'Paint a small striped beach hut with a pointed roof on the sand, with the sea as a soft band behind it.',
      'Add a tiny flag on the roof.', 'sea summer', 'house/hut', 'split_primary_triad analogous_accent', 1],
    ['teacup', 'Teacup and Saucer', 'A quiet pause in a cup.',
      'Paint a teacup on its saucer seen slightly from above, with an oval of tea inside and a soft curl of steam.',
      'Add a thin pattern band around the cup with a fine brush.', 'ceramic cozy', 'cup/teacup', 'analogous_accent split_primary_triad', 2],
    ['mug', 'Steaming Mug', 'Something warm between your hands.',
      'Paint a chunky mug with a big handle and wavy steam rising out of it. Let the glaze colour pool at the bottom edge.',
      'Paint the steam by lifting colour from a damp background.', 'ceramic cozy', 'cup/mug', 'split_primary_triad complementary_duo', 1],
    ['candle', 'Candle Glow', 'One small flame, a lot of warmth.',
      'Paint a pillar candle with a single flame and a soft halo of warm light around it, fading into darker surroundings.',
      'Leave the brightest part of the flame as bare paper.', 'glow cozy', 'cup/candle', 'complementary_duo split_primary_triad', 2],
    ['teapot', 'Round Teapot', 'Plump, shiny and ready to pour.',
      'Paint a plump teapot with a curved spout and a round lid. Keep one bright window-shaped highlight on its belly.',
      'Paint the shadow side with a cool colour to make it round.', 'ceramic cozy', 'cup/teapot', 'analogous_accent split_primary_triad', 2],
    ['lantern', 'Paper Lantern', 'A soft glow on a string.',
      'Paint a round paper lantern hanging from a string, glowing warm in the middle and cooler at the edges.',
      'Add the ribs of the lantern with fine curved lines.', 'glow night', 'cup/lantern', 'analogous_accent complementary_duo', 1],
    ['succulent', 'Potted Succulent', 'A little rosette in a terracotta pot.',
      'Paint a small terracotta pot with a plump succulent rosette, its fleshy leaves tipped with pink.',
      'Paint a darker rim on the pot to show its thickness.', 'botanical ceramic', 'cup/plant', 'earthy_botanical analogous_accent', 1],
  ]),
  ...subjects('landscapes', [
    ['peaks', 'Mountain Range', 'Three layers of mountains, near and far.',
      'Paint three overlapping mountain ranges, palest and bluest at the back and darkest at the front, under a soft sky.',
      'Lift a few streaks of mist between the ranges with a damp brush.', 'sky stone', 'mountains/peaks', 'complementary_duo analogous_accent', 1],
    ['pine-ridge', 'Pine Ridge', 'A row of dark pines against a pale sky.',
      'Paint a soft graded sky, then a low hill topped by a row of quick zig-zag pine trees in different heights.',
      'Make the trees at the back paler and smaller.', 'foliage sky', 'mountains/pines', 'complementary_duo earthy_botanical', 1],
    ['rolling-hills', 'Rolling Hills', 'Soft curves all the way to the horizon.',
      'Paint four or five rolling hills that overlap, each one a little warmer and darker as it comes forward.',
      'Dot a tiny white farmhouse on one hill.', 'foliage calm', 'mountains/hills', 'analogous_accent earthy_botanical', 1],
    ['dunes', 'Desert Dunes', 'Sharp ridges, warm sand, cool shadows.',
      'Paint sweeping sand dunes with one crisp ridge line each, a warm sunlit side and a cool shadow side.',
      'Add a tiny line of footprints over one dune.', 'earth sunny', 'mountains/dunes', 'complementary_duo split_primary_triad', 1],
    ['lake', 'Still Lake Reflection', 'The sky, painted twice.',
      'Paint a far shoreline of hills and mirror it upside-down in a calm lake, with the reflection a little softer and darker.',
      'Lift a few thin horizontal lines across the reflection for ripples.', 'water sky', 'lake/calm', 'complementary_duo analogous_accent', 1],
    ['island', 'Distant Island', 'A small shape far out on the water.',
      'Paint a wide band of water and a small low island with a few trees near the horizon, with a big sky above.',
      'Keep a thin line of light where the water meets the horizon.', 'water sky sea', 'lake/island', 'complementary_duo analogous_accent', 1],
    ['lonely-tree', 'Lonely Tree', 'One tree, one hill, a lot of sky.',
      'Paint a single round-topped tree on a gentle hill with a long shadow stretching across the grass.',
      'Leave a few sky holes through the tree canopy.', 'foliage calm', 'tree/round', 'earthy_botanical complementary_duo', 1],
    ['birches', 'Birch Grove', 'White trunks, dark marks, golden leaves.',
      'Paint a few slim birch trunks by painting the background around them, then add dark horizontal marks with the edge of a card.',
      'Flick in a few fallen leaves at the base.', 'foliage botanical autumn', 'tree/birch', 'earthy_botanical analogous_accent', 2],
    ['meadow', 'Wildflower Meadow', 'Dots of colour in tall grass.',
      'Paint a soft band of distant trees, then a wide meadow with dots of flower colour getting bigger as they come forward.',
      'Flick up a few grass blades at the very front with a rigger.', 'floral foliage summer', 'meadow/flowers', 'earthy_botanical split_primary_triad', 1],
    ['lavender', 'Lavender Rows', 'Stripes of purple leading to the horizon.',
      'Paint rows of lavender that converge towards a point on the horizon, with a small tree or farmhouse in the distance.',
      'Dab the front row with separate little strokes for texture.', 'floral summer', 'meadow/rows', 'analogous_accent split_primary_triad', 2],
    ['wheat-field', 'Golden Field', 'Wind moving through tall grass.',
      'Paint a field of golden grass under a big sky, with darker strokes in the foreground bending one way in the wind.',
      'Scratch a few light grass lines into the damp paint with a fingernail.', 'golden earth summer', 'meadow/field', 'complementary_duo earthy_botanical', 1],
    ['cliffs', 'Seaside Cliffs', 'Rock, sea spray and sky.',
      'Paint a dark headland of cliffs on one side and the sea stretching away, with white foam where the waves hit the rocks.',
      'Spatter a little white for spray.', 'sea stone', 'sea/cliff', 'complementary_duo analogous_accent', 2],
    ['waves', 'Rolling Waves', 'Movement painted in blue and white.',
      'Paint a few rolling waves with curling tops, leaving the foam as bare paper and darkening the hollow under each crest.',
      'Keep the darkest blue right under the brightest foam.', 'sea water', 'sea/waves', 'analogous_accent complementary_duo', 2],
    ['moon-hills', 'Moon Over the Hills', 'Quiet hills under a bright moon.',
      'Paint a deep sky around a round moon left as bare paper, with layered hills below catching a little moonlight.',
      'Add a few stars with the tip of a white gel pen.', 'night sky', 'night/moon', 'complementary_duo split_primary_triad', 1],
    ['aurora', 'Northern Lights', 'Ribbons of light in a dark sky.',
      'Wet the sky and drop in soft ribbons of green and violet, then paint a dark row of pines along the bottom.',
      'Spatter tiny white stars over the darkest parts of the sky.', 'night sky snow', 'night/aurora', 'analogous_accent complementary_duo', 2],
  ]),
  ...subjects('abstracts', [
    ['blobs', 'Wet Blobs and Doodles', 'Let water decide, then add lines.',
      'Paint five or six round blobs wet-in-wet and let some of them touch and bleed. Once dry, doodle lines, dots and loops over them.',
      'Use one pen for all the doodles so they feel like a set.', 'abstract dreamy', 'blobs/blobs', 'analogous_accent split_primary_triad', 1],
    ['drops', 'Colour Drops', 'Little bubbles that glow where they meet.',
      'Paint overlapping round drops in different colours, letting the overlaps mix. Leave a white highlight in each one.',
      'Drop a pinch of salt into one wet drop for texture.', 'abstract pastel', 'blobs/drops', 'split_primary_triad analogous_accent', 1],
    ['confetti', 'Confetti Splatter', 'Flick, tap and celebrate.',
      'Load a brush and tap it over the page for splatter, then add a few larger wet dots and let them bleed.',
      'Outline a few dots with thin ink circles.', 'abstract bold', 'blobs/confetti', 'split_primary_triad analogous_accent', 1],
    ['ripples', 'Ripple Rings', 'Circles inside circles.',
      'Paint a set of concentric rings, each a different strength of the same colours, letting the rings touch and blur in places.',
      'Add one ring in your accent colour, off-centre.', 'abstract calm water', 'blobs/rings', 'analogous_accent complementary_duo', 1],
    ['bands', 'Gradient Bands', 'Stripes that slowly change colour.',
      'Paint five horizontal bands, each blending into the next while still wet, from light at the top to deep at the bottom.',
      'Draw one thin, wobbly ink line along the boundary between two bands.', 'abstract sky', 'bands/stripes', 'analogous_accent complementary_duo', 1],
    ['arc', 'Rainbow Arc', 'One big curve, lots of colour.',
      'Paint a wide arc in one go, changing colour as you travel along it so each colour blends into the next.',
      'Dot tiny clouds at each end with white gouache.', 'abstract dreamy', 'bands/arc', 'split_primary_triad analogous_accent', 1],
    ['swatch-grid', 'Mood Swatch Grid', 'Four squares, four feelings.',
      'Paint a 2×2 grid of squares, each one a different mix from the palette, and give each square a one-word mood.',
      'Write the words in small pencil under each square.', 'abstract pastel', 'bands/grid', 'split_primary_triad analogous_accent', 1],
  ]),
];

export interface Mood {
  id: string;
  label: string;
  /** How the mood changes the title, e.g. "{S} in Morning Mist". */
  title: string;
  prompt: string;
  tags: readonly string[];
}

export const MOODS: readonly Mood[] = [
  { id: 'misty-morning', label: 'Misty morning', title: '{S} in Morning Mist', tags: ['misty', 'calm'],
    prompt: 'Let the background dissolve into soft, wet-in-wet mist and keep every edge at the back lost and blurry.' },
  { id: 'golden-hour', label: 'Golden hour', title: '{S} at Golden Hour', tags: ['golden', 'sunny'],
    prompt: 'The light comes in low and warm from one side: a glowing edge on the lit side and long, cool shadows on the other.' },
  { id: 'rainy-day', label: 'Rainy day', title: '{S} on a Rainy Day', tags: ['misty', 'stormy', 'water'],
    prompt: 'Paint a grey, wet-in-wet sky, then drag a nearly dry brush downwards for rain and add a puddle reflection or two.' },
  { id: 'snowy-hush', label: 'Snowy hush', title: 'Snowy {S}', tags: ['winter', 'snow'],
    prompt: 'Save the white of the paper for snow, and paint the shadows in the snow blue-violet rather than grey.' },
  { id: 'autumn-glow', label: 'Autumn glow', title: 'Autumn {S}', tags: ['autumn', 'cozy'],
    prompt: 'Warm everything up with rust, ochre and berry colours, and let a few falling leaves drift through.' },
  { id: 'spring-bloom', label: 'Spring bloom', title: '{S} in Spring', tags: ['spring', 'pastel'],
    prompt: 'Keep the colours fresh and clean: fewer layers, more paper showing through, and a few tiny buds or blossoms.' },
  { id: 'moonlit', label: 'Moonlit night', title: '{S} by Moonlight', tags: ['night', 'dreamy'],
    prompt: 'Work from deep blue darks, and keep a pale moon or a few moonlit edges as bare paper.' },
  { id: 'summer-afternoon', label: 'Summer afternoon', title: '{S} on a Summer Afternoon', tags: ['summer', 'sunny', 'bold'],
    prompt: 'Go for strong contrast: bright sunlit tops, crisp dark shadows and saturated colour.' },
  { id: 'dreamy-pastel', label: 'Dreamy pastel', title: 'Dreamy Pastel {S}', tags: ['dreamy', 'pastel', 'calm'],
    prompt: 'Use only pale washes, then one stronger accent exactly where you want the eye to land.' },
  { id: 'stormy', label: 'Stormy sky', title: '{S} Under a Stormy Sky', tags: ['stormy', 'misty'],
    prompt: 'Drop dark, granulating colour into a wet sky and let it bloom, keeping the subject lit against it.' },
  { id: 'lamplight', label: 'Cosy lamplight', title: '{S} in Lamplight', tags: ['cozy', 'glow', 'night'],
    prompt: 'Imagine one warm light source; everything near it glows and everything else falls into soft, cool shadow.' },
];

export interface Twist {
  id: string;
  title: string;
  text: string;
  /** Extra minutes this challenge usually adds (negative means it speeds you up). */
  minutes: number;
}

export const TWISTS: readonly Twist[] = [
  { id: 'palette-only', title: 'Palette only', minutes: 0,
    text: 'Use only the pigments in this palette: mix every other colour you need from them.' },
  { id: 'timer-20', title: '20-minute timer', minutes: -10,
    text: 'Set a timer for 20 minutes and stop when it rings. Loose and unfinished is the goal.' },
  { id: 'no-pencil', title: 'No pencil', minutes: -5,
    text: 'Skip the sketch: start straight away with shapes of colour and add lines only at the very end.' },
  { id: 'big-brush', title: 'Biggest brush only', minutes: -5,
    text: 'Paint everything with your largest round brush, using just the tip for the small details.' },
  { id: 'negative', title: 'Negative painting', minutes: 10,
    text: 'Pick one shape and paint the space around it instead of the shape itself.' },
  { id: 'salt', title: 'Salt texture', minutes: 0,
    text: 'Sprinkle a pinch of salt into one wet wash and let it dry completely before brushing it off.' },
  { id: 'wet-only', title: 'Wet-in-wet only', minutes: 0,
    text: 'Keep every layer wet so colours blend on the paper. No hard edges until the final details.' },
  { id: 'two-values', title: 'Two values', minutes: -5,
    text: 'Plan just one light and one dark. Squint at your painting to check before adding any detail.' },
  { id: 'ink-wash', title: 'Ink and wash', minutes: 5,
    text: 'Once it is dry, add loose ink lines that wander slightly off the colour shapes.' },
  { id: 'glazes', title: 'Three glazes', minutes: 15,
    text: 'Build the shadows in three thin glazes, letting each one dry completely before the next.' },
  { id: 'thumbnails', title: 'Thumbnails first', minutes: 10,
    text: 'Paint three tiny 5 cm thumbnails with different layouts, then paint the one you like best.' },
  { id: 'lost-found', title: 'Lost and found edges', minutes: 0,
    text: 'Soften every edge with a damp brush, except the edges at your focal point.' },
  { id: 'other-hand', title: 'Other hand', minutes: 0,
    text: 'Paint it with your non-dominant hand and enjoy the wobbly charm.' },
  { id: 'granulation', title: 'Let it settle', minutes: 0,
    text: 'Use a granulating mix in the shadows and leave it completely alone while it dries.' },
  { id: 'white-highlights', title: 'White highlights', minutes: 5,
    text: 'Finish with a few highlights in white gouache or white gel pen, and stop at five.' },
];

export interface Format {
  id: string;
  label: string;
  categories?: readonly CategoryId[];
}

export const FORMATS: readonly Format[] = [
  { id: 'a5', label: 'A5 Study Sheet' },
  { id: 'a6', label: 'A6 Sketchbook Page' },
  { id: 'postcard', label: 'Postcard' },
  { id: 'circle', label: 'Circle Vignette' },
  { id: 'square', label: 'Square Tile' },
  { id: 'atc', label: 'Artist Trading Card' },
  { id: 'panorama', label: 'Panorama Strip', categories: ['landscapes', 'abstracts'] },
  { id: 'bookmark', label: 'Bookmark Strip', categories: ['botanicals', 'abstracts'] },
];

export const SUBJECTS_BY_ID: ReadonlyMap<string, Subject> = new Map(SUBJECTS.map((s) => [s.id, s]));
export const MOODS_BY_ID: ReadonlyMap<string, Mood> = new Map(MOODS.map((m) => [m.id, m]));
export const TWISTS_BY_ID: ReadonlyMap<string, Twist> = new Map(TWISTS.map((t) => [t.id, t]));
export const FORMATS_BY_ID: ReadonlyMap<string, Format> = new Map(FORMATS.map((f) => [f.id, f]));
