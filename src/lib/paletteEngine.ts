import { HARMONIES_BY_ID, HarmonyId, Role, SlotRule, TriadBias } from '../data/harmonyTemplates';
import { PIGMENTS, PIGMENTS_BY_ID, Pigment, PigmentFamily } from '../data/pigments';
import { hueChroma, hueDistance, luminance, mixPigments, Mix } from './colorMixing';
import { seededRandom } from './random';

export interface PaletteSlot {
  role: Role;
  pigment: Pigment;
}

export interface Palette {
  harmony: HarmonyId;
  slots: readonly PaletteSlot[];
  /** Non-blocking explanation when the paintbox filter had to be relaxed. */
  notice: string | null;
}

export interface PaletteRequest {
  moodTags: readonly string[];
  subjectTags: readonly string[];
  harmony: HarmonyId;
  ownedIds: readonly string[];
  onlyOwned: boolean;
  /** Same seed, same palette: an idea keeps its colours until the harmony is shuffled. */
  seed: string;
}

const DARK_LUMINANCE = 0.06;
const TRANSPARENCY_ORDER = ['T', 'ST', 'SO', 'O'] as const;

const hueOf = (p: Pigment) => hueChroma(p.masstoneHex).hue;
const isDark = (p: Pigment) => luminance(p.masstoneHex) < DARK_LUMINANCE;

function overlap(a: readonly string[], b: readonly string[]): number {
  return a.reduce((n, tag) => n + (b.includes(tag) ? 1 : 0), 0);
}

export function triadBias(tags: readonly string[], next: () => number): TriadBias {
  if (tags.some((t) => ['foliage', 'botanical', 'spring', 'sea'].includes(t))) return 'greens';
  if (tags.some((t) => ['autumn', 'golden', 'fire', 'fur', 'cozy'].includes(t))) return 'oranges';
  if (tags.some((t) => ['night', 'dreamy', 'floral', 'stormy'].includes(t))) return 'purples';
  return (['greens', 'oranges', 'purples'] as const)[Math.floor(next() * 3)];
}

function score(p: Pigment, rule: SlotRule, req: PaletteRequest, next: () => number): number {
  // Tag matches are capped so a well-matched pigment does not win every single time.
  let s = Math.min(overlap(p.moods, req.moodTags), 2) * 1.6 + Math.min(overlap(p.moods, req.subjectTags), 2) * 1.2;
  if (rule.temperature?.includes(p.temperature)) s += 1.5;
  if (rule.dark) s += Math.max(0, 0.12 - luminance(p.masstoneHex)) * 15;
  if (rule.vivid) s += hueChroma(p.undertoneHex).chroma * 3;
  if (rule.role === 'base') s += p.transparency === 'T' ? 1 : 0;
  return s + next() * 3.5;
}

function fits(p: Pigment, rule: SlotRule, chosen: readonly Pigment[], strictness: number): boolean {
  if (chosen.includes(p)) return false;
  // Two opaque pigments together turn chalky and muddy.
  if (p.transparency === 'O' && chosen.some((c) => c.transparency === 'O')) return false;
  if (strictness < 3 && !rule.families.includes(p.family)) return false;
  if (strictness < 2 && rule.hueFrom) {
    const ref = chosen[rule.hueFrom.slot];
    if (ref) {
      // Near-neutral pigments (blacks, umbers) have no meaningful hue to measure.
      if (hueChroma(p.masstoneHex).chroma < 0.08) return false;
      const d = hueDistance(hueOf(ref), hueOf(p));
      if (d < rule.hueFrom.min || d > rule.hueFrom.max) return false;
    }
  }
  if (strictness < 1 && rule.transparent && p.transparency !== 'T') return false;
  return true;
}

function pickForSlot(
  rule: SlotRule,
  pool: readonly Pigment[],
  chosen: readonly Pigment[],
  req: PaletteRequest,
  next: () => number,
): { pigment: Pigment; relaxedFamily: boolean } | null {
  // Relax the rules one at a time (transparency, then hue spacing, then family) rather than fail.
  for (let strictness = 0; strictness <= 3; strictness++) {
    const candidates = pool.filter((p) => fits(p, rule, chosen, strictness));
    if (candidates.length === 0) continue;
    let best = candidates[0];
    let bestScore = -Infinity;
    for (const p of candidates) {
      const s = score(p, rule, req, next);
      if (s > bestScore) {
        best = p;
        bestScore = s;
      }
    }
    return { pigment: best, relaxedFamily: strictness === 3 };
  }
  return null;
}

const FAMILY_WORDS: Record<PigmentFamily, string> = {
  yellow: 'yellow',
  red: 'red',
  violet: 'violet',
  blue: 'blue',
  green: 'green',
  earth: 'earth',
};

export function buildPalette(req: PaletteRequest): Palette {
  const template = HARMONIES_BY_ID.get(req.harmony) ?? HARMONIES_BY_ID.get('split_primary_triad')!;
  const next = seededRandom(`${req.seed}|${template.id}`);
  const rules = template.slots(triadBias([...req.moodTags, ...req.subjectTags], next));

  const owned = PIGMENTS.filter((p) => req.ownedIds.includes(p.id));
  let notice: string | null = null;
  let pool: readonly Pigment[] = PIGMENTS;
  if (req.onlyOwned) {
    if (owned.length >= 2) pool = owned;
    else notice = 'Your paintbox has fewer than two pigments, so this palette uses the full pigment library.';
  }

  const chosen: Pigment[] = [];
  const roles: Role[] = [];
  const missing: string[] = [];
  for (const rule of rules) {
    const pick = pickForSlot(rule, pool, chosen, req, next);
    if (!pick) continue; // the paintbox ran out of pigments
    if (pick.relaxedFamily && req.onlyOwned) missing.push(rule.families.map((f) => FAMILY_WORDS[f]).join('/'));
    chosen.push(pick.pigment);
    roles.push(rule.role);
  }

  // Value contrast: at least one pigment must reach a deep masstone for the shadows. Try the
  // shadow slot first, then the others, keeping each slot's family and hue spacing intact.
  if (!chosen.some(isDark) && chosen.length > 1) {
    const order = [roles.indexOf('shadow'), ...chosen.map((_, i) => chosen.length - 1 - i)].filter((i) => i >= 0);
    for (const index of order) {
      const others = chosen.filter((_, i) => i !== index);
      const darker = pool
        .filter((p) => isDark(p) && fits(p, rules[index], index === 0 ? [] : others, 1))
        .filter((p) => !others.includes(p))
        .sort((a, b) => luminance(a.masstoneHex) - luminance(b.masstoneHex))[0];
      if (darker) {
        chosen[index] = darker;
        break;
      }
    }
  }

  if (!notice && missing.length > 0) {
    notice = `Your paintbox has no ${missing.join(' or ')} for this harmony, so the closest pigments you own stand in.`;
  }
  if (!notice && req.onlyOwned && chosen.length < rules.length) {
    notice = 'Your paintbox is small, so this palette has fewer pigments than the harmony usually uses.';
  }

  return { harmony: template.id, slots: chosen.map((pigment, i) => ({ role: roles[i], pigment })), notice };
}

/** Swap one slot's pigment, keeping everything else in place. */
export function swapPigment(palette: Palette, index: number, pigment: Pigment): Palette {
  return { ...palette, slots: palette.slots.map((slot, i) => (i === index ? { ...slot, pigment } : slot)) };
}

const TRANSPARENCY_WORDS = { T: 'transparent', ST: 'semi-transparent', SO: 'semi-opaque', O: 'opaque' } as const;
const LEVELS = ['none', 'low', 'medium', 'high'] as const;

/** One line on what changes if you paint with `to` instead of `from`. */
export function tradeoff(from: Pigment, to: Pigment): string {
  const notes: string[] = [];
  if (from.temperature !== to.temperature && to.temperature !== 'neutral') notes.push(`leans ${to.temperature}er`);
  const dt = TRANSPARENCY_ORDER.indexOf(to.transparency) - TRANSPARENCY_ORDER.indexOf(from.transparency);
  if (dt > 0) notes.push(to.transparency === 'ST' ? 'slightly less transparent, so glaze it lightly' : `${TRANSPARENCY_WORDS[to.transparency]}, so keep it out of glazes`);
  if (dt < 0) notes.push(to.transparency === 'T' ? 'transparent, so it glazes cleanly' : 'more transparent, so it glazes better');
  const dg = LEVELS.indexOf(to.granulation) - LEVELS.indexOf(from.granulation);
  if (dg > 0) notes.push('adds granulating texture');
  if (dg < 0) notes.push('smoother, with less texture');
  const ds = LEVELS.indexOf(to.staining) - LEVELS.indexOf(from.staining);
  if (ds > 0) notes.push("stains, so highlights won't lift");
  if (ds < 0) notes.push('lifts easily for highlights');
  // Value only matters when one of them is a genuinely dark pigment.
  const dl = luminance(to.masstoneHex) - luminance(from.masstoneHex);
  if (dl < -0.03 && luminance(to.masstoneHex) < 0.12) notes.push('reaches deeper darks');
  if (dl > 0.05 && luminance(from.masstoneHex) < 0.12) notes.push('lighter in value');
  if (notes.length === 0) return 'Behaves almost the same.';
  const text = notes.slice(0, 3).join('; ');
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
}

export interface SubstituteOption {
  pigment: Pigment;
  note: string;
  owned: boolean;
}

export function substituteOptions(
  current: Pigment,
  palette: Palette,
  ownedIds: readonly string[],
  onlyOwned: boolean,
): SubstituteOption[] {
  const inPalette = new Set(palette.slots.map((s) => s.pigment.id));
  const listed = current.substitutes.map((id) => PIGMENTS_BY_ID.get(id)).filter((p): p is Pigment => !!p);
  // Owned pigments from the same family are useful stand-ins even when not on the curated list.
  const sameFamily = PIGMENTS.filter((p) => p.family === current.family && ownedIds.includes(p.id)).sort(
    (a, b) => hueDistance(hueOf(a), hueOf(current)) - hueDistance(hueOf(b), hueOf(current)),
  );
  const options = [...new Set([...listed, ...sameFamily])]
    .filter((p) => p.id !== current.id && !inPalette.has(p.id))
    .map((pigment) => ({ pigment, note: tradeoff(current, pigment), owned: ownedIds.includes(pigment.id) }));
  const sorted = onlyOwned ? [...options].sort((a, b) => Number(b.owned) - Number(a.owned)) : options;
  return sorted.slice(0, 3);
}

const FLAVOURS: Record<PigmentFamily, string> = {
  yellow: 'sunlit warmth',
  red: 'a rosy glow',
  violet: 'dusky shadows',
  blue: 'cool mist',
  green: 'leafy depth',
  earth: 'warm, earthy browns',
};

function flavour(p: Pigment): string {
  if (p.family === 'earth' && p.temperature === 'warm') return 'warm rust shadows';
  if (p.family === 'blue' && p.temperature === 'warm') return 'cool, violet-grey mist';
  return FLAVOURS[p.family];
}

export interface PairMix {
  a: Pigment;
  b: Pigment;
  mix: Mix;
  tip: string;
  isShadowNeutral: boolean;
}

export function pairwiseMixes(palette: Palette): PairMix[] {
  const pigments = palette.slots.map((s) => s.pigment);
  const pairs: PairMix[] = [];
  for (let i = 0; i < pigments.length; i++) {
    for (let j = i + 1; j < pigments.length; j++) {
      const a = pigments[i];
      const b = pigments[j];
      pairs.push({
        a,
        b,
        mix: mixPigments(a, b),
        tip: `Lean on ${a.name} for ${flavour(a)}; lean on ${b.name} for ${flavour(b)}.`,
        isShadowNeutral: false,
      });
    }
  }
  // The shadow neutral is the most greyed, deepest of the mixes: the palette's own "black".
  let best = -1;
  let bestScore = Infinity;
  pairs.forEach(({ mix }, i) => {
    const { chroma } = hueChroma(mix.masstoneHex);
    const s = chroma * 2 + luminance(mix.masstoneHex) * 3;
    if (s < bestScore) {
      bestScore = s;
      best = i;
    }
  });
  if (best >= 0) pairs[best] = { ...pairs[best], isShadowNeutral: true };
  return pairs;
}

export interface Wash {
  mass: string;
  under: string;
  name: string;
  /** Granulating pigments settle into the paper texture. */
  grainy: boolean;
}

/** The four colours the step illustrations paint with, filled in by mixing when a role is empty. */
export interface PaintSet {
  base: Wash;
  mid: Wash;
  shadow: Wash;
  accent: Wash;
}

export function paintSet(palette: Palette): PaintSet {
  const byRole = (role: Role) => palette.slots.find((s) => s.role === role)?.pigment;
  const grainy = (p: Pigment) => p.granulation === 'medium' || p.granulation === 'high';
  const wash = (p: Pigment): Wash => ({ mass: p.masstoneHex, under: p.undertoneHex, name: p.name, grainy: grainy(p) });
  const mixed = (a: Pigment, b: Pigment, ratio = 0.5): Wash => {
    const m = mixPigments(a, b, ratio);
    return { mass: m.masstoneHex, under: m.undertoneHex, name: `a mix of ${a.name} and ${b.name}`, grainy: grainy(a) || grainy(b) };
  };
  const pigments = palette.slots.map((s) => s.pigment);
  const first = pigments[0];
  if (!first) {
    const grey = { mass: '#5B5650', under: '#C9C3BA', name: 'Neutral grey', grainy: false };
    return { base: grey, mid: grey, shadow: grey, accent: grey };
  }
  const base = byRole('base') ?? first;
  const darkest = [...pigments].sort((a, b) => luminance(a.masstoneHex) - luminance(b.masstoneHex))[0];
  const shadowPigment = byRole('shadow');
  const midPigment = byRole('mid');
  const accentPigment = byRole('accent');
  const other = pigments.find((p) => p !== base) ?? base;

  const shadow =
    shadowPigment ? wash(shadowPigment)
    : midPigment && midPigment !== base ? mixed(base, midPigment, 0.5)
    : wash(darkest);
  const mid =
    midPigment ? wash(midPigment)
    : shadowPigment && shadowPigment !== base ? mixed(base, shadowPigment, 0.55)
    : wash(other);
  const accent = accentPigment ? wash(accentPigment) : wash(midPigment ?? other);
  return { base: wash(base), mid, shadow, accent };
}
