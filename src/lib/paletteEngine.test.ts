import { describe, expect, it } from 'vitest';
import { HARMONIES } from '../data/harmonyTemplates';
import { PIGMENTS, PIGMENTS_BY_ID, STARTER_SET } from '../data/pigments';
import { hueChroma, luminance, mixPigments, nameMix, washAt } from './colorMixing';
import { buildPalette, paintSet, pairwiseMixes, substituteOptions, swapPigment, tradeoff } from './paletteEngine';

const get = (id: string) => PIGMENTS_BY_ID.get(id)!;
const request = (over: Partial<Parameters<typeof buildPalette>[0]> = {}) => ({
  moodTags: ['misty', 'calm'],
  subjectTags: ['sky', 'water'],
  harmony: 'complementary_duo' as const,
  ownedIds: STARTER_SET,
  onlyOwned: false,
  seed: 'test',
  ...over,
});

describe('pigment database', () => {
  it('has about 32 complete pigments with valid substitutes', () => {
    expect(PIGMENTS.length).toBeGreaterThanOrEqual(30);
    expect(new Set(PIGMENTS.map((p) => p.id)).size).toBe(PIGMENTS.length);
    for (const p of PIGMENTS) {
      expect(p.masstoneHex).toMatch(/^#[0-9A-F]{6}$/i);
      expect(p.undertoneHex).toMatch(/^#[0-9A-F]{6}$/i);
      expect(luminance(p.undertoneHex)).toBeGreaterThan(luminance(p.masstoneHex));
      expect(p.substitutes.length).toBeGreaterThanOrEqual(2);
      for (const id of p.substitutes) expect(PIGMENTS_BY_ID.has(id), `${p.id} → ${id}`).toBe(true);
      expect(p.behaviorNote.length).toBeGreaterThan(10);
    }
  });

  it('starter set only references known pigments', () => {
    expect(STARTER_SET).toHaveLength(12);
    for (const id of STARTER_SET) expect(PIGMENTS_BY_ID.has(id)).toBe(true);
  });
});

describe('subtractive mixing', () => {
  it('mixes cyan-blue and lemon into a clean green', () => {
    const { hue, chroma } = hueChroma(mixPigments(get('pb15-3-phthalo-blue-gs'), get('py3-hansa-yellow-light')).masstoneHex);
    expect(hue).toBeGreaterThan(80);
    expect(hue).toBeLessThan(170);
    expect(chroma).toBeGreaterThan(0.2);
  });

  it('mixes ultramarine and a warm yellow into a more muted green', () => {
    const clean = hueChroma(mixPigments(get('pb15-3-phthalo-blue-gs'), get('py3-hansa-yellow-light')).masstoneHex);
    const muted = hueChroma(mixPigments(get('pb29-french-ultramarine'), get('py65-hansa-yellow-deep')).masstoneHex);
    expect(muted.chroma).toBeLessThan(clean.chroma);
  });

  it('flags granulating mixes as separating', () => {
    expect(mixPigments(get('pb29-french-ultramarine'), get('pbr7-burnt-sienna')).separating).toBe(true);
    expect(mixPigments(get('pv19-quinacridone-rose'), get('py3-hansa-yellow-light')).separating).toBe(false);
  });

  it('dilutes from paper to masstone', () => {
    expect(washAt('#000000', '#808080', 0)).toBe('#FAF8F5');
    expect(washAt('#102030', '#808080', 1)).toBe('#102030');
  });

  it('names greyed mixes as greys', () => {
    expect(nameMix('#5A6470', true)).toMatch(/^Granulating .*Gray$/);
    expect(nameMix('#2E7D32')).toMatch(/Green/);
  });
});

describe('buildPalette', () => {
  it('builds every harmony with 2–4 distinct pigments and a transparent base', () => {
    for (const { id } of HARMONIES) {
      for (const seed of ['a', 'b', 'c', 'd']) {
        const palette = buildPalette(request({ harmony: id, seed }));
        expect(palette.slots.length).toBeGreaterThanOrEqual(2);
        expect(palette.slots.length).toBeLessThanOrEqual(4);
        expect(new Set(palette.slots.map((s) => s.pigment.id)).size).toBe(palette.slots.length);
        expect(palette.slots.find((s) => s.role === 'base')?.pigment.transparency).toBe('T');
        expect(palette.slots.filter((s) => s.pigment.transparency === 'O').length).toBeLessThanOrEqual(1);
        expect(palette.slots.some((s) => luminance(s.pigment.masstoneHex) < 0.06)).toBe(true);
      }
    }
  });

  it('makes the complementary duo from opposite hues', () => {
    const [a, b] = buildPalette(request()).slots.map((s) => hueChroma(s.pigment.masstoneHex).hue);
    const d = Math.abs(a - b) % 360;
    expect(Math.min(d, 360 - d)).toBeGreaterThanOrEqual(120);
  });

  it('is deterministic for a seed and varies across seeds', () => {
    const ids = (seed: string) => buildPalette(request({ harmony: 'earthy_botanical', seed })).slots.map((s) => s.pigment.id).join();
    expect(ids('x')).toBe(ids('x'));
    const variety = new Set(Array.from({ length: 20 }, (_, i) => ids(`seed-${i}`)));
    expect(variety.size).toBeGreaterThan(3);
  });

  it('only uses owned pigments when filtering by paintbox', () => {
    for (const { id } of HARMONIES) {
      const palette = buildPalette(request({ harmony: id, onlyOwned: true }));
      for (const s of palette.slots) expect(STARTER_SET).toContain(s.pigment.id);
    }
  });

  it('falls back to the full library with a notice when the paintbox is nearly empty', () => {
    const palette = buildPalette(request({ ownedIds: ['pb29-french-ultramarine'], onlyOwned: true }));
    expect(palette.notice).toMatch(/fewer than two/);
    expect(palette.slots.length).toBe(2);
  });

  it('explains when a family is missing from the paintbox', () => {
    const owned = ['pb29-french-ultramarine', 'pb28-cobalt-blue', 'pbr7-burnt-sienna'];
    const palette = buildPalette(request({ harmony: 'split_primary_triad', ownedIds: owned, onlyOwned: true }));
    for (const s of palette.slots) expect(owned).toContain(s.pigment.id);
    expect(palette.notice).not.toBeNull();
  });
});

describe('swaps, trade-offs and mixes', () => {
  const palette = buildPalette(request({ harmony: 'earthy_botanical', seed: 'swap' }));

  it('offers 2–3 substitutes not already in the palette', () => {
    for (const slot of palette.slots) {
      const options = substituteOptions(slot.pigment, palette, STARTER_SET, false);
      expect(options.length).toBeGreaterThanOrEqual(1);
      expect(options.length).toBeLessThanOrEqual(3);
      for (const o of options) expect(palette.slots.map((s) => s.pigment.id)).not.toContain(o.pigment.id);
    }
  });

  it('swaps a single slot', () => {
    const next = swapPigment(palette, 0, get('pbk11-mars-black'));
    expect(next.slots[0].pigment.id).toBe('pbk11-mars-black');
    expect(next.slots.slice(1)).toEqual(palette.slots.slice(1));
  });

  it('describes behavioural trade-offs', () => {
    expect(tradeoff(get('pv19-quinacridone-rose'), get('pr177-anthraquinone-crimson'))).toMatch(/deeper darks/);
    expect(tradeoff(get('pb15-3-phthalo-blue-gs'), get('pb29-french-ultramarine'))).toMatch(/granulating|lifts/);
  });

  it('lists every pair with exactly one shadow neutral', () => {
    const mixes = pairwiseMixes(palette);
    const n = palette.slots.length;
    expect(mixes).toHaveLength((n * (n - 1)) / 2);
    expect(mixes.filter((m) => m.isShadowNeutral)).toHaveLength(1);
  });

  it('fills all four paint roles even for a duo', () => {
    const set = paintSet(buildPalette(request()));
    for (const wash of Object.values(set)) expect(wash.mass).toMatch(/^#[0-9A-F]{6}$/i);
  });
});
