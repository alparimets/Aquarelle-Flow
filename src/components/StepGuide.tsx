import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Idea } from '../data/ideas';
import { techniquesForStep } from '../data/techniques';
import { STAGE_TITLES, STEP_TEXT, VARIANT_TEXT } from '../illustrations/steps';
import { PaintSet, Palette } from '../lib/paletteEngine';
import StepIllustration from './StepIllustration';
import TechniqueChip from './TechniqueChip';

interface Props {
  idea: Idea;
  palette: Palette;
  paints: PaintSet;
  step: number;
  onStep: (step: number) => void;
}

function listNames(names: string[]): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

export function stepTexts(idea: Idea, palette: Palette, paints: PaintSet): string[] {
  const base = STEP_TEXT[idea.art.archetype] ?? STEP_TEXT.blobs;
  const overrides = VARIANT_TEXT[`${idea.art.archetype}/${idea.art.variant}`] ?? {};
  const text = base.map((t, i) => overrides[i as 0 | 1 | 2 | 3 | 4] ?? t);
  const fill = (s: string) => s.replace(/\{(base|mid|shadow|accent)\}/g, (_, role: keyof PaintSet) => paints[role].name);
  const squeeze = `Squeeze out ${listNames(palette.slots.map((s) => s.pigment.name))}, and keep two jars of water: one for rinsing, one clean.`;
  return text.map((t, i) => {
    if (i === 0) return `${fill(t)} ${squeeze}`;
    if (i === 4) return `${fill(t)} Finishing touch: ${idea.tip}`;
    return fill(t);
  });
}

export default function StepGuide({ idea, palette, paints, step, onStep: setStep }: Props) {
  const techniques = techniquesForStep(idea.art.archetype, step - 1);
  const texts = stepTexts(idea, palette, paints);
  const label = (n: number) => `Step ${n}: ${STAGE_TITLES[n - 1]}`;

  return (
    <div>
      <ol className="grid grid-cols-5 gap-1.5 sm:gap-2" aria-label="Steps">
        {STAGE_TITLES.map((title, i) => {
          const n = i + 1;
          const current = n === step;
          return (
            <li key={title}>
              <button
                type="button"
                onClick={() => setStep(n)}
                aria-current={current ? 'step' : undefined}
                aria-label={label(n)}
                className={`group w-full overflow-hidden rounded-lg border text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift ${
                  current ? 'border-ink shadow-lift' : 'border-paper-edge opacity-80 hover:opacity-100'
                }`}
              >
                <StepIllustration art={idea.art} paints={paints} step={n} seed={idea.id} label="" />
                <span className="flex items-center gap-1 px-1.5 py-1 text-[11px] leading-tight">
                  <span className={`grid h-4 w-4 shrink-0 place-items-center rounded-full text-[10px] font-semibold ${current ? 'bg-ink text-paper-card' : 'bg-paper-edge'}`}>
                    {n}
                  </span>
                  <span className="hidden truncate sm:inline">{title}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-4 grid gap-4 md:grid-cols-[3fr_2fr] md:items-start">
        <figure className="overflow-hidden rounded-xl border border-paper-edge shadow-lift" style={{ colorScheme: 'light' }}>
          <StepIllustration
            art={idea.art}
            paints={paints}
            step={step}
            seed={idea.id}
            label={`${idea.title}, ${label(step).toLowerCase()}`}
          />
        </figure>
        <div aria-live="polite">
          <p className="font-sans text-xs font-semibold uppercase tracking-widest text-ink-soft">
            Step {step} of 5
          </p>
          <h4 className="mt-1 text-xl font-semibold">{STAGE_TITLES[step - 1]}</h4>
          <p className="mt-2">{texts[step - 1]}</p>
          {techniques.length > 0 && (
            <p className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-ink-soft">
              <span>Technique for this step:</span>
              {techniques.map((t) => (
                <TechniqueChip key={t.id} technique={t} />
              ))}
            </p>
          )}
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1}
              className="inline-flex items-center gap-1 rounded-full border border-ink/20 bg-white px-4 py-2 text-sm font-medium transition-all duration-300 hover:border-ink disabled:opacity-40"
            >
              <ChevronLeft size={16} aria-hidden /> Back
            </button>
            <button
              type="button"
              onClick={() => setStep(Math.min(5, step + 1))}
              disabled={step === 5}
              className="inline-flex items-center gap-1 rounded-full bg-sap-dark px-4 py-2 text-sm font-medium text-white transition-all duration-300 hover:bg-ink disabled:opacity-40"
            >
              Next step <ChevronRight size={16} aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
