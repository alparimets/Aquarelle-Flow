import { BookOpen, Trash2 } from 'lucide-react';
import { CATEGORIES_BY_ID, Idea } from '../data/ideas';
import { useSketchbook } from '../context/SketchbookContext';
import { usePaintbox } from '../context/PaintboxContext';
import { resolveIdea } from '../lib/ideaEngine';
import { paletteForIdea } from '../lib/ideaPalette';
import Badge from './Badge';
import Drawer from './Drawer';

interface Props {
  open: boolean;
  onClose: () => void;
  onOpenIdea: (idea: Idea) => void;
}

function MiniPalette({ idea }: { idea: Idea }) {
  const { ownedIds, onlyOwned } = usePaintbox();
  const palette = paletteForIdea(idea, 0, ownedIds, onlyOwned);
  return (
    <ul className="flex gap-1.5" aria-label="Palette">
      {palette.slots.map(({ pigment }) => (
        <li key={pigment.id} title={`${pigment.name} (${pigment.ci})`}>
          <span aria-hidden className="swatch-dot block h-5 w-5" style={{ background: `linear-gradient(90deg, ${pigment.masstoneHex}, ${pigment.undertoneHex})` }} />
          <span className="sr-only">{pigment.name}</span>
        </li>
      ))}
    </ul>
  );
}

export default function SketchbookDrawer({ open, onClose, onOpenIdea }: Props) {
  const { savedIds, toggle } = useSketchbook();
  const saved = savedIds.map(resolveIdea).filter((idea): idea is Idea => Boolean(idea));

  return (
    <Drawer
      open={open}
      onClose={onClose}
      rings
      label="My sketchbook"
      title={
        <>
          <BookOpen size={22} aria-hidden /> My sketchbook
        </>
      }
    >
      {saved.length === 0 ? (
        <p className="mt-8 text-center text-ink-soft">
          Your sketchbook is empty. Save an idea you'd like to paint later and it will wait for you here.
        </p>
      ) : (
        <ul className="space-y-4">
          {saved.map((idea) => (
            <li key={idea.id} className="rounded-sm border border-paper-edge bg-white p-4 shadow-lift">
              <Badge accent={CATEGORIES_BY_ID.get(idea.category)?.accent ?? '#7A9A65'}>{idea.format}</Badge>
              <h3 className="mt-2 text-lg font-semibold">{idea.title}</h3>
              <p className="text-sm italic text-ink-soft">{idea.hook}</p>
              <div className="mt-3 flex items-center justify-between">
                <MiniPalette idea={idea} />
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => onOpenIdea(idea)}
                    className="rounded-full px-3 py-1.5 text-sm font-medium text-sap-dark transition-colors duration-300 hover:bg-sap/15"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => toggle(idea.id)}
                    aria-label={`Remove ${idea.title}`}
                    className="rounded-full p-2 text-ink-soft transition-colors duration-300 hover:bg-rose/15 hover:text-ink"
                  >
                    <Trash2 size={16} aria-hidden />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}
