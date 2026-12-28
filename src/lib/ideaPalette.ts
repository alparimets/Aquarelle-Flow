import { HARMONIES, HarmonyId } from '../data/harmonyTemplates';
import { Idea } from '../data/ideas';
import { Palette, buildPalette } from './paletteEngine';

/** The idea's preferred harmonies first, then every other harmony, for "Shuffle harmony". */
export function harmonyOrder(idea: Idea): HarmonyId[] {
  return [...idea.harmonies, ...HARMONIES.map((h) => h.id).filter((id) => !idea.harmonies.includes(id))];
}

export function paletteForIdea(idea: Idea, harmonyIndex: number, ownedIds: readonly string[], onlyOwned: boolean): Palette {
  const order = harmonyOrder(idea);
  return buildPalette({
    moodTags: idea.moodTags,
    subjectTags: idea.subjectTags,
    harmony: order[harmonyIndex % order.length],
    ownedIds,
    onlyOwned,
    seed: idea.id,
  });
}
