export type ArchetypeId =
  | 'mountains'
  | 'lake'
  | 'meadow'
  | 'tree'
  | 'night'
  | 'sea'
  | 'berries'
  | 'mushroom'
  | 'leaf'
  | 'flowers'
  | 'critter'
  | 'house'
  | 'cup'
  | 'blobs'
  | 'bands';

/** Which drawing to use and which version of it, e.g. { archetype: 'critter', variant: 'fox' }. */
export interface ArtSpec {
  archetype: ArchetypeId;
  variant: string;
}

export function parseArt(key: string): ArtSpec {
  const [archetype, variant = ''] = key.split('/');
  return { archetype: archetype as ArchetypeId, variant };
}
