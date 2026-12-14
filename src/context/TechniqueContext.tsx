import { createContext, useContext } from 'react';

/** Opens the technique drawer: on one card, or on the whole library when no id is given. */
export const TechniqueContext = createContext<(id?: string) => void>(() => undefined);

export function useOpenTechnique(): (id?: string) => void {
  return useContext(TechniqueContext);
}
