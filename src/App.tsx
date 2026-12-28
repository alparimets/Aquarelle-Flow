import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BookOpen, Brush, Palette as PaletteIcon, Sparkles } from 'lucide-react';
import ArtistNote from './components/ArtistNote';
import CategoryPills from './components/CategoryPills';
import ErrorBoundary from './components/ErrorBoundary';
import IdeaCard from './components/IdeaCard';
import MoodPills from './components/MoodPills';
import PaintboxDrawer from './components/PaintboxDrawer';
import SketchbookDrawer from './components/SketchbookDrawer';
import TechniqueDrawer from './components/TechniqueDrawer';
import { TechniqueContext } from './context/TechniqueContext';
import WashBackground from './components/WashBackground';
import { usePaintbox } from './context/PaintboxContext';
import { useSketchbook } from './context/SketchbookContext';
import { Idea } from './data/ideas';
import { Pigment } from './data/pigments';
import { CategoryFilter, MoodFilter, ideaCount, nextIdea, pickNote, sanitizeHistory } from './lib/ideaEngine';
import { paletteForIdea } from './lib/ideaPalette';
import { Palette, paintSet, swapPigment } from './lib/paletteEngine';
import { KEYS, getBrowserStorage, loadLockedPalette, persistLockedPalette, readJson, writeJson } from './lib/storage';

const IDEA_COUNT = ideaCount().toLocaleString('en');

export default function App() {
  const reduceMotion = useReducedMotion();
  const { savedIds, isSaved, toggle } = useSketchbook();
  const { ownedIds, onlyOwned } = usePaintbox();
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [mood, setMood] = useState<MoodFilter>('any');
  const [current, setCurrent] = useState(() =>
    nextIdea({ category: 'all', mood: 'any', history: sanitizeHistory(readJson(getBrowserStorage(), KEYS.history)) }),
  );
  const idea = current.idea;
  const [note, setNote] = useState(() => pickNote());
  const [drawer, setDrawer] = useState<'sketchbook' | 'paintbox' | null>(null);
  const [technique, setTechnique] = useState<string | null>(null);
  const openTechnique = useCallback((id?: string) => setTechnique(id ?? ''), []);
  const [harmonyIndex, setHarmonyIndex] = useState(0);
  const [swap, setSwap] = useState<{ from: Palette; palette: Palette } | null>(null);
  const [locked, setLocked] = useState<Palette | null>(() => loadLockedPalette(getBrowserStorage()));

  useEffect(() => writeJson(getBrowserStorage(), KEYS.history, current.history), [current.history]);
  useEffect(() => persistLockedPalette(getBrowserStorage(), locked), [locked]);

  const generated = useMemo(
    () => paletteForIdea(idea, harmonyIndex, ownedIds, onlyOwned),
    [idea, harmonyIndex, ownedIds, onlyOwned],
  );
  // A swap only applies to the palette it was made on; a new idea or paintbox change starts fresh.
  const palette = locked ?? (swap && swap.from === generated ? swap.palette : generated);
  const paints = useMemo(() => paintSet(palette), [palette]);

  const showIdea = (next: Idea) => {
    setHarmonyIndex(0);
    setSwap(null);
    setCurrent((c) => ({ ...c, idea: next }));
  };

  const inspire = (nextFilter: CategoryFilter, nextMood: MoodFilter) => {
    setHarmonyIndex(0);
    setSwap(null);
    setCurrent((c) => nextIdea({ category: nextFilter, mood: nextMood, history: c.history, excludeId: c.idea.id }));
    setNote((n) => pickNote(n));
  };

  const handleFilter = (next: CategoryFilter) => {
    setFilter(next);
    if (next !== 'all' && idea.category !== next) inspire(next, mood);
  };

  const handleMood = (next: MoodFilter) => {
    setMood(next);
    if (next !== 'any' && idea.mood.id !== next) inspire(filter, next);
  };

  const handleSwap = (index: number, pigment: Pigment) => {
    if (locked) setLocked(swapPigment(locked, index, pigment));
    else setSwap({ from: generated, palette: swapPigment(palette, index, pigment) });
  };

  const closeDrawer = useCallback(() => setDrawer(null), []);
  const openSaved = (saved: Idea) => {
    setFilter('all');
    setMood('any');
    showIdea(saved);
    setDrawer(null);
  };

  const hidden = reduceMotion ? { opacity: 0 } : { opacity: 0, y: 28, rotate: -1.5 };
  const shown = reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, rotate: -0.25 };
  const leaving = reduceMotion ? { opacity: 0 } : { opacity: 0, y: -20, rotate: 1 };
  const headerButton =
    'inline-flex shrink-0 items-center gap-2 rounded-full border border-paper-edge bg-paper-card/90 px-4 py-2 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift';

  return (
    <TechniqueContext.Provider value={openTechnique}>
      <div className="relative min-h-screen overflow-x-hidden">
        <WashBackground />
        <div className="relative z-10 mx-auto max-w-5xl px-4 pb-20 pt-6">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold sm:text-4xl">Aquarelle Flow</h1>
              <p className="text-ink-soft">What shall we paint today?</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => openTechnique()} className={headerButton}>
                <Brush size={18} aria-hidden /> Techniques
              </button>
              <button type="button" onClick={() => setDrawer('paintbox')} className={headerButton}>
                <PaletteIcon size={18} aria-hidden /> Paintbox
              </button>
              <button type="button" onClick={() => setDrawer('sketchbook')} className={headerButton}>
                <BookOpen size={18} aria-hidden /> Sketchbook
                <span className="min-w-6 rounded-full bg-ink px-2 py-0.5 text-center text-xs text-paper-card">
                  {savedIds.length}
                </span>
              </button>
            </div>
          </header>

          <main className="mt-10">
            <ErrorBoundary>
              <CategoryPills value={filter} onChange={handleFilter} />
              <div className="mt-3">
                <MoodPills value={mood} onChange={handleMood} />
              </div>

              <div className="mt-6 flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => inspire(filter, mood)}
                  className="inline-flex items-center gap-2 rounded-full bg-sap-dark px-8 py-3 font-medium text-white shadow-lift transition-all duration-300 hover:-translate-y-0.5 hover:bg-ink hover:shadow-card"
                >
                  <Sparkles size={18} aria-hidden /> Inspire me
                </button>
                <p className="text-xs text-ink-soft">{IDEA_COUNT} ideas to discover, with a fresh subject every time.</p>
              </div>

              <div className="mt-10" aria-live="polite">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={idea.id}
                    initial={hidden}
                    animate={shown}
                    exit={leaving}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                  >
                    <IdeaCard
                      idea={idea}
                      saved={isSaved(idea.id)}
                      onToggleSave={() => toggle(idea.id)}
                      palette={palette}
                      paints={paints}
                      locked={locked !== null}
                      onToggleLock={() => setLocked((l) => (l ? null : palette))}
                      onShuffleHarmony={() => {
                        setSwap(null);
                        setHarmonyIndex((i) => i + 1);
                      }}
                      onSwap={handleSwap}
                      onOpenPaintbox={() => setDrawer('paintbox')}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              <ArtistNote note={note} />
            </ErrorBoundary>
          </main>
        </div>
        <SketchbookDrawer open={drawer === 'sketchbook'} onClose={closeDrawer} onOpenIdea={openSaved} />
        <PaintboxDrawer open={drawer === 'paintbox'} onClose={closeDrawer} />
        <TechniqueDrawer openId={technique} paints={paints} onOpen={setTechnique} onClose={() => setTechnique(null)} />
      </div>
    </TechniqueContext.Provider>
  );
}
