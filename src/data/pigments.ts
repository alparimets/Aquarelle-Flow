export type PigmentFamily = 'yellow' | 'red' | 'violet' | 'blue' | 'green' | 'earth';
export type Temperature = 'warm' | 'cool' | 'neutral';
export type Transparency = 'T' | 'ST' | 'SO' | 'O';
export type Granulation = 'none' | 'low' | 'medium' | 'high';
export type Staining = 'low' | 'medium' | 'high';

export interface Pigment {
  /** Unique slug, e.g. "pb29-french-ultramarine". */
  id: string;
  /** Colour Index code, e.g. "PB29". */
  ci: string;
  name: string;
  family: PigmentFamily;
  temperature: Temperature;
  transparency: Transparency;
  granulation: Granulation;
  staining: Staining;
  /** Concentrated pigment straight from the pan. */
  masstoneHex: string;
  /** The same pigment thinned to a pale wash. */
  undertoneHex: string;
  /** Linear-light RGB of the masstone (0–1), precomputed for subtractive mixing. */
  linearRgb: readonly [number, number, number];
  /** Tags matched against an idea's mood and subject. */
  moods: readonly string[];
  substitutes: readonly string[];
  behaviorNote: string;
}

type Row = [
  id: string,
  ci: string,
  name: string,
  family: PigmentFamily,
  temperature: Temperature,
  transparency: Transparency,
  granulation: Granulation,
  staining: Staining,
  masstoneHex: string,
  undertoneHex: string,
  moods: string,
  substitutes: string,
  behaviorNote: string,
];

const ROWS: Row[] = [
  // Yellows
  ['py3-hansa-yellow-light', 'PY3', 'Hansa Yellow Light', 'yellow', 'cool', 'T', 'none', 'medium', '#F2DC1F', '#FBF3A0',
    'sunny spring botanical foliage floral pastel abstract glow', 'py97-hansa-yellow-medium py35-cadmium-yellow',
    'A clean lemon that leans green, so it makes bright spring greens with cool blues.'],
  ['py97-hansa-yellow-medium', 'PY97', 'Hansa Yellow Medium', 'yellow', 'neutral', 'T', 'none', 'medium', '#F5C42A', '#FCE6A0',
    'sunny summer floral glow abstract food', 'py3-hansa-yellow-light py65-hansa-yellow-deep py35-cadmium-yellow',
    'A balanced primary yellow that glazes cleanly over dry washes.'],
  ['py65-hansa-yellow-deep', 'PY65', 'Hansa Yellow Deep', 'yellow', 'warm', 'ST', 'none', 'medium', '#EE9E1C', '#FAD59A',
    'golden autumn sunny cozy glow floral fur', 'py97-hansa-yellow-medium py150-nickel-azo-yellow po73-pyrrol-orange',
    'Leans orange; pair it with a warm red for glowing oranges.'],
  ['py150-nickel-azo-yellow', 'PY150', 'Nickel Azo Yellow', 'yellow', 'warm', 'T', 'none', 'medium', '#CF9A24', '#F0D48C',
    'golden autumn foliage botanical cozy food glow', 'py65-hansa-yellow-deep pbr7-raw-sienna py129-green-gold',
    'A glowing transparent gold that makes rich autumn greens with blue.'],
  ['py35-cadmium-yellow', 'PY35', 'Cadmium Yellow', 'yellow', 'neutral', 'O', 'none', 'low', '#F4CC14', '#FBE994',
    'sunny bold floral abstract summer', 'py3-hansa-yellow-light py97-hansa-yellow-medium',
    'Opaque and bright: lovely as a final pop, chalky if glazed over.'],
  // Reds, oranges and pinks
  ['po73-pyrrol-orange', 'PO73', 'Pyrrol Orange', 'red', 'warm', 'ST', 'none', 'medium', '#EE561E', '#F8AF8E',
    'bold autumn fire glow floral fur golden', 'pr108-cadmium-red py65-hansa-yellow-deep pr254-pyrrol-red',
    'A fiery orange that neutralises blues into warm, lively greys.'],
  ['pr108-cadmium-red', 'PR108', 'Cadmium Red', 'red', 'warm', 'O', 'none', 'low', '#D52E1E', '#F19A8C',
    'bold berries floral fire', 'pr254-pyrrol-red po73-pyrrol-orange',
    'Opaque warm red; use it last so it sits on top as a bright accent.'],
  ['pr254-pyrrol-red', 'PR254', 'Pyrrol Red', 'red', 'warm', 'SO', 'none', 'medium', '#C6202A', '#EE8E8C',
    'bold berries floral summer cozy', 'pr108-cadmium-red pr209-quinacridone-red po73-pyrrol-orange',
    'A strong scarlet that leans orange; makes clean oranges with warm yellow.'],
  ['pr209-quinacridone-red', 'PR209', 'Quinacridone Red', 'red', 'neutral', 'T', 'none', 'high', '#C0203F', '#F08EA0',
    'berries floral summer abstract', 'pr254-pyrrol-red pv19-quinacridone-rose pr177-anthraquinone-crimson',
    'A transparent mid red that glazes like stained glass.'],
  ['pv19-quinacridone-rose', 'PV19', 'Quinacridone Rose', 'red', 'cool', 'T', 'none', 'high', '#C6245E', '#F4A2C0',
    'floral spring dreamy pastel berries abstract', 'pr122-quinacridone-magenta pr177-anthraquinone-crimson pr209-quinacridone-red',
    'Cool, glowing pink that stains, so plan your highlights before it goes on.'],
  ['pr122-quinacridone-magenta', 'PR122', 'Quinacridone Magenta', 'red', 'cool', 'T', 'none', 'high', '#A3205E', '#E69AC2',
    'dreamy floral abstract night pastel', 'pv19-quinacridone-rose pv23-dioxazine-violet',
    'A deep magenta that makes vivid violets with warm blues.'],
  ['pr177-anthraquinone-crimson', 'PR177', 'Permanent Alizarin Crimson', 'red', 'cool', 'T', 'none', 'medium', '#8C1C30', '#E28E9E',
    'berries autumn cozy floral', 'pv19-quinacridone-rose pr179-perylene-maroon pr209-quinacridone-red',
    'A lightfast crimson for deep berry reds and rich darks with green.'],
  ['pr179-perylene-maroon', 'PR179', 'Perylene Maroon', 'red', 'warm', 'T', 'none', 'medium', '#6C1E22', '#D49690',
    'autumn berries earth cozy wood stormy', 'pr177-anthraquinone-crimson pr101-indian-red pbr7-burnt-sienna',
    'A dark, warm maroon: mix with a green for near-black shadows.'],
  // Violets
  ['pv23-dioxazine-violet', 'PV23', 'Dioxazine Violet', 'violet', 'cool', 'T', 'none', 'high', '#3C1F6A', '#A995D2',
    'night stormy dreamy abstract', 'pv15-ultramarine-violet pr122-quinacridone-magenta pb60-indanthrone-blue',
    'Intense and staining; a tiny amount darkens any mix.'],
  ['pv15-ultramarine-violet', 'PV15', 'Ultramarine Violet', 'violet', 'warm', 'T', 'high', 'low', '#5A4A92', '#B8AEDA',
    'misty dreamy winter calm sky stone', 'pv23-dioxazine-violet pb29-french-ultramarine',
    'A soft granulating violet, perfect for distant hills and cast shadows.'],
  // Blues
  ['pb29-french-ultramarine', 'PB29', 'French Ultramarine', 'blue', 'warm', 'T', 'high', 'low', '#1F2E86', '#8A9BDB',
    'misty calm winter sky water stone stormy night', 'pb28-cobalt-blue pb60-indanthrone-blue pv15-ultramarine-violet',
    'Leans violet and granulates into paper texture; lifts cleanly with a damp brush.'],
  ['pb15-3-phthalo-blue-gs', 'PB15:3', 'Phthalo Blue (Green Shade)', 'blue', 'cool', 'T', 'none', 'high', '#0B3D73', '#6FAEDB',
    'sea water summer bold abstract sky', 'pb27-prussian-blue pb35-cerulean-blue pb28-cobalt-blue',
    'Very strong and staining: a little goes a long way, and it will not lift.'],
  ['pb28-cobalt-blue', 'PB28', 'Cobalt Blue', 'blue', 'neutral', 'ST', 'medium', 'low', '#1F4FA8', '#94B5E6',
    'calm sky water spring sea winter', 'pb29-french-ultramarine pb35-cerulean-blue',
    'A gentle, true blue for clear skies; settles softly into the paper.'],
  ['pb35-cerulean-blue', 'PB35', 'Cerulean Blue', 'blue', 'cool', 'SO', 'medium', 'low', '#2C7DB0', '#A3CDE6',
    'sky misty calm winter snow spring', 'pb28-cobalt-blue pb15-3-phthalo-blue-gs pg50-cobalt-teal',
    'A cool sky blue that granulates; keep it light so it does not turn chalky.'],
  ['pb27-prussian-blue', 'PB27', 'Prussian Blue', 'blue', 'cool', 'T', 'none', 'high', '#13314F', '#7FA3C6',
    'night winter sea stormy snow', 'pb15-3-phthalo-blue-gs pb60-indanthrone-blue',
    'A deep, inky blue for night skies and dark water.'],
  ['pb60-indanthrone-blue', 'PB60', 'Indanthrone Blue', 'blue', 'warm', 'T', 'low', 'medium', '#232A55', '#8E95BF',
    'night stormy misty winter sea', 'pb29-french-ultramarine pb27-prussian-blue pv23-dioxazine-violet',
    'A dusky blue that mixes beautiful darks with burnt sienna.'],
  // Greens
  ['pg7-phthalo-green', 'PG7', 'Phthalo Green', 'green', 'cool', 'T', 'none', 'high', '#0B4D3E', '#6FBFA6',
    'foliage sea bold botanical', 'pg18-viridian pb15-3-phthalo-blue-gs pg50-cobalt-teal',
    'Powerful and staining; warm it with a yellow or a red for natural greens.'],
  ['pg18-viridian', 'PG18', 'Viridian', 'green', 'cool', 'T', 'low', 'low', '#136B5A', '#86C5B2',
    'foliage botanical sea calm misty', 'pg7-phthalo-green pg50-cobalt-teal pg17-chromium-oxide-green',
    'A cool, gentle green that lifts easily for soft highlights.'],
  ['pg50-cobalt-teal', 'PG50', 'Cobalt Teal', 'green', 'cool', 'SO', 'medium', 'low', '#2FA7A0', '#A9DCD6',
    'sea water summer dreamy pastel', 'pg18-viridian pb35-cerulean-blue',
    'A bright turquoise that sings in shallow water and tropical skies.'],
  ['pbk31-perylene-green', 'PBk31', 'Perylene Green', 'green', 'neutral', 'T', 'none', 'medium', '#1E302A', '#8DA095',
    'foliage botanical stormy fungi night', 'pg7-phthalo-green pbr7-burnt-umber pbk11-mars-black',
    'A deep, near-black green: ideal for the darkest leaves and forest shadows.'],
  ['pg17-chromium-oxide-green', 'PG17', 'Chromium Oxide Green', 'green', 'neutral', 'O', 'medium', 'low', '#5D7648', '#B3C19C',
    'foliage botanical earth calm stone', 'pg18-viridian py129-green-gold',
    'An opaque sage green; best used thinly for muted foliage.'],
  ['py129-green-gold', 'PY129', 'Green Gold', 'green', 'warm', 'T', 'none', 'medium', '#9C8E1A', '#D9D27E',
    'foliage botanical autumn golden spring', 'py150-nickel-azo-yellow pg17-chromium-oxide-green pbr7-raw-sienna',
    'A sunlit yellow-green for backlit leaves and moss.'],
  // Earths and neutrals
  ['py43-yellow-ochre', 'PY43', 'Yellow Ochre', 'earth', 'warm', 'SO', 'low', 'low', '#C48C2E', '#ECCF94',
    'earth autumn fur cozy golden wood fungi food', 'pbr7-raw-sienna py150-nickel-azo-yellow',
    'A soft, earthy gold that lifts cleanly; keep it to the first washes.'],
  ['pbr7-raw-sienna', 'PBr7', 'Raw Sienna', 'earth', 'warm', 'ST', 'low', 'low', '#B5752E', '#E8C08A',
    'autumn golden fur wood earth fungi food cozy', 'py43-yellow-ochre pbr7-burnt-sienna py150-nickel-azo-yellow',
    'A warm honey earth for sunlit grass, fur and wood.'],
  ['pbr7-burnt-sienna', 'PBr7', 'Burnt Sienna', 'earth', 'warm', 'T', 'medium', 'low', '#8C3E1E', '#D99A78',
    'autumn fur wood earth cozy fungi misty', 'pr101-indian-red pbr7-raw-sienna pr179-perylene-maroon',
    'The classic partner for ultramarine: together they make every grey you need.'],
  ['pbr7-burnt-umber', 'PBr7', 'Burnt Umber', 'earth', 'neutral', 'SO', 'medium', 'low', '#4E3222', '#B79C88',
    'earth wood fur fungi cozy stormy', 'pbr7-raw-umber pbr7-burnt-sienna pbk11-mars-black',
    'A deep chocolate brown for bark, soil and dark fur.'],
  ['pbr7-raw-umber', 'PBr7', 'Raw Umber', 'earth', 'cool', 'SO', 'medium', 'low', '#574A36', '#BBAE98',
    'earth stone misty calm wood winter', 'pbr7-burnt-umber pbk11-mars-black',
    'A cool, greenish brown that quietly greys down brighter colours.'],
  ['pr101-indian-red', 'PR101', 'Indian Red', 'earth', 'warm', 'O', 'low', 'medium', '#7A2E28', '#CF9A92',
    'earth cozy autumn ceramic stone', 'pbr7-burnt-sienna pr179-perylene-maroon',
    'An opaque brick red, great for rooftops and terracotta.'],
  ['pbk11-mars-black', 'PBk11', 'Mars Black', 'earth', 'neutral', 'O', 'high', 'low', '#262321', '#A09D99',
    'night stormy stone earth', 'pb60-indanthrone-blue pbr7-burnt-umber pbk31-perylene-green',
    'A heavy, granulating black: use sparingly for the deepest accents.'],
];

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function srgbToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export const PIGMENTS: readonly Pigment[] = ROWS.map(
  ([id, ci, name, family, temperature, transparency, granulation, staining, masstoneHex, undertoneHex, moods, substitutes, behaviorNote]) => {
    const [r, g, b] = hexToRgb(masstoneHex).map(srgbToLinear);
    return {
      id,
      ci,
      name,
      family,
      temperature,
      transparency,
      granulation,
      staining,
      masstoneHex,
      undertoneHex,
      linearRgb: [r, g, b] as const,
      moods: moods.split(' '),
      substitutes: substitutes.split(' '),
      behaviorNote,
    };
  },
);

export const PIGMENTS_BY_ID: ReadonlyMap<string, Pigment> = new Map(PIGMENTS.map((p) => [p.id, p]));

export const FAMILY_GROUPS: readonly { label: string; families: readonly PigmentFamily[] }[] = [
  { label: 'Yellows', families: ['yellow'] },
  { label: 'Reds & Pinks', families: ['red'] },
  { label: 'Violets & Blues', families: ['violet', 'blue'] },
  { label: 'Greens', families: ['green'] },
  { label: 'Earths & Neutrals', families: ['earth'] },
];

/** A universal 12-pan starter set, used until someone sets up their own paintbox. */
export const STARTER_SET: readonly string[] = [
  'py3-hansa-yellow-light',
  'py65-hansa-yellow-deep',
  'pr254-pyrrol-red',
  'pv19-quinacridone-rose',
  'pb29-french-ultramarine',
  'pb15-3-phthalo-blue-gs',
  'pb35-cerulean-blue',
  'pg18-viridian',
  'py43-yellow-ochre',
  'pbr7-burnt-sienna',
  'pbr7-burnt-umber',
  'pv15-ultramarine-violet',
];
