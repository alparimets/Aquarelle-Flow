import { describe, expect, it } from 'vitest';
import { ARCHETYPE_IDS } from '../illustrations/archetypes';
import { seededRandom } from '../lib/random';
import { IDEAS } from './ideas';
import { FORMATS, TWISTS } from './ideaParts';
import {
  ARCHETYPE_LAYOUTS,
  FOCUSES,
  FORMAT_SPECS,
  LAYOUTS,
  LAYOUTS_BY_ID,
  TIMEBOXES,
  formatForIdea,
  formatsForIdea,
  phaseAt,
  totalMinutes,
} from './studies';
import { STEP_TECHNIQUES, TECHNIQUES, TECHNIQUES_BY_ID, TWIST_TECHNIQUES } from './techniques';

const inside = (v: number) => v >= 0 && v <= 1;

describe('composition layouts', () => {
  it('keep every shape, focal point and label on the page', () => {
    for (const l of LAYOUTS) {
      expect(l.rule.length).toBeGreaterThan(20);
      expect(inside(l.focal[0]) && inside(l.focal[1]), l.id).toBe(true);
      expect(inside(l.paper[0]) && inside(l.paper[1]), l.id).toBe(true);
      for (const r of l.regions) {
        if (r.shape === 'rect') expect(inside(r.x) && inside(r.y) && inside(r.x + r.w) && inside(r.y + r.h), l.id).toBe(true);
        if (r.shape === 'ellipse') expect(inside(r.cx) && inside(r.cy), l.id).toBe(true);
        if (r.shape === 'poly') for (const [x, y] of r.points) expect(inside(x) && inside(y), l.id).toBe(true);
      }
    }
  });

  it('give every kind of drawing at least two framings', () => {
    for (const id of ARCHETYPE_IDS) {
      expect(ARCHETYPE_LAYOUTS[id].length, id).toBeGreaterThanOrEqual(2);
      for (const layout of ARCHETYPE_LAYOUTS[id]) expect(LAYOUTS_BY_ID.has(layout), layout).toBe(true);
    }
  });
});

describe('formats', () => {
  it('have a size for every generator format', () => {
    for (const f of FORMATS) expect(FORMAT_SPECS.some((s) => s.id === f.id && s.label === f.label), f.id).toBe(true);
  });

  it('map every classic idea onto an offered format', () => {
    for (const idea of IDEAS) {
      const spec = formatForIdea(idea);
      expect(spec.aspect).toBeGreaterThan(0);
      expect(formatsForIdea(idea).length).toBeGreaterThan(0);
    }
  });
});

describe('timeboxes', () => {
  it('are short and point at real steps', () => {
    for (const t of TIMEBOXES) {
      for (const p of t.phases) expect(p.step >= 1 && p.step <= 5 && p.minutes > 0).toBe(true);
      if (t.phases.length) expect(totalMinutes(t)).toBe(Number(t.id.split('-')[1]));
    }
  });

  it('track the current phase', () => {
    const t = TIMEBOXES.find((x) => x.id === 'study-20')!;
    expect(phaseAt(t, 0)).toEqual({ index: 0, remainingMs: 120_000, done: false });
    expect(phaseAt(t, 125_000).index).toBe(1);
    expect(phaseAt(t, 20 * 60_000).done).toBe(true);
    expect(phaseAt(TIMEBOXES.find((x) => x.id === 'open')!, 999_999).done).toBe(false);
  });
});

describe('techniques', () => {
  it('have complete cards with painted demos', () => {
    expect(TECHNIQUES.length).toBeGreaterThanOrEqual(10);
    for (const t of TECHNIQUES) {
      expect(t.steps.length).toBeGreaterThanOrEqual(3);
      for (const r of t.related) expect(TECHNIQUES_BY_ID.has(r), `${t.id} → ${r}`).toBe(true);
      const strokes = t.demo(seededRandom(t.id));
      expect(strokes.length).toBeGreaterThan(0);
      for (const s of strokes) expect(s.d).not.toMatch(/NaN|undefined/);
    }
  });

  it('are linked from steps, challenges and focuses by valid ids', () => {
    for (const id of ARCHETYPE_IDS) {
      expect(STEP_TECHNIQUES[id]).toHaveLength(5);
      for (const ids of STEP_TECHNIQUES[id]) for (const t of ids) expect(TECHNIQUES_BY_ID.has(t), t).toBe(true);
    }
    for (const [twist, technique] of Object.entries(TWIST_TECHNIQUES)) {
      expect(TWISTS.some((t) => t.id === twist), twist).toBe(true);
      expect(TECHNIQUES_BY_ID.has(technique)).toBe(true);
    }
    for (const f of FOCUSES) if (f.technique) expect(TECHNIQUES_BY_ID.has(f.technique), f.id).toBe(true);
  });
});
