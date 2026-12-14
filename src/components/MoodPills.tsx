import { MOODS } from '../data/ideaParts';
import { MoodFilter } from '../lib/ideaEngine';

interface Props {
  value: MoodFilter;
  onChange: (value: MoodFilter) => void;
}

const OPTIONS = [{ id: 'any', label: 'Any mood' }, ...MOODS];

export default function MoodPills({ value, onChange }: Props) {
  return (
    <div role="group" aria-label="Mood and light" className="flex flex-wrap justify-center gap-1.5">
      {OPTIONS.map(({ id, label }) => {
        const selected = value === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(id)}
            className={`rounded-full border px-3 py-1 text-xs transition-all duration-300 hover:-translate-y-0.5 ${
              selected ? 'border-ink/60 bg-white font-medium text-ink shadow-lift' : 'border-transparent text-ink-soft hover:border-paper-edge hover:bg-paper-card/80'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
