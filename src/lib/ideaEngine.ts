import { ARTIST_NOTES, CategoryId, IDEAS, IDEAS_BY_ID, Idea } from '../data/ideas';
import {
  FORMATS,
  FORMATS_BY_ID,
  MOODS,
  MOODS_BY_ID,
  Mood,
  SUBJECTS,
  SUBJECTS_BY_ID,
  Subject,
  TWISTS,
  TWISTS_BY_ID,
  Twist,
} from '../data/ideaParts';
import { parseArt } from '../illustrations/types';
import { RandomInt, pickOne, secureRandomInt } from './random';

export type CategoryFilter = CategoryId | 'all';
export type MoodFilter = string | 'any';

const BASE_MINUTES = { 1: 30, 2: 45, 3: 60 } as const;
const SEP = '.';

export function generatedId(subject: Subject, mood: Mood, twist: Twist, formatId: string): string {
  return ['g', subject.id, mood.id, twist.id, formatId].join(SEP);
}

export function composeIdea(subject: Subject, mood: Mood, twist: Twist, formatId: string): Idea {
  const format = FORMATS_BY_ID.get(formatId) ?? FORMATS[0];
  return {
    id: generatedId(subject, mood, twist, format.id),
    kind: 'generated',
    category: subject.category,
    title: mood.title.replace('{S}', subject.name),
    hook: subject.hook,
    format: format.label,
    prompt: `${subject.prompt} ${mood.prompt}`,
    tip: subject.tip,
    mood: { id: mood.id, label: mood.label },
    moodTags: mood.tags,
    subjectTags: subject.tags,
    art: parseArt(subject.art),
    harmonies: subject.harmonies,
    challenge: { id: twist.id, title: twist.title, text: twist.text },
    minutes: Math.max(15, BASE_MINUTES[subject.difficulty] + twist.minutes),
  };
}

/** Rebuilds any idea from its id, so saved sketchbook pages survive reloads. */
export function resolveIdea(id: string): Idea | undefined {
  const classic = IDEAS_BY_ID.get(id);
  if (classic) return classic;
  const [prefix, subjectId, moodId, twistId, formatId, ...rest] = id.split(SEP);
  if (prefix !== 'g' || rest.length > 0) return undefined;
  const subject = SUBJECTS_BY_ID.get(subjectId);
  const mood = MOODS_BY_ID.get(moodId);
  const twist = TWISTS_BY_ID.get(twistId);
  if (!subject || !mood || !twist || !FORMATS_BY_ID.has(formatId)) return undefined;
  return composeIdea(subject, mood, twist, formatId);
}

/** What was shown recently, so the next idea feels new. Newest first. */
export interface History {
  subjects: readonly string[];
  moods: readonly string[];
  twists: readonly string[];
  classics: readonly string[];
}

export const EMPTY_HISTORY: History = { subjects: [], moods: [], twists: [], classics: [] };
const MAX_HISTORY = 80;

export function sanitizeHistory(value: unknown): History {
  if (typeof value !== 'object' || value === null) return EMPTY_HISTORY;
  const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, MAX_HISTORY) : []);
  const h = value as Record<string, unknown>;
  return { subjects: list(h.subjects), moods: list(h.moods), twists: list(h.twists), classics: list(h.classics) };
}

function remember(list: readonly string[], id: string): string[] {
  return [id, ...list.filter((x) => x !== id)].slice(0, MAX_HISTORY);
}

/** Picks from the items not seen in the last `window` turns; the oldest ones come back first. */
function freshest<T extends { id: string }>(items: readonly T[], recent: readonly string[], window: number, random: RandomInt): T {
  const blocked = new Set(recent.slice(0, Math.min(window, items.length - 1)));
  const fresh = items.filter((item) => !blocked.has(item.id));
  return pickOne(fresh.length > 0 ? fresh : items, random);
}

export interface PickOptions {
  category: CategoryFilter;
  mood: MoodFilter;
  history: History;
  excludeId?: string;
  random?: RandomInt;
}

const CLASSIC_CHANCE = 5; // one in five ideas is a hand-written classic, while unseen ones remain

export function nextIdea({ category, mood, history, excludeId, random = secureRandomInt }: PickOptions): {
  idea: Idea;
  history: History;
} {
  const inCategory = <T extends { category: CategoryId }>(items: readonly T[]) =>
    category === 'all' ? items : items.filter((i) => i.category === category);

  const classics = inCategory(IDEAS).filter(
    (i) => i.id !== excludeId && !history.classics.includes(i.id) && (mood === 'any' || i.mood.id === mood),
  );
  if (classics.length > 0 && random(CLASSIC_CHANCE) === 0) {
    const idea = pickOne(classics, random);
    return { idea, history: { ...history, classics: remember(history.classics, idea.id) } };
  }

  const fitsMood = (s: Subject) => mood === 'any' || !s.moods || s.moods.includes(mood);
  const subjects = inCategory(SUBJECTS).filter(fitsMood);
  // Remember most of the pool, so every subject comes round before any repeats.
  const subject = freshest(subjects, history.subjects, Math.ceil(subjects.length * 0.8), random);
  const moods = subject.moods ? MOODS.filter((m) => subject.moods!.includes(m.id)) : MOODS;
  const pickedMood = (mood !== 'any' && MOODS_BY_ID.get(mood)) || freshest(moods, history.moods, Math.min(4, moods.length - 1), random);
  const twist = freshest(TWISTS, history.twists, 6, random);
  const formats = FORMATS.filter((f) => !f.categories || f.categories.includes(subject.category));
  const format = pickOne(formats, random);

  return {
    idea: composeIdea(subject, pickedMood, twist, format.id),
    history: {
      subjects: remember(history.subjects, subject.id),
      moods: remember(history.moods, pickedMood.id),
      twists: remember(history.twists, twist.id),
      classics: history.classics,
    },
  };
}

/** Total number of distinct ideas the generator can produce, plus the classics. */
export function ideaCount(): number {
  let total = IDEAS.length;
  for (const subject of SUBJECTS) {
    const formats = FORMATS.filter((f) => !f.categories || f.categories.includes(subject.category)).length;
    total += MOODS.length * TWISTS.length * formats;
  }
  return total;
}

export function pickNote(excludeNote?: string, random: RandomInt = secureRandomInt): string {
  const fresh = ARTIST_NOTES.filter((note) => note !== excludeNote);
  return pickOne(fresh.length > 0 ? fresh : ARTIST_NOTES, random);
}
