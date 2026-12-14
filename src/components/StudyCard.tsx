import { useEffect, useState } from 'react';
import { Frame, RefreshCw, Target } from 'lucide-react';
import { Idea } from '../data/ideas';
import {
  ARCHETYPE_LAYOUTS,
  FOCUSES,
  FOCUSES_BY_ID,
  Focus,
  LAYOUTS_BY_ID,
  TIMEBOXES,
  TIMEBOXES_BY_ID,
  formatForIdea,
  formatsForIdea,
} from '../data/studies';
import { TECHNIQUES_BY_ID, TWIST_TECHNIQUES } from '../data/techniques';
import { PaintSet } from '../lib/paletteEngine';
import { hashString } from '../lib/random';
import { KEYS, getBrowserStorage, readJson, writeJson } from '../lib/storage';
import CompositionDiagram from './CompositionDiagram';
import StudyTimer from './StudyTimer';
import TechniqueChip from './TechniqueChip';

interface Props {
  idea: Idea;
  paints: PaintSet;
  step: number;
  onStep: (step: number) => void;
}

function loadTimebox(): string {
  const saved = readJson(getBrowserStorage(), KEYS.study);
  const id = typeof saved === 'object' && saved !== null ? (saved as { timebox?: unknown }).timebox : undefined;
  return typeof id === 'string' && TIMEBOXES_BY_ID.has(id) ? id : 'study-20';
}

const ROLE_LINES: { role: keyof PaintSet; label: string }[] = [
  { role: 'base', label: 'Light wash' },
  { role: 'mid', label: 'Body colour' },
  { role: 'shadow', label: 'Dark accent' },
  { role: 'accent', label: 'Focal pop' },
];

type FocusChoice = 'challenge' | 'none' | string;

/** Turns the idea into a small, finishable study: framing, format, timebox and one focus. */
export default function StudyCard({ idea, paints, step, onStep }: Props) {
  const layoutIds = ARCHETYPE_LAYOUTS[idea.art.archetype] ?? ['central-specimen'];
  const [layoutIndex, setLayoutIndex] = useState(0);
  const [formatId, setFormatId] = useState(() => formatForIdea(idea).id);
  const [timeboxId, setTimeboxId] = useState(loadTimebox);
  const seededFocus = FOCUSES[hashString(idea.id) % FOCUSES.length].id;
  const [focusChoice, setFocusChoice] = useState<FocusChoice>(idea.challenge ? 'challenge' : seededFocus);

  useEffect(() => writeJson(getBrowserStorage(), KEYS.study, { timebox: timeboxId }), [timeboxId]);

  const layout = LAYOUTS_BY_ID.get(layoutIds[layoutIndex % layoutIds.length])!;
  const formats = formatsForIdea(idea);
  const format = formats.find((f) => f.id === formatId) ?? formatForIdea(idea);
  const timebox = TIMEBOXES_BY_ID.get(timeboxId)!;
  const focus: Focus | null =
    focusChoice === 'none'
      ? null
      : focusChoice === 'challenge' && idea.challenge
        ? { id: 'challenge', title: idea.challenge.title, text: idea.challenge.text, technique: TWIST_TECHNIQUES[idea.challenge.id] }
        : (FOCUSES_BY_ID.get(focusChoice) ?? null);
  const focusTechnique = focus?.technique ? TECHNIQUES_BY_ID.get(focus.technique) : undefined;

  const nextFocus = () => {
    const order: FocusChoice[] = [...(idea.challenge ? ['challenge'] : []), ...FOCUSES.map((f) => f.id)];
    const i = order.indexOf(focusChoice);
    setFocusChoice(order[(i + 1) % order.length]);
  };

  const chip = (selected: boolean) =>
    `rounded-full border px-3 py-1 text-xs transition-all duration-300 ${
      selected ? 'border-ink bg-ink text-paper-card' : 'border-ink/20 bg-white text-ink hover:border-ink'
    }`;
  const label = 'font-sans text-[11px] font-semibold uppercase tracking-widest text-ink-soft';

  return (
    <div className="rounded-2xl border border-paper-edge bg-[#FAF8F5] p-4 sm:p-5" style={{ colorScheme: 'light' }}>
      <div className="grid gap-5 md:grid-cols-[minmax(0,280px)_1fr]">
        <div>
          <figure className="rounded-xl border border-paper-edge bg-white p-2">
            <CompositionDiagram layout={layout} format={format} paints={paints} focus={focus} />
            <figcaption className="mt-1 flex items-center justify-between gap-2 px-1 text-xs">
              <span className="font-medium">{layout.name}</span>
              {layoutIds.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLayoutIndex((i) => i + 1)}
                  className="inline-flex items-center gap-1 text-ink-soft transition-colors hover:text-ink"
                >
                  <RefreshCw size={12} aria-hidden /> Another framing
                </button>
              )}
            </figcaption>
          </figure>
          <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs" aria-label="Which colour does which job">
            {ROLE_LINES.map(({ role, label: roleLabel }) => (
              <li key={role} className="flex items-center gap-1.5">
                <span aria-hidden className="swatch-dot h-4 w-4 shrink-0" style={{ background: `linear-gradient(90deg, ${paints[role].mass}, ${paints[role].under})` }} />
                <span className="min-w-0 leading-tight">
                  <span className="block text-ink-soft">{roleLabel}</span>
                  <span className="block truncate font-medium" title={paints[role].name}>
                    {paints[role].name}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <div>
            <h4 className={`${label} flex items-center gap-1.5`}>
              <Frame size={13} aria-hidden /> Framing rule
            </h4>
            <p className="mt-1">{layout.rule}</p>
          </div>

          <div>
            <h4 className={label}>Format</h4>
            <div role="group" aria-label="Format" className="mt-1.5 flex flex-wrap gap-1.5">
              {formats.map((f) => (
                <button key={f.id} type="button" aria-pressed={f.id === format.id} onClick={() => setFormatId(f.id)} className={chip(f.id === format.id)}>
                  {f.label}
                </button>
              ))}
            </div>
            <p className="mt-1 text-xs text-ink-soft">{format.size}</p>
          </div>

          <div>
            <h4 className={label}>Session</h4>
            <div role="group" aria-label="Session length" className="mt-1.5 flex flex-wrap gap-1.5">
              {TIMEBOXES.map((t) => (
                <button key={t.id} type="button" aria-pressed={t.id === timebox.id} onClick={() => setTimeboxId(t.id)} className={chip(t.id === timebox.id)}>
                  {t.label}
                </button>
              ))}
            </div>
            <p className="mt-1 text-xs text-ink-soft">{timebox.description}</p>
          </div>

          <div className="rounded-xl border border-dashed p-3" style={{ borderColor: '#D46A7E99', backgroundColor: '#D46A7E10' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className={`${label} flex items-center gap-1.5`}>
                <Target size={13} aria-hidden /> {focus ? `One focus · ${focus.title}` : 'No focus this time'}
              </h4>
              <span className="flex gap-2 text-xs">
                <button type="button" onClick={nextFocus} className="text-ink-soft underline-offset-2 hover:text-ink hover:underline">
                  Another focus
                </button>
                {focus && (
                  <button type="button" onClick={() => setFocusChoice('none')} className="text-ink-soft underline-offset-2 hover:text-ink hover:underline">
                    Skip it
                  </button>
                )}
              </span>
            </div>
            {focus ? (
              <p className="mt-1">{focus.text}</p>
            ) : (
              <p className="mt-1 text-sm text-ink-soft">Just paint. The focus is optional.</p>
            )}
            {focusTechnique && (
              <div className="mt-2">
                <TechniqueChip technique={focusTechnique} />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5">
        <StudyTimer key={`${idea.id}-${timebox.id}`} timebox={timebox} archetype={idea.art.archetype} currentStep={step} onStep={onStep} />
      </div>
    </div>
  );
}
