import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PIGMENTS, STARTER_SET } from '../data/pigments';
import { KEYS, getBrowserStorage, loadPaintbox, loadSettings, writeJson } from '../lib/storage';

interface PaintboxState {
  ownedIds: readonly string[];
  onlyOwned: boolean;
  owns: (id: string) => boolean;
  toggle: (id: string) => void;
  setOwned: (ids: readonly string[]) => void;
  setOnlyOwned: (value: boolean) => void;
  resetToStarter: () => void;
}

const PaintboxContext = createContext<PaintboxState | null>(null);

export function PaintboxProvider({ children }: { children: ReactNode }) {
  const [ownedIds, setOwnedIds] = useState<readonly string[]>(() => loadPaintbox(getBrowserStorage()));
  const [onlyOwned, setOnlyOwned] = useState(() => loadSettings(getBrowserStorage()).onlyOwned);

  useEffect(() => writeJson(getBrowserStorage(), KEYS.paintbox, ownedIds), [ownedIds]);
  useEffect(() => writeJson(getBrowserStorage(), KEYS.settings, { onlyOwned }), [onlyOwned]);

  const toggle = useCallback(
    (id: string) => setOwnedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
    [],
  );
  // Keep the library order so the paintbox reads the same way every time.
  const setOwned = useCallback((ids: readonly string[]) => setOwnedIds(PIGMENTS.map((p) => p.id).filter((id) => ids.includes(id))), []);
  const resetToStarter = useCallback(() => setOwnedIds([...STARTER_SET]), []);
  const owns = useCallback((id: string) => ownedIds.includes(id), [ownedIds]);

  const value = useMemo(
    () => ({ ownedIds, onlyOwned, owns, toggle, setOwned, setOnlyOwned, resetToStarter }),
    [ownedIds, onlyOwned, owns, toggle, setOwned, resetToStarter],
  );
  return <PaintboxContext.Provider value={value}>{children}</PaintboxContext.Provider>;
}

export function usePaintbox(): PaintboxState {
  const ctx = useContext(PaintboxContext);
  if (!ctx) throw new Error('usePaintbox must be used within PaintboxProvider');
  return ctx;
}
