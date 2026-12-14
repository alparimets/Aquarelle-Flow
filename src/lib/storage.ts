import { HARMONIES_BY_ID, HarmonyId, Role, ROLE_LABELS } from '../data/harmonyTemplates';
import { PIGMENTS_BY_ID, STARTER_SET } from '../data/pigments';
import type { Palette } from './paletteEngine';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const KEYS = {
  paintbox: 'aquarelle_flow_v1_paintbox',
  settings: 'aquarelle_flow_v1_settings',
  savedPalettes: 'aquarelle_flow_v1_saved_palettes',
  history: 'aquarelle_flow_v1_history',
  study: 'aquarelle_flow_v1_study',
} as const;

// Storage can be missing or throw (private mode, blocked cookies), so the app must keep working without it.
export function getBrowserStorage(): StorageLike | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function readJson(storage: StorageLike | null, key: string): unknown {
  if (!storage) return undefined;
  try {
    const raw = storage.getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function writeJson(storage: StorageLike | null, key: string, value: unknown): void {
  try {
    storage?.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Could not save ${key}`, error);
  }
}

/** Owned pigment ids. A first visit gets the 12-pan starter set so palettes work straight away. */
export function loadPaintbox(storage: StorageLike | null): string[] {
  const parsed = readJson(storage, KEYS.paintbox);
  if (!Array.isArray(parsed)) return [...STARTER_SET];
  return [...new Set(parsed.filter((id): id is string => typeof id === 'string' && PIGMENTS_BY_ID.has(id)))];
}

export interface Settings {
  onlyOwned: boolean;
}

export function loadSettings(storage: StorageLike | null): Settings {
  const parsed = readJson(storage, KEYS.settings);
  const onlyOwned = typeof parsed === 'object' && parsed !== null && (parsed as Settings).onlyOwned === true;
  return { onlyOwned };
}

interface StoredPalette {
  harmony: HarmonyId;
  slots: { role: Role; pigmentId: string }[];
}

export function serializePalette(palette: Palette): StoredPalette {
  return { harmony: palette.harmony, slots: palette.slots.map((s) => ({ role: s.role, pigmentId: s.pigment.id })) };
}

export function deserializePalette(value: unknown): Palette | null {
  if (typeof value !== 'object' || value === null) return null;
  const { harmony, slots } = value as StoredPalette;
  if (!HARMONIES_BY_ID.has(harmony) || !Array.isArray(slots)) return null;
  const restored = slots.flatMap((s) => {
    const pigment = typeof s?.pigmentId === 'string' ? PIGMENTS_BY_ID.get(s.pigmentId) : undefined;
    return pigment && s.role in ROLE_LABELS ? [{ role: s.role, pigment }] : [];
  });
  return restored.length >= 2 ? { harmony, slots: restored, notice: null } : null;
}

/** The locked palette, kept across visits. */
export function loadLockedPalette(storage: StorageLike | null): Palette | null {
  const parsed = readJson(storage, KEYS.savedPalettes);
  return typeof parsed === 'object' && parsed !== null ? deserializePalette((parsed as { locked?: unknown }).locked) : null;
}

export function persistLockedPalette(storage: StorageLike | null, palette: Palette | null): void {
  writeJson(storage, KEYS.savedPalettes, { locked: palette ? serializePalette(palette) : null });
}
