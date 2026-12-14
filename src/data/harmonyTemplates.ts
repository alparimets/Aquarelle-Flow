import { PigmentFamily, Temperature } from './pigments';

export type HarmonyId = 'complementary_duo' | 'split_primary_triad' | 'analogous_accent' | 'earthy_botanical';
export type Role = 'base' | 'mid' | 'shadow' | 'accent';

export const ROLE_LABELS: Record<Role, string> = {
  base: 'Base Wash',
  mid: 'Mid-Tone',
  shadow: 'Shadow Anchor',
  accent: 'Accent',
};

export const ROLE_HINTS: Record<Role, string> = {
  base: 'Light, transparent first washes that set the temperature.',
  mid: 'Carries the main colour of the subject.',
  shadow: 'The deepest values, for shadows and dark accents.',
  accent: 'A bright note used sparingly at the focal point.',
};

export interface SlotRule {
  role: Role;
  families: readonly PigmentFamily[];
  /** Preferred colour bias; a bonus, not a hard rule. */
  temperature?: readonly Temperature[];
  /** The base wash must be transparent so later glazes stay luminous. */
  transparent?: boolean;
  /** Prefer a deep masstone (for the shadow anchor). */
  dark?: boolean;
  /** Prefer high chroma (for accents). */
  vivid?: boolean;
  /** Hue distance, in degrees, required from an earlier slot. */
  hueFrom?: { slot: number; min: number; max: number };
}

/** Which way a split-primary triad leans, depending on what the subject needs to mix. */
export type TriadBias = 'greens' | 'oranges' | 'purples';

export interface HarmonyTemplate {
  id: HarmonyId;
  label: string;
  description: string;
  slots: (bias: TriadBias) => readonly SlotRule[];
}

const NON_EARTH: readonly PigmentFamily[] = ['yellow', 'red', 'violet', 'blue', 'green'];

export const HARMONIES: readonly HarmonyTemplate[] = [
  {
    id: 'complementary_duo',
    label: 'Complementary Duo',
    description: 'Two opposite pigments that mix into a whole range of warm-to-cool atmospheric greys.',
    slots: () => [
      { role: 'base', families: ['blue', 'violet'], transparent: true },
      { role: 'mid', families: ['earth', 'red'], hueFrom: { slot: 0, min: 120, max: 180 } },
    ],
  },
  {
    id: 'split_primary_triad',
    label: 'Split-Primary Triad',
    description: 'One yellow, one red and one blue, chosen by colour bias so the mixes you need stay clean.',
    slots: (bias) => [
      {
        role: 'base',
        families: ['yellow'],
        transparent: true,
        temperature: bias === 'greens' ? ['cool', 'neutral'] : bias === 'oranges' ? ['warm'] : undefined,
      },
      {
        role: 'accent',
        families: ['red'],
        vivid: true,
        temperature: bias === 'oranges' ? ['warm'] : bias === 'purples' ? ['cool'] : undefined,
      },
      {
        role: 'shadow',
        families: ['blue'],
        dark: true,
        temperature: bias === 'greens' ? ['cool'] : bias === 'purples' ? ['warm'] : undefined,
      },
    ],
  },
  {
    id: 'analogous_accent',
    label: 'Analogous + Accent',
    description: 'Two neighbouring hues for harmony, plus one opposite hue for a focal pop.',
    slots: () => [
      { role: 'base', families: NON_EARTH, transparent: true },
      { role: 'mid', families: [...NON_EARTH, 'earth'], hueFrom: { slot: 0, min: 15, max: 80 } },
      { role: 'accent', families: NON_EARTH, vivid: true, hueFrom: { slot: 0, min: 120, max: 180 } },
    ],
  },
  {
    id: 'earthy_botanical',
    label: 'Earthy Botanical',
    description: 'A sunlit base, a living green, an earthy dark and a single bright accent.',
    slots: () => [
      { role: 'base', families: ['yellow', 'green'], transparent: true },
      { role: 'mid', families: ['green'] },
      { role: 'shadow', families: ['earth', 'green', 'violet', 'blue'], dark: true },
      { role: 'accent', families: ['red', 'violet'], vivid: true },
    ],
  },
];

export const HARMONIES_BY_ID: ReadonlyMap<HarmonyId, HarmonyTemplate> = new Map(HARMONIES.map((h) => [h.id, h]));
