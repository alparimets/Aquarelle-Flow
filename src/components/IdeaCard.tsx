import { Bookmark, BookmarkCheck, Clock, Flame, PenLine } from 'lucide-react';
import { CATEGORIES_BY_ID, Idea } from '../data/ideas';
import { Pigment } from '../data/pigments';
import { PaintSet, Palette } from '../lib/paletteEngine';
import Badge from './Badge';
import PalettePanel from './PalettePanel';
import StepGuide from './StepGuide';
import StepIllustration from './StepIllustration';

interface Props {
  idea: Idea;
  saved: boolean;
  onToggleSave: () => void;
  palette: Palette;
  paints: PaintSet;
  locked: boolean;
  onToggleLock: () => void;
  onShuffleHarmony: () => void;
  onSwap: (index: number, pigment: Pigment) => void;
  onOpenPaintbox: () => void;
}

function Label({ children }: { children: string }) {
  return <h3 className="mb-3 font-sans text-xs font-semibold uppercase tracking-widest text-ink-soft">{children}</h3>;
}

export default function IdeaCard({ idea, saved, onToggleSave, palette, paints, locked, onToggleLock, onShuffleHarmony, onSwap, onOpenPaintbox }: Props) {
  const category = CATEGORIES_BY_ID.get(idea.category);
  const accent = category?.accent ?? '#7A9A65';
  return (
    <article
      aria-label={idea.title}
      className="relative rounded-sm border border-paper-edge bg-paper-card p-5 shadow-card outline outline-1 outline-offset-[-10px] outline-paper-edge sm:p-10"
    >
      <span aria-hidden className="washi absolute -top-3 left-1/2 h-6 w-28 -translate-x-1/2 -rotate-2 shadow-sm" />

      <div className="grid gap-6 md:grid-cols-[1fr_minmax(0,300px)] md:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge accent={accent}>{category?.label}</Badge>
            <Badge accent="#B5A58A">{idea.format}</Badge>
            <Badge accent="#8E7CB3">{idea.mood.label}</Badge>
            <Badge accent="#6B645B">
              <Clock size={12} aria-hidden /> about {idea.minutes} min
            </Badge>
          </div>
          <h2 className="mt-5 text-3xl font-semibold sm:text-4xl">{idea.title}</h2>
          <p className="mt-2 font-serif text-lg italic text-ink-soft">{idea.hook}</p>
          <section className="mt-6">
            <Label>Composition idea</Label>
            <p>{idea.prompt}</p>
          </section>
        </div>
        <figure className="-rotate-1 rounded-sm bg-white p-2 pb-3 shadow-lift">
          <StepIllustration art={idea.art} paints={paints} step={5} seed={idea.id} label={`A finished sketch of ${idea.title}`} />
          <figcaption className="mt-2 text-center font-serif text-sm italic text-ink-soft">Where you're heading</figcaption>
        </figure>
      </div>

      {idea.challenge && (
        <section
          className="mt-6 flex gap-3 rounded-xl border border-dashed p-4"
          style={{ borderColor: '#D46A7E99', backgroundColor: '#D46A7E12' }}
        >
          <Flame size={20} aria-hidden className="mt-0.5 shrink-0" />
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-ink-soft">Today's challenge · {idea.challenge.title}</h3>
            <p className="mt-1">{idea.challenge.text}</p>
          </div>
        </section>
      )}

      <section className="mt-8">
        <Label>Palette and pigments</Label>
        <PalettePanel
          palette={palette}
          locked={locked}
          onToggleLock={onToggleLock}
          onShuffleHarmony={onShuffleHarmony}
          onSwap={onSwap}
          onOpenPaintbox={onOpenPaintbox}
        />
      </section>

      <section className="mt-10">
        <Label>Step by step</Label>
        <StepGuide key={idea.id} idea={idea} palette={palette} paints={paints} />
      </section>

      <section
        className="mt-8 flex gap-3 rounded-xl border border-dashed p-4"
        style={{ borderColor: `${accent}99`, backgroundColor: `${accent}14` }}
      >
        <PenLine size={20} aria-hidden className="mt-0.5 shrink-0" />
        <div>
          <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-ink-soft">Finishing touch</h3>
          <p className="mt-1">{idea.tip}</p>
        </div>
      </section>

      <button
        type="button"
        onClick={onToggleSave}
        aria-pressed={saved}
        className={`mt-8 inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift ${
          saved ? 'border-sap-dark bg-sap-dark text-white' : 'border-ink/30 bg-white text-ink hover:border-ink'
        }`}
      >
        {saved ? <BookmarkCheck size={18} aria-hidden /> : <Bookmark size={18} aria-hidden />}
        {saved ? 'Saved to sketchbook' : 'Save to sketchbook'}
      </button>
    </article>
  );
}
