import { describe, expect, it } from 'vitest';
import { IDEAS } from '../data/ideas';
import { SUBJECTS } from '../data/ideaParts';
import { ARCHETYPE_IDS, BUILDERS } from './archetypes';
import { STAGE_TITLES, STEP_TEXT, VARIANT_TEXT } from './steps';
import { parseArt } from './types';
import { seededRandom } from '../lib/random';

const arts = [...SUBJECTS.map((s) => parseArt(s.art)), ...IDEAS.map((i) => i.art)];

describe('step illustrations', () => {
  it('draws every subject and classic with valid paths at every stage', () => {
    for (const art of arts) {
      const strokes = BUILDERS[art.archetype](art.variant, seededRandom(`${art.archetype}/${art.variant}`));
      const where = `${art.archetype}/${art.variant}`;
      expect(strokes.length, where).toBeGreaterThan(3);
      for (const s of strokes) {
        expect(s.d.trim().length, where).toBeGreaterThan(0);
        expect(s.d, where).not.toMatch(/NaN|undefined|Infinity/);
        expect(s.strength, where).toBeGreaterThanOrEqual(0);
        expect(s.strength, where).toBeLessThanOrEqual(1);
      }
      // Each step should add something, so the guide never shows two identical pictures.
      for (const stage of [2, 3, 4, 5]) expect(strokes.some((s) => s.stage === stage), `${where} stage ${stage}`).toBe(true);
      expect(strokes.some((s) => s.sketch), `${where} has a pencil sketch`).toBe(true);
    }
  });

  it('is deterministic for a seed', () => {
    const a = BUILDERS.critter('fox', seededRandom('x')).map((s) => s.d);
    const b = BUILDERS.critter('fox', seededRandom('x')).map((s) => s.d);
    expect(a).toEqual(b);
  });
});

describe('step text', () => {
  it('has five steps for every archetype, using only known palette roles', () => {
    expect(STAGE_TITLES).toHaveLength(5);
    for (const id of ARCHETYPE_IDS) {
      expect(STEP_TEXT[id]).toHaveLength(5);
      for (const text of STEP_TEXT[id]) expect(text.replace(/\{(base|mid|shadow|accent)\}/g, '')).not.toMatch(/[{}]/);
    }
  });

  it('only overrides drawings that exist', () => {
    const used = new Set(arts.map((a) => `${a.archetype}/${a.variant}`));
    for (const [key, stages] of Object.entries(VARIANT_TEXT)) {
      expect(used.has(key), key).toBe(true);
      for (const text of Object.values(stages)) expect(text!.replace(/\{(base|mid|shadow|accent)\}/g, '')).not.toMatch(/[{}]/);
    }
  });
});
