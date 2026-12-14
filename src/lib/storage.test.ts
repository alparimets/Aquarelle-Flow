import { describe, expect, it } from 'vitest';
import { PIGMENTS_BY_ID, STARTER_SET } from '../data/pigments';
import { buildPalette } from './paletteEngine';
import { KEYS, StorageLike, deserializePalette, loadLockedPalette, loadPaintbox, loadSettings, persistLockedPalette, readJson, writeJson } from './storage';

function memory(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

describe('paintbox storage', () => {
  it('starts with the 12-pan starter set on a first visit', () => {
    expect(loadPaintbox(null)).toEqual(STARTER_SET);
    expect(loadPaintbox(memory())).toEqual(STARTER_SET);
  });

  it('keeps an empty paintbox empty, and drops unknown ids', () => {
    const s = memory();
    writeJson(s, KEYS.paintbox, []);
    expect(loadPaintbox(s)).toEqual([]);
    writeJson(s, KEYS.paintbox, ['pb29-french-ultramarine', 'nope', 3, 'pb29-french-ultramarine']);
    expect(loadPaintbox(s)).toEqual(['pb29-french-ultramarine']);
  });

  it('reads settings defensively', () => {
    const s = memory();
    expect(loadSettings(s).onlyOwned).toBe(false);
    s.setItem(KEYS.settings, '{broken');
    expect(loadSettings(s).onlyOwned).toBe(false);
    writeJson(s, KEYS.settings, { onlyOwned: true });
    expect(loadSettings(s).onlyOwned).toBe(true);
  });

  it('survives a storage that throws', () => {
    const broken: StorageLike = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('quota');
      },
    };
    expect(readJson(broken, KEYS.paintbox)).toBeUndefined();
    expect(() => writeJson(broken, KEYS.paintbox, [])).not.toThrow();
  });
});

describe('locked palette storage', () => {
  it('round-trips a palette', () => {
    const s = memory();
    const palette = buildPalette({
      moodTags: ['misty'],
      subjectTags: ['sky'],
      harmony: 'earthy_botanical',
      ownedIds: STARTER_SET,
      onlyOwned: false,
      seed: 'lock',
    });
    persistLockedPalette(s, palette);
    expect(loadLockedPalette(s)).toEqual({ ...palette, notice: null });
    persistLockedPalette(s, null);
    expect(loadLockedPalette(s)).toBeNull();
  });

  it('rejects malformed palettes', () => {
    expect(deserializePalette(null)).toBeNull();
    expect(deserializePalette({ harmony: 'nope', slots: [] })).toBeNull();
    const one = { harmony: 'complementary_duo', slots: [{ role: 'base', pigmentId: 'pb29-french-ultramarine' }] };
    expect(deserializePalette(one)).toBeNull();
    const ok = { harmony: 'complementary_duo', slots: [...one.slots, { role: 'mid', pigmentId: 'pbr7-burnt-sienna' }, { role: 'bogus', pigmentId: 'x' }] };
    expect(deserializePalette(ok)?.slots.map((s) => s.pigment)).toEqual([
      PIGMENTS_BY_ID.get('pb29-french-ultramarine'),
      PIGMENTS_BY_ID.get('pbr7-burnt-sienna'),
    ]);
  });
});
