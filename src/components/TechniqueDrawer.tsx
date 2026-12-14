import { useMemo } from 'react';
import { ArrowLeft, Brush } from 'lucide-react';
import { TECHNIQUES, TECHNIQUES_BY_ID, Technique } from '../data/techniques';
import { PaintSet } from '../lib/paletteEngine';
import { seededRandom } from '../lib/random';
import Drawer from './Drawer';
import { PaintedSvg } from './StepIllustration';

interface Props {
  /** null = closed, '' = the library, otherwise a technique id. */
  openId: string | null;
  paints: PaintSet;
  onOpen: (id: string) => void;
  onClose: () => void;
}

function Demo({ technique, paints, label }: { technique: Technique; paints: PaintSet; label: string }) {
  const strokes = useMemo(() => technique.demo(seededRandom(technique.id)), [technique]);
  return <PaintedSvg strokes={strokes} paints={paints} step={5} label={label} />;
}

export default function TechniqueDrawer({ openId, paints, onOpen, onClose }: Props) {
  const technique = openId ? TECHNIQUES_BY_ID.get(openId) : undefined;
  const heading = 'text-xs font-semibold uppercase tracking-widest text-ink-soft font-sans';

  return (
    <Drawer
      open={openId !== null}
      onClose={onClose}
      label="Technique cards"
      title={
        <>
          <Brush size={22} aria-hidden /> {technique ? technique.name : 'Technique cards'}
        </>
      }
    >
      {technique ? (
        <article>
          <button
            type="button"
            onClick={() => onOpen('')}
            className="mb-3 inline-flex items-center gap-1 text-sm text-ink-soft transition-colors hover:text-ink"
          >
            <ArrowLeft size={14} aria-hidden /> All techniques
          </button>
          <figure className="overflow-hidden rounded-xl border border-paper-edge shadow-lift" style={{ colorScheme: 'light' }}>
            <Demo technique={technique} paints={paints} label={`${technique.name}, painted in your current palette`} />
          </figure>
          <p className="mt-3 font-serif text-lg italic">{technique.summary}</p>
          <h3 className={`${heading} mt-5`}>How to do it</h3>
          <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm">
            {technique.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <h3 className={`${heading} mt-5`}>Use it for</h3>
          <p className="mt-1 text-sm">{technique.useFor}</p>
          <h3 className={`${heading} mt-5`}>Watch out</h3>
          <p className="mt-1 text-sm">{technique.watchOut}</p>
          {technique.related.length > 0 && (
            <>
              <h3 className={`${heading} mt-5`}>Related</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {technique.related.map((id) => {
                  const r = TECHNIQUES_BY_ID.get(id);
                  return r ? (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onOpen(id)}
                      className="rounded-full border border-ink/20 bg-white px-3 py-1 text-xs font-medium transition-colors hover:border-ink"
                    >
                      {r.name}
                    </button>
                  ) : null;
                })}
              </div>
            </>
          )}
        </article>
      ) : (
        <>
          <p className="text-sm text-ink-soft">Short, practical cards for the techniques the steps use. The demos are painted in your current palette.</p>
          <ul className="mt-4 grid grid-cols-2 gap-3">
            {TECHNIQUES.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => onOpen(t.id)}
                  className="w-full overflow-hidden rounded-xl border border-paper-edge bg-white text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <Demo technique={t} paints={paints} label="" />
                  <span className="block px-2 py-1.5 text-sm font-medium">{t.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Drawer>
  );
}
