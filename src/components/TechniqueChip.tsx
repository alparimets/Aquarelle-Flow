import { Brush } from 'lucide-react';
import { Technique } from '../data/techniques';
import { useOpenTechnique } from '../context/TechniqueContext';

export default function TechniqueChip({ technique }: { technique: Technique }) {
  const open = useOpenTechnique();
  return (
    <button
      type="button"
      onClick={() => open(technique.id)}
      title={technique.summary}
      className="inline-flex items-center gap-1 rounded-full border border-cerulean/50 bg-cerulean/10 px-2.5 py-0.5 text-xs font-medium text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-cerulean hover:shadow-lift"
    >
      <Brush size={12} aria-hidden /> {technique.name}
    </button>
  );
}
