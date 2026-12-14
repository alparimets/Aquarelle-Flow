import { describe, expect, it } from 'vitest';
import { HARMONIES_BY_ID } from '../data/harmonyTemplates';
import { ARTIST_NOTES, CATEGORIES, IDEAS } from '../data/ideas';
import { FORMATS, MOODS, SUBJECTS, TWISTS } from '../data/ideaParts';
import { ARCHETYPE_IDS } from '../illustrations/archetypes';
import {
  EMPTY_HISTORY,
  History,
  composeIdea,
  ideaCount,
  nextIdea,
  pickNote,
  resolveIdea,
  sanitizeHistory,
} from './ideaEngine';
import { seededInt, seededRandom, secureRandomInt } from './random';

const complete = (idea: ReturnType<typeof composeIdea>) => {
  expect(idea.title && idea.hook && idea.format && idea.prompt && idea.tip).toBeTruthy();
  expect(ARCHETYPE_IDS).toContain(idea.art.archetype);
  expect(idea.harmonies.length).toBeGreaterThan(0);
  for (const h of idea.harmonies) expect(HARMONIES_BY_ID.has(h)).toBe(true);
  expect(idea.minutes).toBeGreaterThanOrEqual(15);
};

describe('idea building blocks', () => {
  it('keeps the 40 classics with unique ids', () => {
    expect(IDEAS).toHaveLength(40);
    expect(new Set(IDEAS.map((i) => i.id)).size).toBe(IDEAS.length);
    IDEAS.forEach(complete);
  });

  it('has plenty of subjects in every category', () => {
    for (const { id } of CATEGORIES) {
      expect(SUBJECTS.filter((s) => s.category === id).length, id).toBeGreaterThanOrEqual(7);
    }
    expect(new Set(SUBJECTS.map((s) => s.id)).size).toBe(SUBJECTS.length);
  });

  it('combines into thousands of distinct ideas', () => {
    expect(ideaCount()).toBeGreaterThan(10000);
  });

  it('composes complete ideas from every subject', () => {
    for (const subject of SUBJECTS) complete(composeIdea(subject, MOODS[0], TWISTS[0], FORMATS[0].id));
  });

  it('only uses ids without the separator', () => {
    for (const part of [...SUBJECTS, ...MOODS, ...TWISTS, ...FORMATS]) expect(part.id).not.toContain('.');
  });
});

describe('resolveIdea', () => {
  it('round-trips classics and generated ideas', () => {
    expect(resolveIdea(IDEAS[3].id)).toBe(IDEAS[3]);
    const idea = composeIdea(SUBJECTS[5], MOODS[2], TWISTS[4], 'postcard');
    expect(resolveIdea(idea.id)).toEqual(idea);
  });

  it('rejects unknown or malformed ids', () => {
    for (const id of ['nope', 'g.fox', 'g.fox.moonlit.salt.a5.extra', 'g.unknown.moonlit.salt.a5', 'g.fox.moonlit.salt.huge']) {
      expect(resolveIdea(id)).toBeUndefined();
    }
  });
});

describe('nextIdea', () => {
  it('stays within the chosen category and mood', () => {
    const random = seededInt(seededRandom('cat'));
    for (const { id } of CATEGORIES) {
      for (let i = 0; i < 20; i++) {
        const { idea } = nextIdea({ category: id, mood: 'moonlit', history: EMPTY_HISTORY, random });
        expect(idea.category).toBe(id);
        expect(idea.mood.id).toBe('moonlit');
      }
    }
  });

  it('goes through most subjects before any subject repeats', () => {
    const random = seededInt(seededRandom('deck'));
    let history: History = EMPTY_HISTORY;
    const seen: string[] = [];
    for (let i = 0; i < 60; i++) {
      const next = nextIdea({ category: 'all', mood: 'any', history, random });
      history = next.history;
      if (next.idea.kind === 'generated') seen.push(next.idea.id.split('.')[1]);
    }
    const firstRepeat = seen.findIndex((s, i) => seen.indexOf(s) !== i);
    expect(firstRepeat === -1 || firstRepeat >= Math.floor(SUBJECTS.length * 0.6)).toBe(true);
  });

  it('mixes in unseen classics and never shows the same classic twice in a row', () => {
    const random = seededInt(seededRandom('classics'));
    let history: History = EMPTY_HISTORY;
    const classics: string[] = [];
    for (let i = 0; i < 200; i++) {
      const next = nextIdea({ category: 'all', mood: 'any', history, random });
      history = next.history;
      if (next.idea.kind === 'classic') classics.push(next.idea.id);
    }
    expect(classics.length).toBeGreaterThan(5);
    expect(new Set(classics).size).toBe(classics.length);
  });

  it('keeps season-bound subjects in moods that suit them', () => {
    const random = seededInt(seededRandom('seasons'));
    let history: History = EMPTY_HISTORY;
    for (let i = 0; i < 400; i++) {
      const next = nextIdea({ category: 'all', mood: 'any', history, random });
      history = next.history;
      if (next.idea.kind !== 'generated') continue;
      const subject = SUBJECTS.find((s) => s.id === next.idea.id.split('.')[1])!;
      if (subject.moods) expect(subject.moods, next.idea.title).toContain(next.idea.mood.id);
    }
    for (let i = 0; i < 30; i++) {
      const { idea } = nextIdea({ category: 'miniature', mood: 'summer-afternoon', history: EMPTY_HISTORY, random });
      expect(idea.id).not.toMatch(/snow-cabin|candle|lantern/);
    }
  });

  it('works with the real random source', () => {
    expect(nextIdea({ category: 'botanicals', mood: 'any', history: EMPTY_HISTORY }).idea.category).toBe('botanicals');
  });
});

describe('sanitizeHistory', () => {
  it('ignores junk from storage', () => {
    expect(sanitizeHistory(null)).toEqual(EMPTY_HISTORY);
    expect(sanitizeHistory({ subjects: ['fox', 3], moods: 'x' })).toEqual({ ...EMPTY_HISTORY, subjects: ['fox'] });
  });
});

describe('pickNote', () => {
  it('avoids repeating the previous note', () => {
    expect(pickNote(ARTIST_NOTES[0], () => 0)).toBe(ARTIST_NOTES[1]);
  });

  it('returns a known note', () => {
    expect(ARTIST_NOTES).toContain(pickNote());
  });
});

describe('secureRandomInt', () => {
  it('stays in range', () => {
    for (let i = 0; i < 200; i++) {
      const n = secureRandomInt(7);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(7);
    }
  });
});
